import { NavLink } from "react-router-dom";

const menuItems = [
  { path: "/", label: "Dashboard", end: true },
  { path: "/transactions", label: "Transactions" },
  { path: "/analytics", label: "Analytics" },
  { path: "/add", label: "Add Transaction" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">SpendWise</div>
      <div className="sidebar-tagline">Personal Finance</div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;