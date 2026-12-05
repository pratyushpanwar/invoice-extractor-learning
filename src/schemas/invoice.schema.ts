import { z } from "zod";

export const CreateInvoiceSchema = z.object({
  vendor: z.string().trim().min(1, "Vendor is required"),
  total: z.number().positive("Total must be positive"),

  items: z.array(
    z.object({
      description: z.string().trim().min(1, "Description is required"),
      quantity: z.number().int().positive("Quantity must be positive"),
      unit_price: z.number().nonnegative("Price must be positive"),
    })
  ).min(1, "At least one item is required")
});


export type CreateInvoiceInput = z.infer<typeof CreateInvoiceSchema>;