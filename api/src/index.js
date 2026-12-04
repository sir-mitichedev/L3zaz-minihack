const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const connectDB = require("../config/db");
const userRoutes = require("../routes/userRoute");
const teamRoutes = require("../routes/teamRoute");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
    })
);
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/users", userRoutes);
app.use("/api/teams", teamRoutes);

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`server is working at PORT : ${PORT}`);
    });
});
