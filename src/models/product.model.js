const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
    },

    discountPrice: {
      type: Number,
      default: 0,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
    },

    brand: {
      type: String,
      default: "No Brand",
    },

    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: 0,
    },

    images: [
      {
        url: { type: String, required: true },
        public_id: { type: String, required: true },
      },
    ],

    seller: {
      type: String,
      default: "Admin",
    },

    ratings: {
      type: Number,
      default: 0,
    },

    numReviews: {
      type: Number,
      default: 0,
    },

    // Connected to review.model.js
    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        name: { type: String, required: true },
        rating: { type: Number, required: true },
        comment: { type: String, required: true },
      },
    ],

    // For filtering/sorting advanced search
    tags: [String],

    // If product is featured
    isFeatured: {
      type: Boolean,
      default: false,
    },

    // If product is active or disabled
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Auto-calc average rating
productSchema.methods.calculateRatings = function () {
  if (this.reviews.length === 0) {
    this.ratings = 0;
    this.numReviews = 0;
  } else {
    this.numReviews = this.reviews.length;
    this.ratings =
      this.reviews.reduce((acc, item) => acc + item.rating, 0) /
      this.reviews.length;
  }
  return this.save();
};

module.exports = mongoose.model("Product", productSchema);
