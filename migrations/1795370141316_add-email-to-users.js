export const up = (pgm) => {
  pgm.addColumn("users", {
    email: {
      type: "text",
      notNull: true,
      default: "unknown"
    }
  });
};

export const down = (pgm) => {
  pgm.dropColumn("users", "email");
};