import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { formatCurrency } from "../utils/formatters";

const COLORS = [
  "#14213d", "#b08d57", "#2f6b4f", "#9b2c2c", "#4a6fa5",
  "#8a6d3b", "#5e548e", "#3d7a78", "#a0522d",
];

function ExpenseChart({ data }) {
  if (data.length === 0) {
    return (
      <div className="empty-state">
        <p>No expenses yet.</p>
        <p>Add an expense to see the category breakdown.</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="chart-box chart-donut">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="category"
            innerRadius="62%"
            outerRadius="85%"
            paddingAngle={3}
            stroke="#fffdf8"
            strokeWidth={2}
          >
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center">
        <span className="donut-label">Total spent</span>
        <span className="donut-value">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}

export default ExpenseChart;