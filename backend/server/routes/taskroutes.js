const express = require("express");
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask, getAnalytics, completeFocusSession } = require("../controllers/taskcontroller");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/analytics", getAnalytics);
router.post("/focus-complete", completeFocusSession);
router.get("/", getTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;