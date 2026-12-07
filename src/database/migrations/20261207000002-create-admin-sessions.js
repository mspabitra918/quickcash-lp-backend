"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("admin_sessions", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      admin_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "admins", key: "id" },
        onDelete: "CASCADE",
      },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex("admin_sessions", ["admin_id"]);
    await queryInterface.addIndex("admin_sessions", ["expires_at"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("admin_sessions");
  },
};
