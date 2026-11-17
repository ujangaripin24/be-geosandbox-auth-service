"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("tbl_users", {
      uuid: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      event_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      username: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      provider: {
        type: Sequelize.ENUM(["manual", "google", "facebook", "twitter"]),
        allowNull: false,
        defaultValue: "manual",
      },
      role: {
        type: Sequelize.ENUM(["SUPERADMIN", "ADMIN", "USER", "GUEST"]),
        allowNull: false,
        defaultValue: "GUEST",
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("tbl_users");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_tbl_users_provider";',
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_tbl_users_role";',
    );
  },
};
