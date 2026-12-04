const User = require("../models/User");
const Team = require("../models/team");
const jwt = require("jsonwebtoken");

const signToken = (user) =>
    jwt.sign(
        { id: user._id, role: user.role ?? null },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    discord_username: user.discord_username,
    skills: user.skills,
    role: user.role ?? null,
});

// Register a new user (role is chosen in the next step after signup)
const RegisterUser = async (req, res) => {
    try {
        const { name, discord_username, skills, password } = req.body;

        const existingUser = await User.findOne({ discord_username });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                msg: "user already registered",
            });
        }

        const user = await User.create({
            name,
            discord_username,
            skills,
            password,
        });

        const token = signToken(user);

        res.status(201).json({
            success: true,
            msg: "User created successfully",
            token,
            user: formatUser(user),
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            msg: error.message,
        });
    }
};

// Choose or switch role ("lead" or "member") and clear previous team data when switching
const selectRole = async (req, res) => {
    try {
        const { role } = req.body;

        if (!["lead", "member"].includes(role)) {
            return res.status(400).json({
                success: false,
                msg: "role must be 'lead' or 'member'",
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                msg: "user not found",
            });
        }

        // Switching roles clears all previous teams owned, memberships, and join requests
        if (user.role && user.role !== role) {
            await Promise.all([
                Team.deleteMany({ lead: req.user.id }),
                Team.updateMany({}, { $pull: { members: req.user.id, requests: req.user.id } }),
            ]);
        }

        user.role = role;
        await user.save();

        const token = signToken(user);

        res.status(200).json({
            success: true,
            msg: "role selected successfully",
            token,
            user: formatUser(user),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

// Login an existing user and return a JWT token
const loginUser = async (req, res) => {
    try {
        const { discord_username, password } = req.body;

        if (!discord_username || !password) {
            return res.status(400).json({
                success: false,
                msg: "discord username and password are required",
            });
        }

        const signedUser = await User.findOne({ discord_username }).select("+password");
        if (!signedUser) {
            return res.status(401).json({
                success: false,
                msg: "discord username or password is not valid",
            });
        }

        const isMatch = await signedUser.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                msg: "discord username or password is not valid",
            });
        }

        const token = signToken(signedUser);

        res.status(200).json({
            success: true,
            msg: "Login successfully",
            token,
            user: formatUser(signedUser),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

// Get current logged-in user profile
const getMe = (req, res) => {
    res.status(200).json({ success: true, user: req.user });
};

module.exports = {
    RegisterUser,
    selectRole,
    loginUser,
    getMe,
};
