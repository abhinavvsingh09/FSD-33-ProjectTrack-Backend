
const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect, authorize("MANAGER"));

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:id", getProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

module.exports = router;

