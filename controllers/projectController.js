
const mongoose = require("mongoose");
const Project = require("../models/Project");
const Assignment = require("../models/Assignment");

// CREATE PROJECT
exports.createProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate } = req.body || {};

        if (!name || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Name, start date and end date are required"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format"
            });
        }

        if (end < start) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date"
            });
        }

        const project = await Project.create({
            name,
            description,
            startDate: start,
            endDate: end,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL PROJECTS
exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            createdBy: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE PROJECT

exports.getProject = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve project"
        });
    }
};

// UPDATE PROJECT
exports.updateProject = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const { name, description, startDate, endDate } = req.body || {};

        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const newStart = startDate !== undefined
            ? new Date(startDate) : project.startDate;

        const newEnd = endDate !== undefined
            ? new Date(endDate) : project.endDate;

        if (
            isNaN(newStart.getTime()) ||
            isNaN(newEnd.getTime()) ||
            newEnd < newStart
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project dates"
            });
        }

        // Find developers assigned to this project
        const currentAssignments = await Assignment.find({
            project: project._id
        });

        const developerIds = currentAssignments.map(
            assignment => assignment.developer
        );

        // Find their other project assignments
        const otherAssignments = await Assignment.find({
            developer: { $in: developerIds },
            project: { $ne: project._id }
        }).populate("project");

        // Check for overlapping dates
        const hasOverlap = otherAssignments.some(({ project }) =>
            project &&
            project.startDate <= newEnd &&
            project.endDate >= newStart
        );

        if (hasOverlap) {
            return res.status(400).json({
                success: false,
                message: "Updated dates conflict with an existing developer assignment"
            });
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;

        project.startDate = newStart;
        project.endDate = newEnd;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500).json({
            success: false,
            message: error.name === "ValidationError"
                ? error.message
                : "Failed to update project"
        });
    }
};

// DELETE PROJECT
exports.deleteProject = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        await Assignment.deleteMany({
            project: project._id
        });

        res.status(200).json({
            success: true,
            message: "Project and associated assignments deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
};
