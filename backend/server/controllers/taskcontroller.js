const Task = require("../models/Task");
const User = require("../models/User");

const BADGE_RULES = [
  { id: "first_task", emoji: "🌟", name: "First Step", description: "Complete your first task", condition: (u, count) => count >= 1 },
  { id: "five_tasks", emoji: "🔥", name: "On Fire", description: "Complete 5 tasks", condition: (u, count) => count >= 5 },
  { id: "ten_tasks", emoji: "⚡", name: "Speed Demon", description: "Complete 10 tasks", condition: (u, count) => count >= 10 },
  { id: "twenty_five_tasks", emoji: "🏆", name: "Productivity Master", description: "Complete 25 tasks", condition: (u, count) => count >= 25 },
  { id: "streak_7", emoji: "🎯", name: "Week Warrior", description: "7-day streak", condition: (u) => u.streak >= 7 },
  { id: "points_100", emoji: "💎", name: "Century Club", description: "Earn 100 points", condition: (u) => u.points >= 100 },
];

const checkBadges = async (user) => {
  const completedCount = await Task.countDocuments({ user: user._id, status: "done" });
  const newBadges = [];

  for (const rule of BADGE_RULES) {
    if (!user.badges.includes(rule.id) && rule.condition(user, completedCount)) {
      user.badges.push(rule.id);
      newBadges.push(rule);
    }
  }

  if (newBadges.length > 0) await user.save();
  return newBadges;
};

// GET /tasks
const getTasks = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: "i" };

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    const total = tasks.length;
    const done = tasks.filter(t => t.status === "done").length;
    const inProgress = tasks.filter(t => t.status === "in-progress").length;
    const todo = tasks.filter(t => t.status === "todo").length;
    const now = new Date();
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== "done").length;

    res.json({ tasks, stats: { total, done, inProgress, todo, overdue } });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /tasks
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const task = await Task.create({
      user: req.user._id,
      title, description,
      status: status || "todo",
      priority: priority || "medium",
      dueDate,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const wasNotDone = task.status !== "done";
    const isNowDone = req.body.status === "done";

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });

    let newBadges = [];
    let pointsEarned = 0;

    if (wasNotDone && isNowDone) {
      updated.completedAt = new Date();
      await updated.save();

      const user = await User.findById(req.user._id);
      const priorityPoints = { low: 5, medium: 10, high: 15, urgent: 20 };
      pointsEarned = priorityPoints[updated.priority] || 10;
      user.points += pointsEarned;
      user.level = Math.floor(user.points / 50) + 1;
      await user.save();
      newBadges = await checkBadges(user);
    }

    res.json({ task: updated, pointsEarned, newBadges });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /tasks/analytics
const getAnalytics = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    const tasks = await Task.find({ user: req.user._id });
    const now = new Date();

    const total = tasks.length;
    const done = tasks.filter(t => t.status === "done").length;
    const inProgress = tasks.filter(t => t.status === "in-progress").length;
    const todo = tasks.filter(t => t.status === "todo").length;
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== "done").length;
    const productivityScore = total > 0 ? Math.round((done / total) * 100) : 0;

    // Weekly data (last 7 days)
    const weekly = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStart = new Date(d.setHours(0, 0, 0, 0));
      const dayEnd = new Date(d.setHours(23, 59, 59, 999));
      const count = tasks.filter(t => t.completedAt && t.completedAt >= dayStart && t.completedAt <= dayEnd).length;
      weekly.push({ day: dayStart.toLocaleDateString("en", { weekday: "short" }), completed: count });
    }

    // Monthly data (last 6 months)
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.toLocaleDateString("en", { month: "short" });
      const count = tasks.filter(t => {
        if (!t.completedAt) return false;
        const cd = new Date(t.completedAt);
        return cd.getMonth() === d.getMonth() && cd.getFullYear() === d.getFullYear();
      }).length;
      monthly.push({ month, completed: count });
    }

    res.json({
      stats: { total, done, inProgress, todo, overdue, productivityScore },
      user: { points: user.points, level: user.level, streak: user.streak, focusSessions: user.focusSessions, badges: user.badges },
      weekly,
      monthly,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /tasks/focus-complete
const completeFocusSession = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.points += 5;
    user.focusSessions += 1;
    user.level = Math.floor(user.points / 50) + 1;
    await user.save();
    const newBadges = await checkBadges(user);
    res.json({ points: user.points, focusSessions: user.focusSessions, level: user.level, newBadges });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getAnalytics, completeFocusSession };