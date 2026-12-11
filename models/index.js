const sequelize = require('../config/database');
const Account = require('./Account')(sequelize);
const Escrow = require('./Escrow')(sequelize);
const RefundTransaction = require('./RefundTransactions')(sequelize);

Account.hasMany(Escrow, 
    { foreignKey: 'buyerAccountId'});

Escrow.belongsTo(Account, 
    { foreignKey: 'buyerAccountId', as: 'buyer' });

Escrow.belongsTo(Account,
    { foreignKey: 'providerAccountId', as: 'provider' });

Escrow.belongsTo(Account,
    { foreignKey: 'escrowAccountId', as: 'escrowAccount' });

Escrow.hasMany(RefundTransaction,
    { foreignKey: 'escrow_id' });

RefundTransaction.belongsTo(Escrow,
    { foreignKey: 'escrow_id' });

module.exports = {
    sequelize,
    Account,
    Escrow,
    RefundTransaction
};