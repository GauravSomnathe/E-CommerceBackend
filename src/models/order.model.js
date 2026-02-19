const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    priceAtPurchase: {
      type: Number,
    },
  },
  { _id: false }
);

const shippingInfoSchema = new mongoose.Schema(
  {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    phoneNo: { type: String },
  },
  { _id: false }
);

const paymentInfoSchema = new mongoose.Schema(
  {
    id: { type: String },
    method: { type: String },
    status: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [arr => arr.length > 0, "Order must contain at least one item"],
    },
    shippingInfo: shippingInfoSchema,
    paymentInfo: paymentInfoSchema,

    totalPrice: { type: Number, required: true, min: 0 },

    // Payment/Order tracking
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Canceled"],
      default: "Processing",
    },
    paidAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
