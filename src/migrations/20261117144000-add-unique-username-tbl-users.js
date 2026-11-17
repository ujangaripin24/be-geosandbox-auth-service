"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Jika ada data testing lama yang memiliki username duplikat,
    // tambahkan akhiran pendek dari uuid agar penambahan constraint UNIQUE tidak gagal
    await queryInterface.sequelize.query(`
      WITH duplicates AS (
        SELECT uuid, username,
               ROW_NUMBER() OVER (PARTITION BY username ORDER BY "createdAt" ASC, uuid ASC) AS rn
        FROM "tbl_users"
      )
      UPDATE "tbl_users" u
      SET username = u.username || '_' || SUBSTRING(u.uuid::text, 1, 6)
      FROM duplicates d
      WHERE u.uuid = d.uuid AND d.rn > 1;
    `);

    // 2. Cek apakah constraint/index unique pada username sudah ada
    const [constraints] = await queryInterface.sequelize.query(`
      SELECT constraint_name
      FROM information_schema.table_constraints
      WHERE table_name = 'tbl_users'
        AND constraint_type = 'UNIQUE'
        AND constraint_name IN ('tbl_users_username_key', 'unique_tbl_users_username');
    `);

    if (constraints.length === 0) {
      await queryInterface.addConstraint("tbl_users", {
        fields: ["username"],
        type: "unique",
        name: "tbl_users_username_key",
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const [constraints] = await queryInterface.sequelize.query(`
      SELECT constraint_name
      FROM information_schema.table_constraints
      WHERE table_name = 'tbl_users'
        AND constraint_name = 'tbl_users_username_key';
    `);

    if (constraints.length > 0) {
      await queryInterface.removeConstraint(
        "tbl_users",
        "tbl_users_username_key",
      );
    }
  },
};
