import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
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
          <Label htmlFor="minPrice">Min Price ($)</Label>
          <Input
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
          />
        </div>
        <div>
          <Label htmlFor="maxPrice">Max Price ($)</Label>
          <Input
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
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Stores</Label>
        <div className="flex gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="amazon"
              checked={filters.stores.includes("Amazon")}
              onCheckedChange={() => handleStoreToggle("Amazon")}
            />
            <Label htmlFor="amazon">Amazon</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="walmart"
              checked={filters.stores.includes("Walmart")}
              onCheckedChange={() => handleStoreToggle("Walmart")}
            />
            <Label htmlFor="walmart">Walmart</Label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="minRating">Min Rating</Label>
          <Select
            value={filters.minRating.toString()}
            onValueChange={(value) =>
              setFilters({ ...filters, minRating: Number(value) })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Min rating" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((rating) => (
                <SelectItem key={rating} value={rating.toString()}>
                  {rating} Stars
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="maxRating">Max Rating</Label>
          <Select
            value={filters.maxRating.toString()}
            onValueChange={(value) =>
              setFilters({ ...filters, maxRating: Number(value) })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Max rating" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((rating) => (
                <SelectItem key={rating} value={rating.toString()}>
                  {rating} Stars
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="sortBy">Sort By</Label>
        <Select
          value={filters.sortBy}
          onValueChange={(value: "price" | "rating" | "priceByRating") =>
            setFilters({ ...filters, sortBy: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Sort by..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price">Price</SelectItem>
            <SelectItem value="rating">Rating</SelectItem>
            <SelectItem value="priceByRating">Price by Rating</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" className="w-full" onClick={useDefaultSettings}>
        Use Default Settings
      </Button>
    </div>
  );
}
