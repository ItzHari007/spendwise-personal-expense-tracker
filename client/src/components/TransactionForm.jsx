import { useState } from "react";
import { CATEGORIES, TRANSACTION_TYPES } from "../utils/constants";
import { getTodayString } from "../utils/formatters";

const getEmptyForm = () => ({
  title: "",
  amount: "",
  type: "expense",
  category: "",
  date: getTodayString(),
  description: "",
});

// Returns an object of error messages. Empty object = form is valid.
const validate = (values) => {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = "Title is required";
  } else if (values.title.trim().length > 100) {
    errors.title = "Title cannot be longer than 100 characters";
  }

  const amount = Number(values.amount);
  if (values.amount === "" || Number.isNaN(amount)) {
    errors.amount = "Enter a valid amount";
  } else if (amount <= 0) {
    errors.amount = "Amount must be greater than zero";
  }

  if (!TRANSACTION_TYPES.includes(values.type)) {
    errors.type = "Type must be income or expense";
  }

  if (!CATEGORIES.includes(values.category)) {
    errors.category = "Please select a category";
  }

  if (!values.date || Number.isNaN(new Date(values.date).getTime())) {
    errors.date = "Please choose a valid date";
  }

  if (values.description.trim().length > 300) {
    errors.description = "Description cannot be longer than 300 characters";
  }

  return errors;
};

function TransactionForm({
  initialValues,
  onSubmit,
  submitLabel = "Save Transaction",
  isSubmitting = false,
}) {
  const [values, setValues] = useState(initialValues || getEmptyForm());
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    // Clear the error for this field as soon as the user edits it
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: "" }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const foundErrors = validate(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    onSubmit({
      title: values.title.trim(),
      amount: Number(values.amount),
      type: values.type,
      category: values.category,
      date: values.date,
      description: values.description.trim(),
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          placeholder="e.g. Groceries"
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            value={values.amount}
            onChange={handleChange}
            placeholder="0.00"
          />
          {errors.amount && <p className="field-error">{errors.amount}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="type">Type</label>
          <select id="type" name="type" value={values.type} onChange={handleChange}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          {errors.type && <p className="field-error">{errors.type}</p>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p className="field-error">{errors.category}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={values.date}
            onChange={handleChange}
          />
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description (optional)</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={values.description}
          onChange={handleChange}
          placeholder="Any extra notes"
        />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default TransactionForm;