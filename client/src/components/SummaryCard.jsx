import { formatCurrency } from "../utils/formatters";

function SummaryCard({ title, amount, variant = "neutral", note }) {
  return (
    <div className={`summary-card summary-${variant}`}>
      <p className="summary-title">{title}</p>
      <p className="summary-amount">{formatCurrency(amount)}</p>
      {note && <p className="summary-note">{note}</p>}
    </div>
  );
}

export default SummaryCard;