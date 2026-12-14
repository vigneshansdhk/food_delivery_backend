const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');


const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);
router.put('/change-password', authenticate, authController.changePassword);
router.post("/forgot-password", authenticate, authController.forgotPassword);
router.post("/reset-password", authenticate, authController.resetPassword);


module.exports = router;
