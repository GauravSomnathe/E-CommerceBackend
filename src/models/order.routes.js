const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const {
  createOrder,
  getOrderById,
  getUserOrders,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
} = require("../controllers/order.controller");

// ===========================
// ORDER ROUTES (User Protected)
// ===========================

// Create a new order from cart
router.post("/", auth, createOrder);

// Get a single order by ID
router.get("/:id", auth, getOrderById);

// Get all orders of logged-in user
router.get("/", auth, getUserOrders);

// Cancel an order (only if status is 'Pending')
router.put("/:id/cancel", auth, cancelOrder);

// ===========================
// ADMIN ROUTES (Restricted)
// ===========================

// Get all orders (Admin)
router.get("/admin/all", auth, updateOrderStatus, getAllOrders);

// Update order status (Admin)
// Ex: Pending → Shipped → Delivered
router.put("/admin/:id/status", auth, updateOrderStatus);

module.exports = router;
