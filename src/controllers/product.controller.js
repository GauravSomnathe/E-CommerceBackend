const Product = require("../models/product.model");
const asyncHandler = require("../middlewares/asyncHandler");
const ApiFeatures = require("../utils/apiFeatures");

/**
 * ----------------------------------------------------
 *  CREATE PRODUCT  (ADMIN)
 * ----------------------------------------------------
 */
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    message: "Product created successfully",
    product,
  });
});

/**
 * ----------------------------------------------------
 *  GET ALL PRODUCTS WITH SEARCH, FILTER, PAGINATION
 * ----------------------------------------------------
 */
exports.getAllProducts = asyncHandler(async (req, res) => {
  const resultPerPage = 12;
  const productsCount = await Product.countDocuments();

  const apiFeatures = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter()
    .sort()
    .pagination(resultPerPage);

  const products = await apiFeatures.query;

  res.status(200).json({
    productsCount,
    resultPerPage,
    products,
  });
});

/**
 * ----------------------------------------------------
 *  GET SINGLE PRODUCT
 * ----------------------------------------------------
 */
exports.getSingleProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("reviews.user", "name email");

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json(product);
});


/**
 * ----------------------------------------------------
 *  UPDATE PRODUCT
 * ----------------------------------------------------
 */
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  res.status(200).json({
    message: "Product updated successfully",
    product,
  });
});


/**
 * ----------------------------------------------------
 *  DELETE PRODUCT
 * ----------------------------------------------------
 */
exports.deleteProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  await product.deleteOne();

  res.status(200).json({
    message: "Product deleted successfully",
  });
});


/**
 * ----------------------------------------------------
 *  ADD OR UPDATE REVIEW
 * ----------------------------------------------------
 */
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const alreadyReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user.id.toString()
  );

  if (alreadyReviewed) {
    // Update review
    alreadyReviewed.rating = rating;
    alreadyReviewed.comment = comment;
  } else {
    // Add new review
    product.reviews.push({
      user: req.user.id,
      rating: Number(rating),
      comment,
    });
  }

  product.numOfReviews = product.reviews.length;

  product.ratings =
    product.reviews.reduce((acc, item) => item.rating + acc, 0) /
    product.reviews.length;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    message: "Review added successfully",
  });
});


/**
 * ----------------------------------------------------
 *  GET ALL REVIEWS OF A PRODUCT
 * ----------------------------------------------------
 */
exports.getProductReviews = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.query.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({
    reviews: product.reviews,
  });
});


/**
 * ----------------------------------------------------
 *  DELETE REVIEW
 * ----------------------------------------------------
 */
exports.deleteReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.query.productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== req.query.reviewId.toString()
  );

  const numOfReviews = reviews.length;

  const ratings =
    reviews.reduce((acc, item) => item.rating + acc, 0) /
    (reviews.length || 1);

  await Product.findByIdAndUpdate(
    req.query.productId,
    {
      reviews,
      ratings,
      numOfReviews,
    },
    {
      new: true,
    }
  );

  res.status(200).json({
    message: "Review deleted successfully",
  });
});
