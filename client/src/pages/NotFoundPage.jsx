import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="card">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Go to Dashboard</Link>
    </div>
  );
}

export default NotFoundPage;