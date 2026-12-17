import { useEffect, useState } from "react";
import SummaryCard from "../components/SummaryCard";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import ExpenseChart from "../components/ExpenseChart";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import { getSummary, getAnalytics } from "../services/dashboardService";
import { getErrorMessage } from "../utils/getErrorMessage";
import { formatCurrency, formatMonth } from "../utils/formatters";

// Same colours as the donut chart, so bars and slices match
const COLORS = [
  "#14213d", "#b08d57", "#2f6b4f", "#9b2c2c", "#4a6fa5",
  "#8a6d3b", "#5e548e", "#3d7a78", "#a0522d",
];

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

  const { monthly, categories } = analytics;
  const totalExpenses = categories.reduce((sum, item) => sum + item.total, 0);

  // Insights (all calculated from data already loaded)
  const savingsRate =
    summary.totalIncome > 0
      ? ((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100
      : 0;

  const topCategory = categories.length > 0 ? categories[0] : null; // API sorts biggest first

  const averageMonthlySpend = monthly.length > 0 ? summary.totalExpenses / monthly.length : 0;

  const highestMonth = monthly.length > 0
    ? monthly.reduce((max, row) => (row.expense > max.expense ? row : max), monthly[0])
    : null;

  return (
    <div className="page-stack">
      {/* Summary cards */}
      <div className="summary-grid">
        <SummaryCard title="Total Income" amount={summary.totalIncome} variant="income" />
        <SummaryCard title="Total Expenses" amount={summary.totalExpenses} variant="expense" />
        <SummaryCard title="Balance" amount={summary.balance} variant="balance" />
        <div className="summary-card summary-savings">
          <p className="summary-title">Savings Rate</p>
          <p className="summary-amount">{savingsRate.toFixed(1)}%</p>
          <p className="summary-note">Share of income you kept</p>
        </div>
      </div>

      {/* Insight strip */}
      <div className="insight-grid">
        <div className="insight-card">
          <span className="insight-label">Top spending category</span>
          <span className="insight-value">{topCategory ? topCategory.category : "No data"}</span>
          {topCategory && (
            <span className="insight-sub">{formatCurrency(topCategory.total)}</span>
          )}
        </div>
        <div className="insight-card">
          <span className="insight-label">Average monthly spend</span>
          <span className="insight-value">{formatCurrency(averageMonthlySpend)}</span>
          <span className="insight-sub">Across all tracked months</span>
        </div>
        <div className="insight-card">
          <span className="insight-label">Highest-spend month</span>
          <span className="insight-value">
            {highestMonth ? formatMonth(highestMonth.month) : "No data"}
          </span>
          {highestMonth && (
            <span className="insight-sub">{formatCurrency(highestMonth.expense)}</span>
          )}
        </div>
        <div className="insight-card">
          <span className="insight-label">Months tracked</span>
          <span className="insight-value">{monthly.length}</span>
          <span className="insight-sub">With at least one transaction</span>
        </div>
      </div>

      {/* Charts row */}
      <div className="analytics-chart-grid">
        <div className="card">
          <h2>Monthly Income vs Expenses</h2>
          <IncomeExpenseChart data={monthly} />
        </div>
        <div className="card">
          <h2>Expense Distribution</h2>
          <ExpenseChart data={categories} />
        </div>
      </div>

      {/* Tables row */}
      <div className="analytics-bottom-grid">
        <div className="card">
          <h2>Monthly Summary</h2>
          {monthly.length === 0 ? (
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
                  {monthly.map((row) => {
                    const net = row.income - row.expense;
                    return (
                      <tr key={row.month}>
                        <td className="item-title">{formatMonth(row.month)}</td>
                        <td className="amount amount-income">{formatCurrency(row.income)}</td>
                        <td className="amount amount-expense">{formatCurrency(row.expense)}</td>
                        <td>
                          <span className={net >= 0 ? "badge badge-income" : "badge badge-expense"}>
                            {net >= 0 ? "+" : "-"} {formatCurrency(Math.abs(net))}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Category Breakdown</h2>
          {categories.length === 0 ? (
            <div className="empty-state">
              <p>No expenses yet.</p>
            </div>
          ) : (
            <ul className="category-list">
              {categories.map((item, index) => {
                const share = (item.total / totalExpenses) * 100;
                return (
                  <li key={item.category} className="category-row">
                    <div className="category-top">
                      <span className="category-name">
                        <span
                          className="category-dot"
                          style={{ background: COLORS[index % COLORS.length] }}
                        />
                        {item.category}
                      </span>
                      <span className="category-amount">
                        {formatCurrency(item.total)}{" "}
                        <span className="category-share">{share.toFixed(1)}%</span>
                      </span>
                    </div>
                    <div className="category-track">
                      <div
                        className="category-fill"
                        style={{
                          width: `${share}%`,
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;