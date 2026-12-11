const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('Escrow', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        buyerAccountId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        providerAccountId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        escrowAccountId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        amount: {
            type: DataTypes.BIGINT,
            allowNull: false
        },
        refundedAmount: {
            type: DataTypes.BIGINT,
            allowNull: false,
            defaultValue: 0
        },
        status: {
            type: DataTypes.ENUM(
                "HELD", 
                "PARTIALLY_REFUNDED", 
                "REFUNDED"),
            allowNull: false,
            defaultValue: "HELD"
        }
    }, {
        tableName: 'Escrows',
        timestamps: true,
        underscored: true
    });
};