module.exports = (sequelize, DataTypes = require('sequelize').DataTypes) => {
	const RefundTransaction = sequelize.define(
		'RefundTransaction',
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				autoIncrement: true,
				allowNull: false,
			},
			escrow_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'escrows',
					key: 'id',
				},
			},
			amount: {
				type: DataTypes.DECIMAL(10, 2),
				allowNull: false,
			},
			idempotency_key: {
				type: DataTypes.STRING,
				allowNull: false,
				unique: true,
			},
			created_at: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW,
			},
		},
		{
			tableName: 'refund_transactions',
			timestamps: true,
            underscored: true,
		}
	);

	return RefundTransaction;
};