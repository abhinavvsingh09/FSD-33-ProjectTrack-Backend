const express = require("express");
const router = express.Router();

const { getDevelopers } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get(
    "/developers",
    protect,
    authorize("MANAGER"),
    getDevelopers
);

module.exports = router;