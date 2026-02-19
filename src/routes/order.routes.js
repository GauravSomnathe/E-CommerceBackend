const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

const {
  placeOrder,
  getOrderDetails,
  getMyOrders,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
} = require("../controllers/order.controller");

// User routes
router.post("/", auth, placeOrder);
router.get("/", auth, getMyOrders);

// Admin routes
router.get("/admin/all", auth, admin, getAllOrders);
router.put("/admin/:id/status", auth, admin, updateOrderStatus);

// Dynamic routes (placed after admin to avoid shadowing)
router.get("/:id", auth, getOrderDetails);
router.put("/:id/cancel", auth, cancelOrder);

module.exports = router;
