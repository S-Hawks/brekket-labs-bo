const jwt = require("jsonwebtoken");
require("dotenv").config();

// Verify JWT Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer")) {
    return res.status(401).json({
      success: false,
      error: "Access denied. No token provided.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "Token expired. Please login again.",
      });
    }
    return res.status(403).json({
      success: false,
      error: "Invalid token.",
    });
  }
};

// Check if user is Admin or Super Admin
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "Not authenticated",
    });
  }

  if (req.user.role !== "Admin" && req.user.role !== "Super Admin") {
    return res.status(403).json({
      success: false,
      error: "Access denied. Admin privileges required.",
    });
  }
  next();
};

// Check if user is Super Admin only
const isSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "Not authenticated",
    });
  }

  if (req.user.role !== "Super Admin") {
    return res.status(403).json({
      success: false,
      error: "Access denied. Super Admin privileges required.",
    });
  }
  next();
};

module.exports = { verifyToken, isAdmin, isSuperAdmin };
