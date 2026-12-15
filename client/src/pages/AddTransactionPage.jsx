import { useState } from "react";
import TransactionForm from "../components/TransactionForm";
import { formatCurrency } from "../utils/formatters";

function AddTransactionPage() {
  const [lastSubmitted, setLastSubmitted] = useState(null);

  // TEMPORARY: Phase 13 replaces this with a real API call
  const handleSubmit = (data) => {
    setLastSubmitted(data);
  };

  return (
    <div className="card form-card">
      <h2>Add Transaction</h2>
      <TransactionForm onSubmit={handleSubmit} submitLabel="Add Transaction" />

      {lastSubmitted && (
        <div className="temp-note">
          <strong>Temporary preview (not saved to the database):</strong>
          <p>
            {lastSubmitted.title}, {formatCurrency(lastSubmitted.amount)},{" "}
            {lastSubmitted.type}, {lastSubmitted.category}, {lastSubmitted.date}
          </p>
          <p>Saving to MongoDB is added in Phase 13.</p>
        </div>
      )}
    </div>
  );
}

export default AddTransactionPage;