const User = require("../models/User");

exports.getDevelopers = async (req, res) => {
    try {
        const developers = await User.find({
            role: "DEVELOPER"
        }).select("name email");

        res.status(200).json({
            success: true,
            count: developers.length,
            developers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};