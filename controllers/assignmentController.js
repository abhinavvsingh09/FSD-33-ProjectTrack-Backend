
const Assignment = require("../models/Assignment");
const Project = require("../models/Project");
const User = require("../models/User");
const mongoose = require("mongoose");

// MANAGER: Assign developer to project
exports.assignDeveloper = async (req, res) => {
    try {
        const { projectId, developerId } = req.body || {};
        if (
    !mongoose.isValidObjectId(projectId) ||
    !mongoose.isValidObjectId(developerId)
) {
    return res.status(400).json({
        success: false,
        message: "Invalid project or developer ID"
    });
}

        if (!projectId || !developerId) {
            return res.status(400).json({
                success: false,
                message: "Project ID and Developer ID are required"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot assign developers to this project"
            });
        }

        const developer = await User.findOne({
            _id: developerId,
            role: "DEVELOPER"
        });

        if (!developer) {
            return res.status(404).json({
                success: false,
                message: "Developer not found"
            });
        }

        // Find all existing assignments of this developer
        const existingAssignments = await Assignment.find({
            developer: developerId
        }).populate("project");

        // Check date overlap
        const hasOverlap = existingAssignments.some((assignment) => {
            const existingProject = assignment.project;

            return (
                existingProject &&
                existingProject.startDate <= project.endDate &&
                existingProject.endDate >= project.startDate
            );
        });

        if (hasOverlap) {
            return res.status(400).json({
                success: false,
                message: "Developer already has an overlapping project"
            });
        }

        const assignment = await Assignment.create({
            project: projectId,
            developer: developerId,
            assignedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Developer assigned successfully",
            assignment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Developer is already assigned to this project"
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// MANAGER: View assignments
exports.getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            assignedBy: req.user.id
        })
        .populate("project")
        .populate("developer", "name email");

        res.status(200).json({
            success: true,
            count: assignments.length,
            assignments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DEVELOPER: View own assignments
exports.getMyAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            developer: req.user.id
        })
        .populate("project")
        .populate("assignedBy", "name email");

        res.status(200).json({
            success: true,
            count: assignments.length,
            assignments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
