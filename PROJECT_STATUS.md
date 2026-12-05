# Invoice Extractor — Rebuilt Project & Learning Status

> Rebuilt from the public `main` branch source on 2026-12-05 and prior learning conversations.
> This is the new working notebook. It separates **code present**, **behavior verified**, and **concept learned**.
> A feature in the repository is not proof that it works or that Pratyush can explain it independently.

## Project goal

Build an invoice extraction product: authenticate a user, accept invoice text, extract structured invoice data with an LLM, let the user review/correct it, save invoices and line items in PostgreSQL, and browse/export the records.

## Source reviewed

Repository: `pratyushpanwar/invoice-extractor-learning`  
Branch: `main`  
Reviewed commit: `b5e1f54cb148b5812965b1ca9bdd9bc51d9df16f`  
Files reviewed: `src/`, migrations, `package.json`, migration config, existing `PROJECT_STATUS.md`.

**Important limitation:** this is the committed GitHub version. Pratyush has said he recently made additional database changes, but those changes are not visible in the checked-in migration/source files reviewed here. They must be reconciled from the local working tree or a schema/migration diff before being marked complete.

## Current architecture from source

```text
Client (frontend not in this repo)
  -> Express 5 API
      -> auth routes / JWT middleware
      -> invoice routes
          -> invoice service -> PostgreSQL
          -> extraction controller -> Gemini service
                                  -> JSON.parse
                                  -> Zod validation
  -> PostgreSQL: users, invoices, invoice_items
```

## Code inventory

### Authentication — implemented in source

- Registration and login endpoints.
- Zod request validation for registration/login.
- `bcrypt` password hashing and comparison.
- Registration checks whether an email already exists.
- Registration uses a PostgreSQL transaction.
- JWT access token generation with a one-hour expiry.
- Bearer-token middleware verifies token and sets `req.userId`.
- Invoice routes use authentication middleware.
- Invoice list/detail queries are scoped by `user_id`.
- Login response excludes the password hash.

**Verification status:** code reviewed; no automated auth tests currently found in repository.

**Follow-up review:** duplicate-email protection currently uses a pre-insert `SELECT EXISTS`; a database unique constraint is the reliable concurrency guard. Verify the email uniqueness migration and normalized-email behavior.

### Invoice persistence — implemented in production service

`src/services/invoice.service.ts`:

- `addInvoice(input, userId)` acquires a pool client.
- Begins a transaction.
- Inserts the invoice with `user_id`.
- Inserts each item using the returned invoice ID.
- Commits on success.
- Rolls back on failure.
- Releases the client in `finally`.

This is the **production atomic invoice creation path**. Do not schedule it as a new task or repeat the basic transaction lesson.

A separate `src/services/invoice-transaction.service.ts` and `src/test-transaction.ts` are learning/verification artifacts. The separate helper's current insert does not include `user_id`; it is not called by the production invoice API. Keep that distinction clear.

**Previously observed manual verification:** one sample invoice with two items was saved; 2 × 5,000 + 2 × 900 = 11,800. This is a single successful path, not automated rollback coverage.

### Invoice API — implemented in source

- `GET /api/invoices`: list current user's invoices.
- `GET /api/invoices/:id`: fetch one invoice, scoped to current user.
- `POST /api/invoices`: validate and persist invoice with items.
- `POST /api/invoices/extractions`: validate invoice text and call extraction.

**Current status:** `getInvoice()` has been updated locally to use a `LEFT JOIN` and return invoice details with a nested `items` array. Verification is pending.

### LLM extraction — implemented in source

- Gemini API integration through `@google/genai`.
- Prompt requests invoice number, vendor, date, subtotal, tax, and total.
- Requests JSON output.
- Parses output with `JSON.parse`.
- Validates output using `InvoiceExtractionSchema`.
- Retry helper uses exponential delays and retries selected status codes (429, 500, 502, 503, 504).
- Logs token usage and estimated cost.

**Current gaps:**
- The extraction schema currently contains invoice header fields only; it does not extract line items.
- JSON parse errors and Zod validation errors are not classified separately from provider errors at the service boundary.
- Cost rates in `PRICING` are placeholders, not verified current model pricing.
- No extraction evaluation set/results are checked into the repository.

### Validation and error handling — implemented in source

- Zod middleware validates request bodies and replaces `req.body` with parsed data.
- `AppError` carries an HTTP status code.
- Central error handler handles `AppError`, malformed JSON, and generic 500 errors.
- Extraction and invoice request schemas are present.

**Schema/DB mismatch to resolve:** Zod allows `unit_price = 0` (`nonnegative`), while the checked-in migration enforces `unit_price > 0`. Decide whether free/zero-price items are valid and align both layers.

### Database and migrations — present in checked-in source

Migration setup:
- `node-pg-migrate`
- `migrations/` directory
- `.node-pg-migraterc.json`
- `migrate:up` and `migrate:down` scripts
- `pgmigrations` tracking table configured
- `DATABASE_URL` configured as the database URL variable

Checked-in migrations:
1. Add `email` to `users` (currently default `unknown`, `NOT NULL`).
2. Create `invoices` with UUID, vendor, total, and `user_id` FK to `users` (`user_id` is nullable in this migration).
3. Create `invoice_items` with UUID, invoice FK, description, positive quantity and positive unit price; delete items when invoice is deleted.

