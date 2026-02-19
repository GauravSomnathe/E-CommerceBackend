const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

const {
  getAllUsers,
  getAllOrders,
  makeAdmin,
  adminDashboard,
} = require("../controllers/admin.controller");

// ADMIN PROTECTED
router.get("/users", auth, admin, getAllUsers);
router.get("/orders", auth, admin, getAllOrders);
router.put("/users/:id/role", auth, admin, makeAdmin);
router.get("/dashboard/stats", auth, admin, adminDashboard);

module.exports = router;
