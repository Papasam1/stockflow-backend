const express = require('express');
const { login, getMe, updateMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/login',  login);
router.get('/me',      protect, getMe);
router.patch('/me',    protect, updateMe);

module.exports = router;
