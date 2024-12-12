import {
  FilterSettings as FilterSettingsType,
  defaultSettings,
} from "../types/FilterSettings";

interface FilterSettingsProps {
  filters: FilterSettingsType;
  setFilters: (filters: FilterSettingsType) => void;
}

export function FilterSettingsPanel({
  filters,
  setFilters,
}: FilterSettingsProps) {
  const handleStoreToggle = (store: "Amazon" | "Walmart") => {
    const newStores = filters.stores.includes(store)
      ? filters.stores.filter((s) => s !== store)
      : [...filters.stores, store];
    setFilters({ ...filters, stores: newStores });
  };

  const useDefaultSettings = () => {
    setFilters(defaultSettings);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="minPrice">Min Price ($)</label>
          <input
            id="minPrice"
            type="number"
            value={filters.minPrice || ""}
            onChange={(e) =>
              setFilters({
                ...filters,
                minPrice: e.target.value ? Number(e.target.value) : null,
              })
            }
            placeholder="Min price..."
            className="w-full p-2 border rounded"
          />
        </div>
        <div>
          <label htmlFor="maxPrice">Max Price ($)</label>
          <input
            id="maxPrice"
            type="number"
            value={filters.maxPrice || ""}
            onChange={(e) =>
              setFilters({
                ...filters,
                maxPrice: e.target.value ? Number(e.target.value) : null,
              })
            }
            placeholder="Max price..."
            className="w-full p-2 border rounded"
          />
        </div>
      </div>

      <div>
        <label>Stores</label>
        <div className="flex gap-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="amazon"
              checked={filters.stores.includes("Amazon")}
              onChange={() => handleStoreToggle("Amazon")}
              className="w-4 h-4"
            />
            <label htmlFor="amazon">Amazon</label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="walmart"
              checked={filters.stores.includes("Walmart")}
              onChange={() => handleStoreToggle("Walmart")}
              className="w-4 h-4"
            />
            <label htmlFor="walmart">Walmart</label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="minRating">Min Rating</label>
          <select
            id="minRating"
            value={filters.minRating}
            onChange={(e) =>
              setFilters({ ...filters, minRating: Number(e.target.value) })
            }
            className="w-full p-2 border rounded"
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating} Stars
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="maxRating">Max Rating</label>
          <select
            id="maxRating"
            value={filters.maxRating}
            onChange={(e) =>
              setFilters({ ...filters, maxRating: Number(e.target.value) })
            }
            className="w-full p-2 border rounded"
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating} Stars
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="sortBy">Sort By</label>
        <select
          id="sortBy"
          value={filters.sortBy}
          onChange={(e) =>
            setFilters({
              ...filters,
              sortBy: e.target.value as "price" | "rating" | "priceByRating",
            })
          }
          className="w-full p-2 border rounded"
        >
          <option value="price">Price</option>
          <option value="rating">Rating</option>
          <option value="priceByRating">Price by Rating</option>
        </select>
      </div>

      <button
        onClick={useDefaultSettings}
        className="w-full p-2 border rounded hover:bg-gray-100"
      >
        Use Default Settings
      </button>
    </div>
  );
}
