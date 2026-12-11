const { sequelize, Account, Escrow, RefundTransaction } = require('../models');

const AppError = require('../utils/AppError');

const refundService = async (escrowId, refundAmount) => {
    const ProcessRefund = async (escrowId, amount, idempotencyKey) => {
        if(!Number.isSafeInteger(amount) || amount <= 0) {
            throw new AppError('Invalid refund amount', 400);
        }
        if(!idempotencyKey || typeof idempotencyKey !== 'string') {
            throw new AppError('Invalid idempotency key', 400);
        }
        return sequelize.transaction(async (t) => {
            await sequelize.
            query('SELECT pg_advisory_xact_lock(hashtext(:key))', 
                { replacements: { key: idempotencyKey }, 
                transaction: t });
            const existingRefund  = await RefundTransaction.findOne({
                where: { idempotency_key: idempotencyKey },
                transaction: t
            });
            if (existingRefund) {
                if(Number(existingRefund.escrowId) !== Number(escrowId) || 
                Number(existingRefund.amount) !== Number(amount)) {
                    throw new AppError('Idempotency key conflict', 409);
                }
                return existingRefund.responseJson;
            }
            if(!escrow) {
                throw new AppError('Escrow not found', 404);
            }
            if(escrow.status === 'REFUNDED') {
                throw new AppError('Escrow already fully refunded', 400);
            }

            const originalAmount = Number(escrow.amount);
            const refundedAmount = Number(escrow.refundedAmount);
            const remainingAmount = originalAmount - refundedAmount;
            if(amount > remainingAmount) {
                throw new AppError('Refund amount exceeds remaining escrow amount', 400);
            }

            const accountIds = [escrow.buyerAccountId, 
                escrow.providerAccountId, 
                escrow.escrowAccountId].map(id => Number(id)).sort((a, b) => a - b);

            const accounts = await Account.findAll({
                where: { id: accountIds },
                order: [['id', 'ASC']],
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            const buyerAccount = accounts.find(acc => acc.id === Number(escrow.buyerAccountId));
            const providerAccount = accounts.find(acc => acc.id === Number(escrow.providerAccountId));
            const escrowAccount = accounts.find(acc => acc.id === Number(escrow.escrowAccountId));

            if(!escrowAccount || !buyerAccount || !providerAccount) {
                throw new AppError('One or more accounts not found', 404);
            }

            if(Number(escrowAccount.balance) < amount) {
                throw new AppError('Insufficient balance in escrow account', 400);
            }

            await escrowAccount.decrement({ balance: Number(escrowAccount.balance) - amount }, 
                                        { transaction: t });
            await buyerAccount.increment({ balance: Number(buyerAccount.balance) + amount },
                                        { transaction: t });
            const newRefundedAmount = refundedAmount + amount;
            const newRemainingAmount = originalAmount - newRefundedAmount;
            const newStatus = newRemainingAmount === 0 ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
            await escrow.update({ refundedAmount: newRefundedAmount, status: newStatus }, 
                                { transaction: t });
            const refundTransaction = await RefundTransaction.create({
                escrow_id: escrowId,
                amount: amount,
                idempotency_key: idempotencyKey
            }, { transaction: t });
            return refundTransaction;
        });
    };
}

module.exports = refundService;