import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import TransactionList from "../components/TransactionList";
import ConfirmationDialog from "../components/ConfirmationDialog";
import Notification from "../components/Notification";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import { getTransactions, deleteTransaction } from "../services/transactionService";
import { getErrorMessage } from "../utils/getErrorMessage";

function TransactionsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notification, setNotification] = useState(
    location.state?.message
      ? { type: "success", message: location.state.message }
      : null
  );
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Clear the passed message so it doesn't reappear when the page is refreshed
  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const handleEdit = (transaction) => {
    navigate(`/transactions/${transaction._id}/edit`);
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteTransaction(pendingDelete._id);
      setTransactions((previous) =>
        previous.filter((item) => item._id !== pendingDelete._id)
      );
      setNotification({ type: "success", message: "Transaction deleted" });
    } catch (error) {
      setNotification({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <div className="card">
      <h2>Transactions</h2>

      <Notification
        type={notification?.type}
        message={notification?.message}
        onClose={() => setNotification(null)}
      />

      {isLoading && <LoadingState message="Loading transactions..." />}

      {!isLoading && loadError && (
        <ErrorMessage message={loadError} onRetry={loadTransactions} />
      )}

      {!isLoading && !loadError && (
        <TransactionList
          transactions={transactions}
          onEdit={handleEdit}
          onDelete={setPendingDelete}
        />
      )}

      <ConfirmationDialog
        isOpen={pendingDelete !== null}
        title="Delete transaction?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed. This cannot be undone.`
            : ""
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default TransactionsPage;