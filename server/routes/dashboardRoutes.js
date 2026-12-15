const express = require("express");
const router = express.Router();

const { getSummary, getAnalytics } = require("../controllers/dashboardController");

router.get("/summary", getSummary);
router.get("/analytics", getAnalytics);

module.exports = router;