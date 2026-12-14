
const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    developer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

// Prevent duplicate assignment of the same developer
// to the same project.
assignmentSchema.index(
    { project: 1, developer: 1 },
    { unique: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
