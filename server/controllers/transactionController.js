const Transaction = require("../models/Transaction");

const { CATEGORIES } = Transaction;
const TYPES = ["income", "expense"];

// Only these fields may be set by the client
const pickFields = (body) => {
  const { title, amount, type, category, date, description } = body;
  return { title, amount, type, category, date, description };
};

// Body must be a plain JSON object, not missing, an array or a string
const isValidBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);

// Make user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "2026-12-05" -> Date (start or end of that day, UTC). Returns null if invalid.
const parseDay = (value, endOfDay = false) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z";
  const parsed = new Date(`${value}${time}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// Turns req.query into a MongoDB filter. Returns { filter } or { error }.
const buildFilter = (query) => {
  const { search, type, category, startDate, endDate } = query;
  const filter = {};

  if (typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  if (type) {
    if (!TYPES.includes(type)) return { error: "Type must be income or expense" };
    filter.type = type;
  }

  if (category) {
    if (!CATEGORIES.includes(category)) return { error: "Invalid category" };
    filter.category = category;
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      const start = parseDay(startDate);
      if (!start) return { error: "startDate must be in YYYY-MM-DD format" };
      filter.date.$gte = start;
    }
    if (endDate) {
      const end = parseDay(endDate, true);
      if (!end) return { error: "endDate must be in YYYY-MM-DD format" };
      filter.date.$lte = end;
    }
    if (filter.date.$gte && filter.date.$lte && filter.date.$gte > filter.date.$lte) {
      return { error: "Start date cannot be after end date" };
    }
  }

  return { filter };
};

// GET /api/transactions?search=&type=&category=&startDate=&endDate=&limit=
const getTransactions = async (req, res, next) => {
  try {
    const { filter, error } = buildFilter(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    let query = Transaction.find(filter).sort({ date: -1, createdAt: -1 });

    // Optional ?limit=5 (maximum 100)
    const limit = Number.parseInt(req.query.limit, 10);
    if (Number.isInteger(limit) && limit > 0) {
      query = query.limit(Math.min(limit, 100));
    }

    const transactions = await query;
    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/transactions/:id
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

// POST /api/transactions
const createTransaction = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return res
        .status(400)
        .json({ success: false, message: "Request body must be a JSON object" });
    }
    const transaction = await Transaction.create(pickFields(req.body));
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

// PUT /api/transactions/:id
const updateTransaction = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return res
        .status(400)
        .json({ success: false, message: "Request body must be a JSON object" });
    }
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body),
      { new: true, runValidators: true }
    );
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.status(200).json({ success: true, message: "Transaction deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};