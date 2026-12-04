const express = require("express");
const router = express.Router();
const { RegisterUser, selectRole, loginUser, getMe } = require("../controllers/userController");
const { authMiddleware } = require("../middleware/authMiddleware");

router.post("/register", RegisterUser);
router.post("/login", loginUser);
router.patch("/role", authMiddleware, selectRole);
router.get("/me", authMiddleware, getMe);

module.exports = router;
