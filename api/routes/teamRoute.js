const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const { createTeam, getTeams, sendRequest, handleRequest } = require("../controllers/teamController");

router.use(authMiddleware);

router.post("/", createTeam);
router.get("/", getTeams);
router.post("/:id/request", sendRequest);
router.patch("/:id/requests/:userId", handleRequest);

module.exports = router;