**Database updates reported by Pratyush but not confirmed in this public snapshot:** treat these as pending reconciliation, not as absent from his local database. Do not add duplicate migrations or redo them until the latest local migration/schema is reviewed.

## Learning ledger — based on prior conversations

Status labels:
- **Covered:** we discussed/explained it or worked through code.
- **Practiced:** user wrote or modified code / performed a hands-on step.
- **Mastery not checked:** still needs independent explanation or a deliberate test.

### Covered and practiced

| Concept | Evidence from learning conversations | Status |
|---|---|---|
| TypeScript foundations in backend | Used TS types/interfaces, typed request bodies, inferred Zod input types | Practiced; mastery not checked |
| Express request/response/`next` | Worked through controllers and middleware patterns | Practiced |
| HTTP API structure | Routes, controllers, services, request validation, status codes | Practiced; deeper HTTP concepts still need a check |
| PostgreSQL basics | `SELECT`, parameterized queries, `INSERT`, `RETURNING`, `EXISTS`, querying selected fields | Practiced |
| SQL migrations | `node-pg-migrate`, config, migration scripts, `up`/`down`, migration tracking | Covered and practiced; do not reteach from scratch |
| Password hashing | bcrypt hash and compare | Practiced |
| JWT bearer auth | token generation/verification, `Authorization` header, middleware | Practiced |
| Zod validation | Auth, extraction, invoice schemas; `safeParse` and parsed body | Practiced |
| PostgreSQL transactions | `BEGIN`, `COMMIT`, `ROLLBACK`, pool client, `release` | Practiced; production atomic invoice creation exists |
| One-to-many invoice/items relation | Invoice ID links items; transactional inserts | Practiced |
| LLM API integration | Gemini call, system instruction, JSON response, token usage | Practiced |
| Retry logic | Retryable status codes and exponential backoff | Practiced |
| Error handling | `AppError`, `next(error)`, centralized error middleware | Practiced |

### Not yet demonstrated / still needs focused learning or verification

| Topic | What remains |
|---|---|
| HTTP fundamentals in depth | Methods, headers, status codes, request lifecycle, REST resource design |
| SQL joins | Practiced `LEFT JOIN` and transformed flat query rows into a nested invoice/items response; test behavior tomorrow |
| Database constraints/data integrity | Confirm latest unique email, non-null ownership, check constraints and foreign keys from actual current schema |
| Indexes | Identify query patterns, add appropriate index only after inspecting schema/query plan |
| Auth hardening | Unique constraint race, email normalization, session vs JWT tradeoffs, refresh tokens, revocation, RBAC |
| Transaction failure testing | Intentionally fail an item insert and verify invoice and all items roll back |
| Idempotency | Understand duplicate/retried `POST` requests and implement an idempotency strategy if in scope |
| LLM structured output robustness | Distinguish provider errors, invalid JSON, schema-invalid output; avoid retrying permanent failures |
| LLM evaluation | Build a labeled set of at least 30 invoices and measure field-level accuracy |
| Token/cost accuracy | Verify model pricing; log cost as a trustworthy metric |
| Automated tests | Auth, ownership, schema, invoice transaction rollback, detail/items, extraction behavior |
| Frontend | TypeScript React client, typed API client, typed TanStack Query hooks, review/edit/confirm screen |
| Upload/OCR | File upload and PDF parsing/OCR are not present in this repo |
| CSV export | Not present in this repo |
| Production readiness | Security checklist, structured logs, environment/deployment checks, failure notes |

## Stage 1 milestone checklist

| Milestone requirement | Current status |
|---|---|
| Sign in | Backend auth implemented; test coverage not present |
| Paste invoice text | Extraction endpoint implemented |
| Upload invoice/PDF | Not implemented in repo |
| Extract vendor/date/items/tax/total | Header extraction implemented; items not in extraction schema yet |
| Review and correct | Not implemented in repo |
| Save confirmed invoice with items | Backend create endpoint implemented transactionally |
| Browse/filter invoices | Browse/list exists; filter not confirmed |
| Export CSV | Not implemented |
| Schema-validated LLM output | Implemented for current header schema |
| Retry handling | Implemented for selected transient status codes |
| Log token cost | Token usage logged; dollar estimate uses placeholder rates |
| Evaluate 30 invoices | Not done / no dataset or report found |
| Core tests | No automated test suite found |
| Design note / architecture diagram / README metrics | Not confirmed in repo |

## Immediate next task

**Current task:** Verify invoice detail retrieval with line items.

Implemented locally:
- `getInvoice()` uses `LEFT JOIN` to retrieve invoice and item fields.
- Returns `null` when no invoice is found for the user.
- Transforms query rows into an invoice object with an `items` array.
- Filters out the null item row produced by `LEFT JOIN` when there are no items.

Pending verification:
1. Invoice with two items returns both.
2. Invoice with one item returns one.
3. Nonexistent invoice returns `null` and API responds with 404.
4. Another user's invoice cannot be retrieved.
5. Invoice with no items returns an empty array, if allowed by the schema.

Do not mark this task verified until these checks pass.

After verification, the next task is typed frontend API integration with TanStack Query.

## Working agreement for future progress updates

For every task, record separately:

- **Implemented:** code exists.
- **Verified:** test/manual check demonstrates behavior.
- **Understood:** Pratyush can explain the design and failure modes without relying on AI.

Update this notebook only after checking the latest source or receiving a concrete test result. Do not mark a concept as newly learned if it has already been covered; instead mark its remaining verification or mastery test.
