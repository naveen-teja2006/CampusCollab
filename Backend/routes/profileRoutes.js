let profileController = require('../controllers/profileController');
let authenticateToken = require("../middleware/authMiddleWare");
let express = require('express');
let router = express.Router();
// For user profile creation
router.post("/",authenticateToken,profileController.createProfile);
// For user profile retrieval
router.get("/me",authenticateToken,profileController.getProfile);
// For user profile updation
router.put("/edit",authenticateToken,profileController.updateProfile);
module.exports = router;