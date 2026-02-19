const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const mongoose = require("mongoose");

class OrderService {
  // Create new order
  async createOrder(userId, orderData) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const { shippingInfo, paymentInfo } = orderData;

      // Fetch cart
      const cart = await Cart.findOne({ user: userId }).populate("items.product");
      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty");
      }

      // Calculate total
      let totalAmount = 0;
      cart.items.forEach((item) => {
        totalAmount += item.quantity * item.product.price;
      });

      // Create order
      const order = await Order.create(
        [
          {
            user: userId,
            orderItems: cart.items.map((item) => ({
              product: item.product._id,
              quantity: item.quantity,
              price: item.product.price,
            })),
            shippingInfo,
            paymentInfo,
            totalAmount,
            orderStatus: "Processing",
          },
        ],
        { session }
      );

      // Reduce stock
      for (const item of cart.items) {
        const product = await Product.findById(item.product._id);
        product.stock -= item.quantity;
        await product.save({ session });
      }

      // Clear cart
      cart.items = [];
      await cart.save({ session });

      await session.commitTransaction();
      session.endSession();

      return order[0];
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw new Error(error.message);
    }
  }

  // Get all orders of a user
  async getUserOrders(userId) {
    return await Order.find({ user: userId }).populate("orderItems.product");
  }

  // Get order by ID
  async getOrderById(orderId) {
    const order = await Order.findById(orderId).populate("orderItems.product");

    if (!order) throw new Error("Order not found");

    return order;
  }

  // Admin: Get all orders
  async getAllOrders() {
    return await Order.find().populate("user").populate("orderItems.product");
  }

  // Admin: Update order status
  async updateOrderStatus(orderId, status) {
    const order = await Order.findById(orderId);
    if (!order) throw new Error("Order not found");

    order.orderStatus = status;

    if (status === "Delivered") {
      order.deliveredAt = new Date();
    }

    return await order.save();
  }
}

module.exports = new OrderService();
