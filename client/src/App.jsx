import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AddTransactionPage from "./pages/AddTransactionPage";
import NotFoundPage from "./pages/NotFoundPage";
import EditTransactionPage from "./pages/EditTransactionPage";

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/transactions/:id/edit" element={<EditTransactionPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/add" element={<AddTransactionPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;