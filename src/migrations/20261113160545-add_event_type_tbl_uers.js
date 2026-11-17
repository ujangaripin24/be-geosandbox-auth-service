"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDefinition = await queryInterface.describeTable("tbl_users");

    if (!tableDefinition.event_type) {
      await queryInterface.addColumn("tbl_users", "event_type", {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDefinition = await queryInterface.describeTable("tbl_users");

    if (tableDefinition.event_type) {
      await queryInterface.removeColumn("tbl_users", "event_type");
    }
  },
};

