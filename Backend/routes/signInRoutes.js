let signinController = require("../controllers/signinController.js");
let express = require("express");
let router = express.Router();
router.post("/", signinController.getAllUsers);
router.post("/send-otp", signinController.sendOtp);
router.post("/verify-otp", signinController.verifyOtp);
// This route is for signing in users
module.exports = router;