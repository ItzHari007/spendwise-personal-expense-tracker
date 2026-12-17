import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatCurrency, formatCompact, formatMonth } from "../utils/formatters";

function IncomeExpenseChart({ data }) {
  if (data.length === 0) {
    return (
      <div className="empty-state">
        <p>No monthly data yet.</p>
        <p>Add transactions to see this chart.</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    label: formatMonth(item.month),
  }));

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" />
          <YAxis tickFormatter={(value) => `₹${formatCompact(value)}`} width={70} />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
          <Bar dataKey="income" name="Income" fill="#2f6b4f" radius={[3, 3, 0, 0]} />
          <Bar dataKey="expense" name="Expense" fill="#9b2c2c" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default IncomeExpenseChart;