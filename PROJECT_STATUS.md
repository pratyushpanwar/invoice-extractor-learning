# Invoice Extractor — Project Status

> Living project notebook. Update this file as implementation and review progress.
> This records what is present in the repository; code presence does not mean runtime behavior has been tested.

## Goal

Build an invoice extraction application that accepts invoice text, uses an LLM to extract structured invoice fields, lets a user review and correct the result, and stores confirmed invoices with line items in PostgreSQL.

## Repository conventions

- **Source of truth:** `src/` contains the TypeScript application source.
- **Generated output:** `dist/` contains compiled JavaScript. Avoid making manual source changes there; rebuild from `src/`.
- **Learning/test artifacts:** `src/test-password.ts` and `src/test-transaction.ts` are standalone learning or verification scripts. Do not treat them as production routes.
- Keep experiments clearly named and, where appropriate, move them to a dedicated `scripts/` or `experiments/` folder.
- Never commit secrets such as API keys or database credentials.

## Current architecture

```
Client (frontend not currently in this repository)
    |
    v
Express API (src/)
    |-- Auth routes and JWT middleware
    |-- Invoice routes
    |-- Extraction controller
    |      |
    |      v
    |   Gemini service -> parse JSON -> Zod validation
    |
    v
PostgreSQL
    |-- users
    |-- invoices
    |-- invoice_items
```

## Implementation inventory

### Present in source (not yet independently runtime-tested)

- User registration and login
- Password hashing and password verification
- JWT access token generation and authentication middleware
- Zod validation for auth requests, extraction requests, and invoice creation
- Gemini invoice-text extraction
- Retry handling for selected transient API status codes
- Token usage logging and placeholder cost estimation
- Invoice listing and invoice-by-ID queries scoped by `user_id`
- Invoice and line-item creation inside a PostgreSQL transaction
- Database migrations for invoices and invoice items

### Not present in this repository tree at the time of review

- React/frontend application
- Invoice review/edit/confirm screen
- Automated test suite for API and extraction behavior
- Invoice file upload, PDF parsing, or OCR pipeline
- CSV export

These may exist elsewhere or be planned separately; verify before treating them as project-wide gaps.

## Review findings / next actions

- [ ] **P0 — Review invoice ownership and persistence:** Ensure every invoice insert path sets `user_id` and cannot create unowned invoices. `src/services/invoice-transaction.service.ts` currently inserts only `vendor` and `total`; `src/services/invoice.service.ts` has the user-scoped path.
- [ ] **P1 — Return invoice line items:** Extend invoice detail retrieval to include associated `invoice_items`.
- [ ] **P1 — Align validation and database constraints:** Zod permits `unit_price = 0`, while the migration requires `unit_price > 0`. Decide whether zero-priced items are valid and make both layers consistent.
- [ ] **P1 — Handle extraction failures deliberately:** Distinguish transient provider failures, malformed JSON, and schema-validation failures. Avoid retrying non-retryable errors blindly.
- [ ] **P1 — Verify model pricing:** The rates in `gemini.service.ts` are explicitly placeholders. Confirm current pricing before using the logged cost as an actual estimate.
- [ ] **P2 — Add automated tests:** Auth, extraction schema, invoice ownership, transaction rollback, invoice detail with items.
- [ ] **P2 — Build the review-and-confirm client flow:** Extract -> review/edit -> confirm/save.
- [ ] **P2 — Add evaluation:** Test extraction against a labeled set of at least 30 invoices and record field-level accuracy.

## Verified database behavior from development

A development test previously saved an invoice and two line items successfully. The stored total was 11,800.00 and the item arithmetic was:

- 2 × 5,000.00 = 10,000.00
- 2 × 900.00 = 1,800.00
- Total = 11,800.00

This verifies that one sample save path worked at that time; it does not replace automated regression tests.

## Progress log

- Initial repository review: confirmed backend source for auth, Gemini extraction, Zod schemas, invoice APIs, and PostgreSQL persistence.
- Next focus: review and improve the existing backend before building further features.
