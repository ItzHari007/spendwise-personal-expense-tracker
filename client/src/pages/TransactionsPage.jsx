import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import TransactionList from "../components/TransactionList";
import ConfirmationDialog from "../components/ConfirmationDialog";
import Notification from "../components/Notification";
import LoadingState from "../components/LoadingState";
import ErrorMessage from "../components/ErrorMessage";
import SearchBar from "../components/SearchBar";
import FilterSection from "../components/FilterSection";
import useDebounce from "../hooks/useDebounce";
import { getTransactions, deleteTransaction } from "../services/transactionService";
import { getErrorMessage } from "../utils/getErrorMessage";

function TransactionsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters now live in the URL, e.g. /transactions?type=expense&category=Food
  const filters = {
    search: searchParams.get("search") || "",
    type: searchParams.get("type") || "",
    category: searchParams.get("category") || "",
    startDate: searchParams.get("startDate") || "",
    endDate: searchParams.get("endDate") || "",
  };

  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [notification, setNotification] = useState(
    location.state?.message
      ? { type: "success", message: location.state.message }
      : null
  );
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Wait until the user pauses typing before searching
  const debouncedSearch = useDebounce(filters.search, 400);

  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

  // Load whenever a filter changes (or the user presses "Try again")
  useEffect(() => {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      setLoadError("Start date cannot be after end date");
      setIsLoading(false);
      return;
    }

    let ignore = false;

    const loadTransactions = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const data = await getTransactions({
          search: debouncedSearch,
          type: filters.type,
          category: filters.category,
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
        if (!ignore) setTransactions(data);
      } catch (error) {
        if (!ignore) setLoadError(getErrorMessage(error));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadTransactions();

    // Cleanup: if filters change again, ignore this older request's result
    return () => {
      ignore = true;
    };
  }, [
    debouncedSearch,
    filters.type,
    filters.category,
    filters.startDate,
    filters.endDate,
    reloadKey,
  ]);

  // Clear the passed message so it doesn't reappear on refresh.
  // location.search is kept so the filters in the URL are not lost.
  useEffect(() => {
    if (location.state?.message) {
      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate]);

  const handleFilterChange = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }
    // replace: true stops every keystroke from adding a history entry
    setSearchParams(next, { replace: true });
  };

  const handleEdit = (transaction) => {
    navigate(`/transactions/${transaction._id}/edit`, {
      state: { returnSearch: location.search },
    });
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteTransaction(pendingDelete._id);
      setTransactions((previous) =>
        previous.filter((item) => item._id !== pendingDelete._id)
      );
      setNotification({ type: "success", message: "Transaction deleted" });
    } catch (error) {
      setNotification({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <div className="card">
      <h2>Transactions</h2>

      <Notification
        type={notification?.type}
        message={notification?.message}
        onClose={() => setNotification(null)}
      />

      <SearchBar
        value={filters.search}
        onChange={(value) => handleFilterChange("search", value)}
      />

      <FilterSection
        filters={filters}
        onChange={handleFilterChange}
        onClear={() => setSearchParams({}, { replace: true })}
        hasActiveFilters={hasActiveFilters}
      />

      {isLoading && <LoadingState message="Loading transactions..." />}

      {!isLoading && loadError && (
        <ErrorMessage
          message={loadError}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )}

      {!isLoading && !loadError && (
        <>
          <p className="result-count">
            {transactions.length} transaction{transactions.length === 1 ? "" : "s"}
            {hasActiveFilters ? " found" : ""}
          </p>
          <TransactionList
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={setPendingDelete}
            emptyTitle={
              hasActiveFilters ? "No transactions match your filters." : undefined
            }
            emptyText={
              hasActiveFilters ? "Try changing or clearing the filters." : undefined
            }
          />
        </>
      )}

      <ConfirmationDialog
        isOpen={pendingDelete !== null}
        title="Delete transaction?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed. This cannot be undone.`
            : ""
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default TransactionsPage;