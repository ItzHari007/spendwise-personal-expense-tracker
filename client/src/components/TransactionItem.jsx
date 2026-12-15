import { formatCurrency, formatDate } from "../utils/formatters";

function TransactionItem({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === "income";

  return (
    <tr>
      <td>{formatDate(transaction.date)}</td>
      <td>
        <div className="item-title">{transaction.title}</div>
        {transaction.description && (
          <div className="item-description">{transaction.description}</div>
        )}
      </td>
      <td>{transaction.category}</td>
      <td>
        <span className={isIncome ? "badge badge-income" : "badge badge-expense"}>
          {transaction.type}
        </span>
      </td>
      <td className={isIncome ? "amount amount-income" : "amount amount-expense"}>
        {isIncome ? "+" : "-"} {formatCurrency(transaction.amount)}
      </td>
      <td className="actions">
        <button className="btn btn-small" onClick={() => onEdit(transaction)}>
          Edit
        </button>
        <button
          className="btn btn-small btn-danger"
          onClick={() => onDelete(transaction)}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}

export default TransactionItem;