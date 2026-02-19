const Product = require("../models/product.model");
const ApiFeatures = require("../utils/apiFeatures");

class ProductService {
  // Create a new product
  async createProduct(productData) {
    const product = await Product.create(productData);
    return product;
  }

  // Get all products with search, filter, pagination
  async getAllProducts(query) {
    const resultPerPage = 12;
    const productsCount = await Product.countDocuments();

    const apiFeatures = new ApiFeatures(Product.find(), query)
      .search()
      .filter()
      .pagination(resultPerPage);

    const products = await apiFeatures.query;

    return {
      products,
      productsCount,
      resultPerPage,
    };
  }

  // Get single product
  async getProductById(productId) {
    const product = await Product.findById(productId);

    if (!product) throw new Error("Product not found");

    return product;
  }

  // Update product
  async updateProduct(productId, updatedData) {
    const product = await Product.findById(productId);
    if (!product) throw new Error("Product not found");

    Object.assign(product, updatedData);
    return await product.save();
  }

  // Delete product
  async deleteProduct(productId) {
    const product = await Product.findById(productId);
    if (!product) throw new Error("Product not found");

    await product.remove();
    return { message: "Product deleted successfully" };
  }

  // Add or update review
  async addReview(userId, userName, rating, comment, productId) {
    const product = await Product.findById(productId);

    if (!product) throw new Error("Product not found");

    const existingReview = product.reviews.find(
      (review) => review.user.toString() === userId.toString()
    );

    if (existingReview) {
      // Update review
      existingReview.rating = rating;
      existingReview.comment = comment;
    } else {
      // Add new review
      product.reviews.push({
        user: userId,
        name: userName,
        rating,
        comment,
      });
      product.numOfReviews = product.reviews.length;
    }

    // Recalculate rating
    let sum = 0;
    product.reviews.forEach((rev) => (sum += rev.rating));
    product.ratings = sum / product.reviews.length;

    await product.save();

    return product;
  }

  // Delete review
  async deleteReview(productId, reviewId) {
    const product = await Product.findById(productId);

    if (!product) throw new Error("Product not found");

    product.reviews = product.reviews.filter(
      (rev) => rev._id.toString() !== reviewId.toString()
    );

    // Update review count
    product.numOfReviews = product.reviews.length;

    // Recalculate ratings
    if (product.reviews.length === 0) {
      product.ratings = 0;
    } else {
      let sum = 0;
      product.reviews.forEach((rev) => (sum += rev.rating));
      product.ratings = sum / product.reviews.length;
    }

    await product.save();

    return product;
  }
}

module.exports = new ProductService();
