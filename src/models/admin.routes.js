const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

const {
  getAllUsers,
  getAllOrders,
  updateUserRole,
  deleteUser,
  getDashboardStats,
} = require("../controllers/admin.controller");

// ===========================
// ADMIN ROUTES (Protected)
// ===========================

// Get all users
router.get("/users", auth, admin, getAllUsers);

// Get all orders
router.get("/orders", auth, admin, getAllOrders);

// Update user role (make admin/user)
router.put("/users/:id/role", auth, admin, updateUserRole);

// Delete a user
router.delete("/users/:id", auth, admin, deleteUser);

// Dashboard analytics (revenue, users count, orders count)
router.get("/dashboard/stats", auth, admin, getDashboardStats);

module.exports = router;
