
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/User");

const createManager = async () => {
    try {
        const { MANAGER_NAME, MANAGER_EMAIL, MANAGER_PASSWORD } = process.env;

        if (!MANAGER_NAME || !MANAGER_EMAIL || !MANAGER_PASSWORD) {
            throw new Error("Manager environment variables are missing");
        }

        if (MANAGER_PASSWORD.length < 8) {
            throw new Error("Manager password must be at least 8 characters");
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: MANAGER_EMAIL.toLowerCase().trim()
        });

        if (existingUser) {
            throw new Error(
                "This email already exists. Use a different email; this script will not change an existing user's role."
            );
        }

        const hashedPassword = await bcrypt.hash(MANAGER_PASSWORD, 12);

        await User.create({
            name: MANAGER_NAME,
            email: MANAGER_EMAIL,
            password: hashedPassword,
            role: "MANAGER"
        });

        console.log("Manager account created successfully.");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

createManager();
