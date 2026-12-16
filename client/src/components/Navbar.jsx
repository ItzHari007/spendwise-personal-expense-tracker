import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/transactions": "Transactions",
  "/analytics": "Analytics",
  "/add": "Add Transaction",
};

function Navbar() {
  const location = useLocation();
  const title = location.pathname.endsWith("/edit")
  ? "Edit Transaction"
  : pageTitles[location.pathname] || "SpendWise";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="navbar">
      <div>
        <span className="navbar-app">SpendWise</span>
        <h1 className="navbar-title">{title}</h1>
      </div>
      <div className="navbar-date">{today}</div>
    </header>
  );
}

export default Navbar;