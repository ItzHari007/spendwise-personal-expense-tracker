import TransactionItem from "./TransactionItem";

function TransactionList({
  transactions,
  onEdit,
  onDelete,
  emptyTitle = "No transactions yet.",
  emptyText = "Add your first income or expense to get started.",
}) {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyTitle}</p>
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <TransactionItem
              key={transaction._id}
              transaction={transaction}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionList;