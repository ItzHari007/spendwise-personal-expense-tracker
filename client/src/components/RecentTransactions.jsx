import { Link } from "react-router-dom";
import { formatCurrency, formatDate } from "../utils/formatters";

function RecentTransactions({ transactions }) {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <p>No transactions yet.</p>
        <Link to="/add">Add your first transaction</Link>
      </div>
    );
  }

  return (
    <ul className="recent-list">
      {transactions.map((transaction) => {
        const isIncome = transaction.type === "income";
        return (
          <li key={transaction._id} className="recent-item">
            <div>
              <div className="item-title">{transaction.title}</div>
              <div className="item-description">
                {transaction.category} · {formatDate(transaction.date)}
              </div>
            </div>
            <div className={isIncome ? "amount amount-income" : "amount amount-expense"}>
              {isIncome ? "+" : "-"} {formatCurrency(transaction.amount)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default RecentTransactions;