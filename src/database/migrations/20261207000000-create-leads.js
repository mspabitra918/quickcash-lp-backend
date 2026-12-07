"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("leads", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      first_name: { type: Sequelize.STRING(80), allowNull: false },
      last_name: { type: Sequelize.STRING(80), allowNull: false },
      email: { type: Sequelize.STRING(254), allowNull: false },
      email_hash: { type: Sequelize.STRING(64), allowNull: false },
      phone_e164: { type: Sequelize.STRING(16), allowNull: false },
      phone_hash: { type: Sequelize.STRING(64), allowNull: false },
      zip: { type: Sequelize.STRING(5), allowNull: false },
      state: { type: Sequelize.STRING(2), allowNull: false },
      loan_purpose: { type: Sequelize.STRING(40), allowNull: false },
      dob_encrypted: { type: Sequelize.TEXT, allowNull: false },
      monthly_income_encrypted: { type: Sequelize.TEXT, allowNull: false },
      employment_type: { type: Sequelize.STRING(40), allowNull: false },
      housing_status: { type: Sequelize.STRING(10), allowNull: false },
      terms_privacy_consent: { type: Sequelize.BOOLEAN, allowNull: false },
      email_consent: { type: Sequelize.BOOLEAN, allowNull: false },
      tcpa_consent: { type: Sequelize.BOOLEAN, allowNull: false },
      consent_text: { type: Sequelize.JSONB, allowNull: false },
      consent_version: { type: Sequelize.STRING(100), allowNull: false },
      consent_timestamp: { type: Sequelize.DATE, allowNull: false },
      ip_address: { type: Sequelize.STRING(64), allowNull: false },
      user_agent: { type: Sequelize.TEXT, allowNull: false },
      page_url: { type: Sequelize.TEXT, allowNull: false },
      referrer: { type: Sequelize.TEXT, allowNull: false },
      utm_source: { type: Sequelize.STRING(250), allowNull: false },
      utm_medium: { type: Sequelize.STRING(250), allowNull: false },
      utm_campaign: { type: Sequelize.STRING(250), allowNull: false },
      list_id: { type: Sequelize.STRING(250), allowNull: false },
      sid: { type: Sequelize.STRING(250), allowNull: false },
      cid: { type: Sequelize.STRING(250), allowNull: false },
      form_version: { type: Sequelize.STRING(100), allowNull: false },
      is_duplicate: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex("leads", ["email_hash", "created_at"]);
    await queryInterface.addIndex("leads", ["phone_hash", "created_at"]);
    await queryInterface.addIndex("leads", ["created_at"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("leads");
  },
};
