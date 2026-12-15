const express = require("express");
const router = express.Router();

const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transactionController");
const validateObjectId = require("../middleware/validateObjectId");

router.route("/").get(getTransactions).post(createTransaction);

router
  .route("/:id")
  .get(validateObjectId, getTransactionById)
  .put(validateObjectId, updateTransaction)
  .delete(validateObjectId, deleteTransaction);

module.exports = router;