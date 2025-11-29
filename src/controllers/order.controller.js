const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * ----------------------------------------------------
 *  PLACE NEW ORDER
 * ----------------------------------------------------
 */
exports.placeOrder = asyncHandler(async (req, res) => {
  const {
    shippingInfo,
    paymentInfo,
    items,
    totalPrice,
  } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "Order items are required" });
  }

  // Create order
  const order = await Order.create({
    user: req.user.id,
    items,
    shippingInfo,
    paymentInfo,
    totalPrice,
    paidAt: paymentInfo.status === "paid" ? Date.now() : null,
  });

  // Reduce stock
  for (let item of items) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock -= item.quantity;
      await product.save();
    }
  }

  // Clear cart after order
  await Cart.findOneAndUpdate(
    { user: req.user.id },
    { items: [], totalPrice: 0 }
  );

  res.status(201).json({
    message: "Order placed successfully",
    order,
  });
});

/**
 * ----------------------------------------------------
 *  GET USER ORDERS
 * ----------------------------------------------------
 */
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate("items.product", "name price images");

  res.status(200).json(orders);
});

/**
 * ----------------------------------------------------
 *  GET SINGLE ORDER DETAILS
 * ----------------------------------------------------
 */
exports.getOrderDetails = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate("items.product", "name price images");

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  // Only owner or admin can view the order
  if (order.user._id.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized" });
  }

  res.status(200).json(order);
});

/**
 * ----------------------------------------------------
 *  CANCEL ORDER (User)
 * ----------------------------------------------------
 */
exports.cancelOrder = asyncHandler(async (req, res) => {
  const orderId = req.params.id;

  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.user.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  if (order.orderStatus !== "Processing") {
    return res.status(400).json({ message: "Order cannot be canceled now" });
  }

  // restore stock
  for (let item of order.items) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }

  order.orderStatus = "Canceled";
  await order.save();

  res.status(200).json({
    message: "Order canceled successfully",
    order,
  });
});

/**
 * ----------------------------------------------------
 *  ADMIN: GET ALL ORDERS
 * ----------------------------------------------------
 */
exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.product", "name price images");

  res.status(200).json(orders);
});

/**
 * ----------------------------------------------------
 *  ADMIN: UPDATE ORDER STATUS
 * ----------------------------------------------------
 */
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;

  const order = await Order.findById(orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  // allowed status changes
  const validStatus = ["Processing", "Shipped", "Delivered", "Canceled"];
  if (!validStatus.includes(status)) {
    return res.status(400).json({ message: "Invalid order status" });
  }

  // track delivered time
  if (status === "Delivered") {
    order.deliveredAt = Date.now();
  }

  order.orderStatus = status;

  await order.save();

  res.status(200).json({
    message: "Order status updated successfully",
    order,
  });
});

/**
 * ----------------------------------------------------
 *  ADMIN: GET TOTAL SALES + TOTAL ORDERS + REVENUE
 * ----------------------------------------------------
 */
exports.getOrderStats = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();

  const revenueData = await Order.aggregate([
    { $match: { paymentStatus: "paid" } },
    {
      $group: {
        _id: null,
        revenue: { $sum: "$totalPrice" },
      },
    },
  ]);

  const revenue = revenueData[0]?.revenue || 0;

  res.status(200).json({
    totalOrders,
    revenue,
  });
});
