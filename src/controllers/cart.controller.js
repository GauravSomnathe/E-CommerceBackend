const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * ----------------------------------------------------
 *  GET USER CART
 * ----------------------------------------------------
 */
exports.getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate(
    "items.product",
    "name price images stock"
  );

  if (!cart) {
    return res.status(200).json({
      items: [],
      totalPrice: 0,
    });
  }

  res.status(200).json(cart);
});

/**
 * ----------------------------------------------------
 *  ADD ITEM TO CART
 * ----------------------------------------------------
 */
exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    cart = new Cart({
      user: req.user.id,
      items: [],
    });
  }

  // Check if product already exists in cart
  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    // Update quantity
    existingItem.quantity += quantity;
  } else {
    // Add new product
    cart.items.push({
      product: productId,
      quantity,
    });
  }

  // Calculate total price
  cart.totalPrice = await calculateCartTotal(cart.items);

  await cart.save();

  res.status(200).json({
    message: "Product added to cart",
    cart,
  });
});

/**
 * ----------------------------------------------------
 *  UPDATE ITEM QUANTITY
 * ----------------------------------------------------
 */
exports.updateQuantity = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  const item = cart.items.find(
    (i) => i.product.toString() === productId
  );

  if (!item) {
    return res.status(404).json({ message: "Item not found in cart" });
  }

  item.quantity = quantity;

  cart.totalPrice = await calculateCartTotal(cart.items);

  await cart.save();

  res.status(200).json({
    message: "Cart updated successfully",
    cart,
  });
});

/**
 * ----------------------------------------------------
 *  REMOVE ITEM FROM CART
 * ----------------------------------------------------
 */
exports.removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  cart.totalPrice = await calculateCartTotal(cart.items);

  await cart.save();

  res.status(200).json({
    message: "Item removed from cart",
    cart,
  });
});

/**
 * ----------------------------------------------------
 *  CLEAR CART
 * ----------------------------------------------------
 */
exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({ message: "Cart not found" });
  }

  cart.items = [];
  cart.totalPrice = 0;

  await cart.save();

  res.status(200).json({
    message: "Cart cleared successfully",
  });
});

/**
 * ----------------------------------------------------
 *  HELPER → CALCULATE CART TOTAL PRICE
 * ----------------------------------------------------
 */
const calculateCartTotal = async (items) => {
  let total = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (product) {
      total += product.price * item.quantity;
    }
  }

  return total;
};
