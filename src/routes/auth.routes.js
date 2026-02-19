const router = require("express").Router();
const {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  updatePassword,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");

const auth = require("../middlewares/auth.middleware");

// PUBLIC
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// PROTECTED
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.put("/password", auth, updatePassword);

// LOGOUT
router.post("/logout", auth, logout);

module.exports = router;
