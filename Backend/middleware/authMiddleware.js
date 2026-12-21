const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Expects "Authorization: Bearer <jwt>" with payload { id: <userId> }
const protectAdmin = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      const error = new Error("Not authorized, token missing");
      error.statusCode = 401;
      throw error;
    }

    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) {
      const error = new Error("Not authorized, user not found");
      error.statusCode = 401;
      throw error;
    }
    if (user.role !== "admin") {
      const error = new Error("Admin access only");
      error.statusCode = 403;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protectAdmin };
