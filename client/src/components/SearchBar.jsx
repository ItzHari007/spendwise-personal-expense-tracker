function SearchBar({ value, onChange, placeholder = "Search by title or description" }) {
  return (
    <div className="search-bar">
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search transactions"
      />
    </div>
  );
}

export default SearchBar;