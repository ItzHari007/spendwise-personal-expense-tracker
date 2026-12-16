import { useState } from "react";
import TransactionForm from "../components/TransactionForm";
import Notification from "../components/Notification";
import { createTransaction } from "../services/transactionService";
import { getErrorMessage } from "../utils/getErrorMessage";

function AddTransactionPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      setNotification(null);
      await createTransaction(data);
      setNotification({ type: "success", message: "Transaction added successfully" });
      setFormKey((key) => key + 1); // changing the key gives us a fresh empty form
    } catch (error) {
      setNotification({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Add Transaction</h2>
      <Notification
        type={notification?.type}
        message={notification?.message}
        onClose={() => setNotification(null)}
      />
      <TransactionForm
        key={formKey}
        onSubmit={handleSubmit}
        submitLabel="Add Transaction"
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default AddTransactionPage;