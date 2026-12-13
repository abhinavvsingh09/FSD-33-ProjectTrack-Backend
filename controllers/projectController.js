
const Project = require("../models/Project");

// CREATE PROJECT
exports.createProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate } = req.body;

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
        res.status(400).json({
            success: false,
            message: "Invalid project ID"
        });
    }
};

// UPDATE PROJECT
exports.updateProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate } = req.body;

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
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE PROJECT
exports.deleteProject = async (req, res) => {
    try {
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

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid project ID"
        });
    }
};

