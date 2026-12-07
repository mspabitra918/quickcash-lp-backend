"use strict";

const bcrypt = require("bcryptjs");

const email = "pabitra@gmail.com";
const passwordRounds = 12;

module.exports = {
  async up(queryInterface) {
    const password = process.env.ADMIN_SEED_PASSWORD;
    if (!password) {
      throw new Error("ADMIN_SEED_PASSWORD is required to run this seeder.");
    }
    if (
      password.length < 12 ||
      password.length > 128 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error(
        "ADMIN_SEED_PASSWORD must be 12-128 characters and at most 72 UTF-8 bytes.",
      );
    }

    const [existing] = await queryInterface.sequelize.query(
      "SELECT id FROM admins WHERE email = :email LIMIT 1",
      { replacements: { email } },
    );
    if (existing.length > 0) {
      throw new Error(
        `Admin ${email} already exists; the seeder will not replace its password.`,
      );
    }

    const now = new Date();
    await queryInterface.bulkInsert("admins", [
      {
        id: crypto.randomUUID(),
        email,
        password_hash: await bcrypt.hash(password, passwordRounds),
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("admins", { email });
  },
};
