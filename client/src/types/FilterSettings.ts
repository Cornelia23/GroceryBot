export interface FilterSettings {
  minPrice: number | null;
  maxPrice: number | null;
  stores: ("Amazon" | "Walmart")[];
  minRating: number;
  maxRating: number;
  sortBy: "price" | "rating" | "priceByRating";
}

export const defaultSettings: FilterSettings = {
  minPrice: null,
  maxPrice: null,
  stores: ["Amazon", "Walmart"],
  minRating: 3,
  maxRating: 5,
  sortBy: "priceByRating",
};
