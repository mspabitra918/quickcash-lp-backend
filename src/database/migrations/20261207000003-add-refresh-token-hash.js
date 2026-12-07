"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query("DELETE FROM admin_sessions");
    await queryInterface.addColumn("admin_sessions", "refresh_token_hash", {
      type: Sequelize.STRING(64),
      allowNull: false,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("admin_sessions", "refresh_token_hash");
  },
};
