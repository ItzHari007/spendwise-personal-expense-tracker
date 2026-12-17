const Transaction = require("../models/Transaction");

// Turn the grouped result [{ _id: "income", total: 100 }, ...] into plain numbers
const extractTotals = (groups) => {
  let income = 0;
  let expense = 0;
  groups.forEach((group) => {
    if (group._id === "income") income = group.total;
    if (group._id === "expense") expense = group.total;
  });
  return { income, expense };
};

// Avoid decimal glitches such as 0.1 + 0.2 = 0.30000000000000004
const round = (value) => Math.round(value * 100) / 100;

// GET /api/dashboard/summary
const getSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // All-time totals for this user
    const allTime = await Transaction.aggregate([
      { $match: { user: userId } },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);
    const totals = extractTotals(allTime);

    // Current month totals for this user
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const thisMonth = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startOfMonth, $lt: startOfNextMonth },
        },
      },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);
    const monthTotals = extractTotals(thisMonth);

    res.status(200).json({
      success: true,
      data: {
        totalIncome: round(totals.income),
        totalExpenses: round(totals.expense),
        balance: round(totals.income - totals.expense),
        monthlyIncome: round(monthTotals.income),
        monthlyExpenses: round(monthTotals.expense),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Income and expense per month for this user
    const monthlyRaw = await Transaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Combine income and expense rows into one entry per month
    const monthlyMap = {};
    monthlyRaw.forEach((row) => {
      const { year, month, type } = row._id;
      const key = `${year}-${String(month).padStart(2, "0")}`;
      if (!monthlyMap[key]) {
        monthlyMap[key] = { month: key, income: 0, expense: 0 };
      }
      monthlyMap[key][type] = round(row.total);
    });
    const monthly = Object.values(monthlyMap);

    // Expense total per category for this user
    const categoryRaw = await Transaction.aggregate([
      { $match: { user: userId, type: "expense" } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
    ]);
    const categories = categoryRaw.map((row) => ({
      category: row._id,
      total: round(row.total),
    }));

    res.status(200).json({
      success: true,
      data: { monthly, categories },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getAnalytics };