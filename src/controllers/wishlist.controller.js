const Wishlist = require("../models/wishlist.model");
const Product = require("../models/product.model");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * ----------------------------------------------------
 *  GET USER WISHLIST
 * ----------------------------------------------------
 */
exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user.id }).populate(
    "products",
    "name price images stock"
  );

  if (!wishlist) {
    return res.status(200).json({
      products: [],
    });
  }

  res.status(200).json(wishlist);
});

/**
 * ----------------------------------------------------
 *  ADD TO WISHLIST
 * ----------------------------------------------------
 */
exports.addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  let wishlist = await Wishlist.findOne({ user: req.user.id });

  if (!wishlist) {
    wishlist = new Wishlist({
      user: req.user.id,
      products: [],
    });
  }

  // prevent duplicate entry
  if (wishlist.products.includes(productId)) {
    return res.status(400).json({ message: "Product already in wishlist" });
  }

  wishlist.products.push(productId);

  await wishlist.save();

  res.status(200).json({
    message: "Added to wishlist",
    wishlist,
  });
});

/**
 * ----------------------------------------------------
 *  REMOVE FROM WISHLIST
 * ----------------------------------------------------
 */
exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const wishlist = await Wishlist.findOne({ user: req.user.id });

  if (!wishlist) {
    return res.status(404).json({ message: "Wishlist not found" });
  }

  wishlist.products = wishlist.products.filter(
    (p) => p.toString() !== productId
  );

  await wishlist.save();

  res.status(200).json({
    message: "Removed from wishlist",
    wishlist,
  });
});
