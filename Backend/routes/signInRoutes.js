let signinController = require("../controllers/signinController.js");
let express = require("express");
let router = express.Router();
router.post("/", signinController.getAllUsers); 
// This route is for signing in users
module.exports = router;