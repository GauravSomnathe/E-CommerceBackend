const User = require("../models/user.model");
const asyncHandler = require("../middlewares/asyncHandler");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/email");
const generateTokens = require("../utils/generateTokens");

// REGISTER
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  let user = await User.findOne({ email });
  if (user) {
    return res.status(400).json({ success: false, message: "User already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);

  user = await User.create({
    name,
    email,
    password: hashed,
  });

  const tokens = generateTokens(user._id);

  res.status(201).json({ success: true, user, ...tokens });
});

// LOGIN
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) return res.status(400).json({ success: false, message: "Invalid email or password" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ success: false, message: "Invalid email or password" });

  const tokens = generateTokens(user._id);

  res.status(200).json({ success: true, user, ...tokens });
});

// LOGOUT
exports.logout = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

// GET PROFILE
exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.status(200).json({ success: true, user });
});

// UPDATE PROFILE
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, email },
    { new: true }
  );

  res.status(200).json({ success: true, user });
});

// UPDATE PASSWORD
exports.updatePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) return res.status(400).json({ success: false, message: "Incorrect old password" });

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.status(200).json({ success: true, message: "Password updated" });
});

// FORGOT PASSWORD (SEND LINK)
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ success: false, message: "No user found" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  await sendEmail(email, "Password Reset", `Reset your password: ${resetUrl}`);

  res.status(200).json({ success: true, message: "Reset email sent" });
});

// RESET PASSWORD
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const hashed = await bcrypt.hash(password, 10);

  await User.findByIdAndUpdate(decoded.id, { password: hashed });

  res.status(200).json({ success: true, message: "Password updated" });
});
