"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('accounts', [
            { type: 'BUYER', balance: 1000 },
            { type: 'PROVIDER', balance: 500 },
            { type: 'ESCROW', balance: 0 },
        ]);
        await queryInterface.bulkInsert('escrows', [
            { buyer_account_id: 1, provider_account_id: 2, escrow_account_id: 3, amount: 200, refunded_amount: 0, status: 'HELD' },
        ]);
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('escrows', null, {});
        await queryInterface.bulkDelete('accounts', null, {});
        await queryInterface.sequelize.query('refund_transactions', null, {});
    }
}