const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One cart per user
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, "Quantity cannot be less than 1"],
        },
        price: {
          type: Number,
          required: true,
        },
        total: {
          type: Number,
          required: true,
        },
      },
    ],

    cartTotal: {
      type: Number,
      default: 0,
    },

    discount: {
      type: Number,
      default: 0,
    },

    grandTotal: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// 🧮 Auto-recalculate totals before saving
cartSchema.pre("save", function (next) {
  this.cartTotal = this.items.reduce((acc, item) => acc + item.total, 0);
  this.grandTotal = this.cartTotal - this.discount;
  next();
});

module.exports = mongoose.model("Cart", cartSchema);
