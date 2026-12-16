// 85000 -> "₹85,000.00" (Indian digit grouping: 1,08,000.00 for 108000)
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
};

// "2026-12-05" or "2026-12-05T00:00:00.000Z" -> "05 Dec 2026"
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

// Today's date as "YYYY-MM-DD" in the user's local time (for date inputs)
export const getTodayString = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

// "2026-12" -> "Dec 2026"
export const formatMonth = (monthKey) => {
  const [year, month] = monthKey.split("-");
  return new Date(Date.UTC(Number(year), Number(month) - 1, 1)).toLocaleDateString(
    "en-IN",
    { month: "short", year: "numeric", timeZone: "UTC" }
  );
};

// 108000 -> "1.1L" style short numbers for chart axes
export const formatCompact = (value) => {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
};