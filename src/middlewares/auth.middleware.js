const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const asyncHandler = require("./asyncHandler");

const authMiddleware = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Check Authorization header: "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // If no token found
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized — No token provided",
    });
  }

  // 2. Verify JWT token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3. Fetch user data and attach to req.user
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized — User not found",
    });
  }

  req.user = user; // attach user to request
  next();
});

module.exports = authMiddleware;
