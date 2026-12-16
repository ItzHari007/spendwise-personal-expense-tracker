import { CATEGORIES } from "../utils/constants";

function FilterSection({ filters, onChange, onClear, hasActiveFilters }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange(name, value);
  };

  return (
    <div className="filter-section">
      <div className="filter-group">
        <label htmlFor="filter-type">Type</label>
        <select id="filter-type" name="type" value={filters.type} onChange={handleChange}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          name="category"
          value={filters.category}
          onChange={handleChange}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-start">From</label>
        <input
          id="filter-start"
          name="startDate"
          type="date"
          value={filters.startDate}
          onChange={handleChange}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-end">To</label>
        <input
          id="filter-end"
          name="endDate"
          type="date"
          value={filters.endDate}
          onChange={handleChange}
        />
      </div>

      <button
        className="btn"
        onClick={onClear}
        disabled={!hasActiveFilters}
      >
        Clear filters
      </button>
    </div>
  );
}

export default FilterSection;