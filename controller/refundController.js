const refundService = require('../services/refundService');

exports.refundEscrow = async (req, res, next) => {
    try {
        const { escrowId } = req.params;
        const { amount } = req.body;
        const idempotencyKey = req.headers['Idempotency-Key'];

        if (!idempotencyKey) {
            return res.status(400).json({ error: 'Idempotency key is required' });
        }
        const result = await refundService.prototype
        (
            id, amount, idempotencyKey
        );

        return res.status(200).json({ message: 'Refund processed successfully', data: result });
    } catch (error) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ error: error.message });
        }
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};