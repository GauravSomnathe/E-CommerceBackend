const router = require("express").Router();
const {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  addReview,
} = require("../controllers/product.controller");

const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

// PUBLIC ROUTES
router.get("/", getAllProducts);
router.get("/:id", getSingleProduct);

// USER ROUTES
router.post("/:id/review", auth, addReview);

// ADMIN ROUTES
router.post("/", auth, admin, createProduct);
router.put("/:id", auth, admin, updateProduct);
router.delete("/:id", auth, admin, deleteProduct);

module.exports = router;
