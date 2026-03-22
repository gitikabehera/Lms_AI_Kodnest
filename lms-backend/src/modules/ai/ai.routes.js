const { Router } = require('express');
const { chat } = require('./ai.controller');
const authMiddleware = require('../../middleware/auth.middleware');

const router = Router();
router.post('/chat', authMiddleware, chat);
module.exports = router;
