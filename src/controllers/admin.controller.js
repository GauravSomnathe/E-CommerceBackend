const Product = require("../models/product.model");
const User = require("../models/user.model");
const Order = require("../models/order.model");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * ----------------------------------------------------
 *  ADMIN — ADD PRODUCT
 * ----------------------------------------------------
 */
exports.addProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    stock,
    category,
    brand,
    images,
  } = req.body;

  if (!name || !price || !stock) {
    return res.status(400).json({ message: "Name, price & stock are required" });
  }

  const product = await Product.create({
    name,
    description,
    price,
    stock,
    category,
    brand,
    images: images || [],
  });

  res.status(201).json({
    message: "Product added successfully",
    product,
  });
});


/**
 * ----------------------------------------------------
 *  ADMIN — UPDATE PRODUCT
 * ----------------------------------------------------
 */
exports.updateProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  const updated = await Product.findByIdAndUpdate(
    productId,
    { $set: req.body },
    { new: true }
  );

  if (!updated) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({
    message: "Product updated successfully",
    updated,
  });
});


/**
 * ----------------------------------------------------
 *  ADMIN — DELETE PRODUCT
 * ----------------------------------------------------
 */
exports.deleteProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  const deleted = await Product.findByIdAndDelete(productId);

  if (!deleted) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({
    message: "Product deleted successfully",
  });
});


/**
 * ----------------------------------------------------
 *  ADMIN — GET ALL USERS
 * ----------------------------------------------------
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password");

  res.status(200).json(users);
});


/**
 * ----------------------------------------------------
 *  ADMIN — MAKE USER ADMIN
 * ----------------------------------------------------
 */
exports.makeAdmin = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { role: "admin" },
    { new: true }
  );

  if (!updatedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({
    message: "User promoted to admin",
    user: updatedUser,
  });
});


/**
 * ----------------------------------------------------
 *  ADMIN — DASHBOARD ANALYTICS
 * ----------------------------------------------------
 */
exports.adminDashboard = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();

  const revenueData = await Order.aggregate([
    { $match: { paymentStatus: "paid" } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$totalPrice" },
      },
    },
  ]);

  const totalRevenue = revenueData[0]?.totalRevenue || 0;

  const lowStockProducts = await Product.find({ stock: { $lt: 10 } }).select(
    "name stock"
  );

  res.status(200).json({
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    lowStockProducts,
  });
});


/**
 * ----------------------------------------------------
 *  ADMIN — GET ALL ORDERS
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
 *  ADMIN — UPDATE ORDER STATUS
 * ----------------------------------------------------
 */
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;

  const order = await Order.findById(orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.orderStatus = status;
  await order.save();

  res.status(200).json({
    message: "Order status updated",
    order,
  });
});
