const jwt = require("jsonwebtoken");
const User = require("../models/User");

const unauthorized = (res, message) =>
  res.status(401).json({ success: false, message });

const protect = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      return unauthorized(res, "Not authorized, please log in");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return unauthorized(res, "User no longer exists, please log in again");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return unauthorized(res, "Session expired or invalid, please log in again");
    }
    next(error); // real server problems still become 500/503
  }
};

module.exports = { protect };