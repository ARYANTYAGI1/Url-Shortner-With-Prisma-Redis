const express = require("express");
const router = express.Router();
const UserController = require("../controllers/UserController");
const { verifyToken }  = require('../middleware/auth');

router.post("/", UserController.registerUser);
router.post('/login/email', UserController.loginWithEmail);
router.post('/login/mobile', UserController.loginWithMobile);
router.post('/verify/mobile/otp', UserController.verifyMobileOTP)
router.get('/profile', verifyToken, UserController.getProfile)

module.exports = router;
