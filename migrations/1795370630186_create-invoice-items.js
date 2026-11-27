
export const up = (pgm) => {
  pgm.createTable("invoice_items", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()")
    },
    invoice_id: {
      type: "uuid",
      notNull: true,
      references: "invoices",
      onDelete: "CASCADE"
    },
    description: {
      type: "text",
      notNull: true
    },
    quantity: {
      type: "integer",
      notNull: true,
      check: "quantity > 0"
    },
    unit_price: {
      type: "numeric(12,2)",
      notNull: true,
      check: "unit_price > 0"
    }
  });
};

export const down = (pgm) => {
  pgm.dropTable("invoice_items");
};
