const express = require("express");
const router = express.Router();
const { getAllUsers, deleteUser, getSystemAnalytics, resetUserPassword } = require("../controllers/admincontroller");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);
router.get("/analytics", getSystemAnalytics);
router.put("/users/:id/reset-password", resetUserPassword);

module.exports = router;