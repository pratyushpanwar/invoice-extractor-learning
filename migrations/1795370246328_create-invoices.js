
export const up = (pgm) => {
  pgm.createTable("invoices", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()")
    },
    vendor: {
      type: "text",
      notNull: true
    },
    total: {
      type: "numeric(12,2)",
      notNull: true
    },
    user_id: {
      type: "uuid",
      references: "users",
      onDelete: "CASCADE"
    }
  });
};

export const down = (pgm) => {
  pgm.dropTable("invoices");
};
