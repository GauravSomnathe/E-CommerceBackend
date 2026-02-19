const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");

const {
  addToCart,
  getCart,
  updateQuantity,
  removeItem,
  clearCart,
} = require("../controllers/cart.controller");

// Cart routes (User Protected)
router.get("/", auth, getCart);
router.post("/", auth, addToCart);
router.put("/:itemId", auth, updateQuantity);
router.delete("/:itemId", auth, removeItem);
router.delete("/", auth, clearCart);

module.exports = router;
