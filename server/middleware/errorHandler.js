const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  // 1. Mongoose validation errors (rule failures)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => {
      // A cast problem inside validation has an ugly default message
      if (e.name === "CastError") return `Invalid value for ${e.path}`;
      return e.message;
    });
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
      errors: messages,
    });
  }

  // 2. Cast errors (wrong data type, e.g. "abc" for a number or date)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path}`,
    });
  }

  // 3. Invalid JSON in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }

  // 4. Request body too large
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  // 5. Database unreachable
  if (
    err.name === "MongoNetworkError" ||
    err.name === "MongoServerSelectionError" ||
    err.name === "MongooseServerSelectionError"
  ) {
    console.error("Database unavailable:", err.message);
    return res.status(503).json({
      success: false,
      message: "Database is temporarily unavailable. Please try again shortly.",
    });
  }
    // Duplicate key (e.g. same email registered twice at once)
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "That value is already in use",
    });
  }

  // 6. Anything else: log details on the server, send a safe message
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Something went wrong on the server",
  });
};

module.exports = { notFound, errorHandler };