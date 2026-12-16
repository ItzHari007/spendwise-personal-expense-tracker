import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TransactionForm from "../components/TransactionForm";
import Notification from "../components/Notification";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import { getTransactionById, updateTransaction } from "../services/transactionService";
import { getErrorMessage } from "../utils/getErrorMessage";

function EditTransactionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const loadTransaction = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const data = await getTransactionById(id);
        setTransaction(data);
      } catch (error) {
        setLoadError(getErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    };

    loadTransaction();
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      setNotification(null);
      await updateTransaction(id, data);
      navigate("/transactions", {
        state: { message: "Transaction updated successfully" },
      });
    } catch (error) {
      setNotification({ type: "error", message: getErrorMessage(error) });
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card">
        <LoadingState message="Loading transaction..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="card">
        <ErrorMessage message={loadError} />
        <Link to="/transactions">Back to Transactions</Link>
      </div>
    );
  }

  // The server sends "2026-12-05T00:00:00.000Z"; a date input needs "2026-12-05"
  const initialValues = {
    title: transaction.title,
    amount: String(transaction.amount),
    type: transaction.type,
    category: transaction.category,
    date: transaction.date.slice(0, 10),
    description: transaction.description || "",
  };

  return (
    <div className="card form-card">
      <h2>Edit Transaction</h2>
      <Notification
        type={notification?.type}
        message={notification?.message}
        onClose={() => setNotification(null)}
      />
      <TransactionForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        submitLabel="Update Transaction"
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default EditTransactionPage;