const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const sendAuthResponse = (res, status, user) => {
  res.status(status).json({
    success: true,
    token: signToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
};

const allStrings = (...values) => values.every((v) => typeof v === "string");

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    // typeof check blocks object payloads like { "$gt": "" } (NoSQL injection)
    if (!allStrings(name, email, password)) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email and password are required" });
    }

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already registered" });
    }

    const user = await User.create({ name, email, password });
    sendAuthResponse(res, 201, user);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!allStrings(email, password)) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+password"
    );
    // Same message for "no such user" and "wrong password"
    if (!user || !(await user.matchPassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    sendAuthResponse(res, 200, user);
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me (protected)
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: { id: req.user._id, name: req.user.name, email: req.user.email },
  });
};

module.exports = { register, login, getMe };