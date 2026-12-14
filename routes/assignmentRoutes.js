
const express = require("express");
const router = express.Router();

const {
    assignDeveloper,
    getAllAssignments,
    getMyAssignments
} = require("../controllers/assignmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", authorize("MANAGER"), assignDeveloper);
router.get("/", authorize("MANAGER"), getAllAssignments);
router.get("/my", authorize("DEVELOPER"), getMyAssignments);

module.exports = router;

