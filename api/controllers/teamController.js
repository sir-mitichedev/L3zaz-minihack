const Team = require("../models/team");

const USER_FIELDS = "name skills discord_username";

// Create a team (lead only)
const createTeam = async (req, res) => {
    try {
        if (req.user.role !== "lead") {
            return res.status(403).json({
                success: false,
                msg: "Only leads can create teams",
            });
        }

        const { team_name, description } = req.body;
        const created = await Team.create({ team_name, description, lead: req.user.id });
        const team = await created.populate("lead members requests", USER_FIELDS);
        res.status(201).json({
            success: true,
            team,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            msg: error.message,
        });
    }
};

// Get all teams (ghir leaders)
const getTeams = async (req, res) => {
    try {
        const teams = await Team.find()
            .populate("lead members requests", USER_FIELDS)
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            teams,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

// Send join request (member only)
const sendRequest = async (req, res) => {
    try {
        if (req.user.role !== "member") {
            return res.status(403).json({
                success: false,
                msg: "Only members can send requests",
            });
        }

        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({
                success: false,
                msg: "Team not found",
            });
        }

        const userId = req.user.id;
        if (team.members.some((id) => id.toString() === userId) || team.requests.some((id) => id.toString() === userId)) {
            return res.status(400).json({
                success: false,
                msg: "Already a member or request already sent",
            });
        }

        await Team.findByIdAndUpdate(req.params.id, { $addToSet: { requests: userId } });
        res.status(200).json({
            success: true,
            msg: "Join request sent",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

// Accept or refuse a join request (team lead only)
const handleRequest = async (req, res) => {
    try {
        const { id, userId } = req.params;
        const { action } = req.body;

        if (!["accept", "refuse"].includes(action)) {
            return res.status(400).json({
                success: false,
                msg: "action must be 'accept' or 'refuse'",
            });
        }

        const team = await Team.findById(id);
        if (!team) {
            return res.status(404).json({
                success: false,
                msg: "Team not found",
            });
        }

        if (team.lead.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                msg: "Only the team lead can review requests",
            });
        }

        if (!team.requests.some((reqId) => reqId.toString() === userId)) {
            return res.status(404).json({
                success: false,
                msg: "Request not found",
            });
        }

        const update =
            action === "accept"
                ? { $pull: { requests: userId }, $addToSet: { members: userId } }
                : { $pull: { requests: userId } };

        const updatedTeam = await Team.findByIdAndUpdate(id, update, { new: true })
            .populate("lead members requests", USER_FIELDS);

        res.status(200).json({
            success: true,
            msg: action === "accept" ? "Request accepted" : "Request refused",
            team: updatedTeam,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

module.exports = { createTeam, getTeams, sendRequest, handleRequest };
