import { useState } from "react";
import TransactionList from "../components/TransactionList";
import ConfirmationDialog from "../components/ConfirmationDialog";
import { SAMPLE_TRANSACTIONS } from "../utils/sampleData";

function TransactionsPage() {
  // TEMPORARY: sample data, replaced by API data in Phase 13
  const [transactions, setTransactions] = useState(SAMPLE_TRANSACTIONS);
  const [pendingDelete, setPendingDelete] = useState(null);

  const handleEdit = () => {
    // Editing is connected in Phase 13
  };

  const handleDeleteClick = (transaction) => {
    setPendingDelete(transaction);
  };

  const handleConfirmDelete = () => {
    setTransactions((previous) =>
      previous.filter((item) => item._id !== pendingDelete._id)
    );
    setPendingDelete(null);
  };

  return (
    <div className="card">
      <h2>Transactions</h2>
      <p className="temp-note">
        Showing <strong>temporary sample data</strong>. Real data arrives in Phase 13.
      </p>

      <TransactionList
        transactions={transactions}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <ConfirmationDialog
        isOpen={pendingDelete !== null}
        title="Delete transaction?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed. This cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default TransactionsPage;