const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const updateStreak = async (user) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const last = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
  if (last) {
    last.setHours(0,0,0,0);
    const diff = (today - last) / (1000*60*60*24);
    if (diff === 1) user.streak += 1;
    else if (diff > 1) user.streak = 1;
  } else { user.streak = 1; }
  user.lastActiveDate = new Date();
};

// POST /auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Please fill in all fields" });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });
    const user = await User.create({ name, email, password, isVerified: true });
    await updateStreak(user);
    await user.save();
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, points: user.points, level: user.level,
      streak: user.streak, badges: user.badges,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// POST /auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Please enter email and password" });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });
    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });
    await updateStreak(user);
    await user.save();
    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, points: user.points, level: user.level,
      streak: user.streak, badges: user.badges, focusSessions: user.focusSessions,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// GET /auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (error) { res.status(500).json({ message: "Server error" }); }
};

// POST /auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: "If that email exists, a reset link has been sent." });
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
    console.log("Reset URL (dev):", resetUrl);
    res.json({ message: "If that email exists, a reset link has been sent.", resetUrl });
  } catch (error) { res.status(500).json({ message: "Server error" }); }
};

// POST /auth/reset-password/:token
const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({ resetPasswordToken: hashedToken, resetPasswordExpire: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ message: "Invalid or expired reset token" });
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.json({ message: "Password reset successful", token: generateToken(user._id) });
  } catch (error) { res.status(500).json({ message: "Server error" }); }
};

module.exports = { register, login, getMe, forgotPassword, resetPassword };