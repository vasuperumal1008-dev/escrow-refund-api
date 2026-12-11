"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const { DataTypes } = Sequelize;

    await queryInterface.createTable("accounts", {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      type: {
        type: DataTypes.ENUM("BUYER", "PROVIDER", "ESCROW"),
        allowNull: false,
      },
      balance: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    });

    await queryInterface.createTable("escrows", {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      buyer_account_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "accounts", key: "id" },
      },
      provider_account_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "accounts", key: "id" },
      },
      escrow_account_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "accounts", key: "id" },
      },
      amount: { type: DataTypes.INTEGER, allowNull: false },
      refunded_amount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      status: {
        type: DataTypes.ENUM("HELD", "PARTIALLY_REFUNDED", "REFUNDED"),
        allowNull: false,
        defaultValue: "HELD",
      },
    });

    await queryInterface.createTable("refund_transactions", {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      escrow_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "escrows", key: "id" },
      },
      amount: { type: DataTypes.INTEGER, allowNull: false },
      idempotency_key: { type: DataTypes.STRING, allowNull: false, unique: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });

    await queryInterface.addConstraint("accounts", {
      fields: ["balance"],
      type: "check",
      where: { balance: { [Sequelize.Op.gte]: 0 } },
      name: "accounts_balance_nonnegative",
    });
    await queryInterface.addConstraint("escrows", {
      fields: ["amount"],
      type: "check",
      where: { amount: { [Sequelize.Op.gte]: 0 } },
      name: "escrows_amount_nonnegative",
    });
    await queryInterface.addConstraint("escrows", {
      fields: ["refunded_amount"],
      type: "check",
      where: { refunded_amount: { [Sequelize.Op.gte]: 0 } },
      name: "escrows_refunded_amount_nonnegative",
    });
    await queryInterface.addConstraint("refund_transactions", {
      fields: ["amount"],
      type: "check",
      where: { amount: { [Sequelize.Op.gt]: 0 } },
      name: "refund_transactions_amount_positive",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("refund_transactions");
    await queryInterface.dropTable("escrows");
    await queryInterface.dropTable("accounts");
  },
};