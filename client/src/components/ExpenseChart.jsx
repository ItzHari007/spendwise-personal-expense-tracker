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

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="category"
            innerRadius="50%"
            outerRadius="80%"
            paddingAngle={2}
          >
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ExpenseChart;