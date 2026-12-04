const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if (!token || !token.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, msg: "Access denied" });
        }

        const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ success: false, msg: "User not found" });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            discord_username: user.discord_username,
            skills: user.skills,
            role: user.role ?? null,
        };
        next();
    } catch (error) {
        res.status(401).json({ success: false, msg: error.message });
    }
};

module.exports = { authMiddleware };
