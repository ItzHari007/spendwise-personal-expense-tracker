import { useEffect, useState } from "react";
import SummaryCard from "../components/SummaryCard";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import ExpenseChart from "../components/ExpenseChart";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import { getSummary, getAnalytics } from "../services/dashboardService";
import { getErrorMessage } from "../utils/getErrorMessage";
import { formatCurrency, formatMonth } from "../utils/formatters";

function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadAnalytics = async () => {
      try {
        setIsLoading(true);
        setError("");
        const [summaryData, analyticsData] = await Promise.all([
          getSummary(),
          getAnalytics(),
        ]);
        if (!ignore) {
          setSummary(summaryData);
          setAnalytics(analyticsData);
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadAnalytics();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  if (isLoading) {
    return (
      <div className="card">
        <LoadingState message="Loading analytics..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      </div>
    );
  }

  const totalExpenses = analytics.categories.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="page-stack">
      <div className="summary-grid summary-grid-3">
        <SummaryCard title="Total Income" amount={summary.totalIncome} variant="income" />
        <SummaryCard title="Total Expenses" amount={summary.totalExpenses} variant="expense" />
        <SummaryCard title="Balance" amount={summary.balance} variant="balance" />
      </div>

      <div className="card">
        <h2>Monthly Income vs Expenses</h2>
        <IncomeExpenseChart data={analytics.monthly} />
      </div>

      <div className="card">
        <h2>Monthly Summary</h2>
        {analytics.monthly.length === 0 ? (
          <div className="empty-state">
            <p>No monthly data yet.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expenses</th>
                  <th>Net</th>
                </tr>
              </thead>
              <tbody>
                {analytics.monthly.map((row) => {
                  const net = row.income - row.expense;
                  return (
                    <tr key={row.month}>
                      <td>{formatMonth(row.month)}</td>
                      <td className="amount amount-income">{formatCurrency(row.income)}</td>
                      <td className="amount amount-expense">{formatCurrency(row.expense)}</td>
                      <td className={net >= 0 ? "amount amount-income" : "amount amount-expense"}>
                        {formatCurrency(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="chart-grid">
        <div className="card">
          <h2>Expense Distribution</h2>
          <ExpenseChart data={analytics.categories} />
        </div>
        <div className="card">
          <h2>Category Breakdown</h2>
          {analytics.categories.length === 0 ? (
            <div className="empty-state">
              <p>No expenses yet.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Spent</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.categories.map((item) => (
                    <tr key={item.category}>
                      <td>{item.category}</td>
                      <td className="amount">{formatCurrency(item.total)}</td>
                      <td>{((item.total / totalExpenses) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;