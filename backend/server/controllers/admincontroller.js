const User = require("../models/User");
const Task = require("../models/Task");

// GET /admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -otp").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin") return res.status(403).json({ message: "Cannot delete admin" });
    await Task.deleteMany({ user: req.params.id });
    await user.deleteOne();
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /admin/analytics
const getSystemAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: "done" });
    const activeUsers = await User.countDocuments({ lastActiveDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } });
    res.json({ totalUsers, totalTasks, completedTasks, activeUsers });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /admin/users/:id/reset-password
const resetUserPassword = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.password = req.body.newPassword || "Reset@1234";
    await user.save();
    res.json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getAllUsers, deleteUser, getSystemAnalytics, resetUserPassword };