const express = require('express');
const router = express.Router();
const { refundEscrow } = require('../controller/refundController');

router.post('/:id/refund', refundEscrow.refund);

module.exports = router;