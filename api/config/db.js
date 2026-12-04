const mongoose = require("mongoose");

const connectDB = async () => {
    const URI = process.env.MONGO_URI;
    if (!URI) {
        console.error("MONGO_URI is not defined in .env");
        process.exit(1);
    }

    try {
        await mongoose.connect(URI, { family: 4 });
        console.log("mongoDB connected");
    } catch (error) {
        console.error("mongoDB connection error:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;