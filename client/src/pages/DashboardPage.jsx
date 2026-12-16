import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SummaryCard from "../components/SummaryCard";
import IncomeExpenseChart from "../components/IncomeExpenseChart";
import ExpenseChart from "../components/ExpenseChart";
import RecentTransactions from "../components/RecentTransactions";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import { getSummary, getAnalytics } from "../services/dashboardService";
import { getTransactions } from "../services/transactionService";
import { getErrorMessage } from "../utils/getErrorMessage";

function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recent, setRecent] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setError("");
        const [summaryData, analyticsData, recentData] = await Promise.all([
          getSummary(),
          getAnalytics(),
          getTransactions({ limit: 5 }),
        ]);
        if (!ignore) {
          setSummary(summaryData);
          setAnalytics(analyticsData);
          setRecent(recentData);
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  if (isLoading) {
    return (
      <div className="card">
        <LoadingState message="Loading dashboard..." />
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

  return (
    <div className="page-stack">
      <div className="summary-grid">
        <SummaryCard title="Total Income" amount={summary.totalIncome} variant="income" />
        <SummaryCard title="Total Expenses" amount={summary.totalExpenses} variant="expense" />
        <SummaryCard title="Balance" amount={summary.balance} variant="balance" />
        <SummaryCard
          title="This Month's Income"
          amount={summary.monthlyIncome}
          variant="income"
          note="Current calendar month"
        />
        <SummaryCard
          title="This Month's Expenses"
          amount={summary.monthlyExpenses}
          variant="expense"
          note="Current calendar month"
        />
      </div>

      <div className="chart-grid">
        <div className="card">
          <h2>Income vs Expenses</h2>
          <IncomeExpenseChart data={analytics.monthly} />
        </div>
        <div className="card">
          <h2>Expenses by Category</h2>
          <ExpenseChart data={analytics.categories} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Recent Transactions</h2>
          <Link to="/transactions">View all</Link>
        </div>
        <RecentTransactions transactions={recent} />
      </div>
    </div>
  );
}

export default DashboardPage;