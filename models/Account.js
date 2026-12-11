const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define("Account", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type: {
            type: DataTypes.ENUM("BUYER", "PROVIDER", "ESCROW"),
            allowNull: false
        },
        balance: {
            type: DataTypes.BIGINT,
            allowNull: false,
            defaultValue: 0,
            validate: {
                min: 0
            }
        }
    }, {
        tableName: "accounts",
        timestamps: true,
        underscored: true
    });
};