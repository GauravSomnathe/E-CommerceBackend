const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
} = require("../controllers/wishlist.controller");

// USER WISHLIST
router.get("/", auth, getWishlist);
router.post("/:productId", auth, addToWishlist);
router.delete("/:productId", auth, removeFromWishlist);
router.delete("/", auth, clearWishlist);

module.exports = router;
