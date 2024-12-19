import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Plus, X, AlertCircle, Minus } from "lucide-react";
import { useState } from "react";
import type { GroceryItem } from "../App";
import { ProductCard } from "./ProductCard";
import { Product } from "./Product.ts";
import { FilterSettingsType } from "../App";
import { Loader2 } from "lucide-react"; // Import Loader2 for a spinning icon

// Add a new loading state

interface StoredGroceryItem extends GroceryItem {
  price: string;
  totalCost: number;
  store: string;
}

interface GroceryListProps {
  items: StoredGroceryItem[];
  setItems: (items: StoredGroceryItem[]) => void;
  filters: FilterSettingsType;
}

type PriceRange = number | undefined;

export function GroceryList({ items, setItems, filters }: GroceryListProps) {
  const [newItem, setNewItem] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [matchedProducts, setMatchedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const sortProducts = (products: Product[]) => {
    switch (filters.sortBy) {
      case "price":
        return products.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^0-9.]/g, ""));
          const priceB = parseFloat(b.price.replace(/[^0-9.]/g, ""));
          return priceA - priceB;
        });

      case "rating":
        return products.sort((a, b) => {
          // Sort by rating (highest first), then by number of reviews as tiebreaker
          if (b.rating === a.rating) {
            return (b.customerReviewCount || 0) - (a.customerReviewCount || 0);
          }
          return b.rating - a.rating;
        });

      case "priceByRating":
        return products.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^0-9.]/g, ""));
          const priceB = parseFloat(b.price.replace(/[^0-9.]/g, ""));
          // Calculate a score where lower price and higher rating is better
          const scoreA = priceA / (a.rating || 1);
          const scoreB = priceB / (b.rating || 1);
          return scoreA - scoreB;
        });

      default:
        return products;
    }
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  enum Store {
    Amazon = "Amazon",
    Walmart = "Walmart",
  }

  function getStore(product: Product) {
    if (product.amazonLink) {
      console.log("\nAmazon product found\n");
      return Store.Amazon;
    } else if (product.link) {
      return Store.Walmart;
    }
  }
  const addItem = async () => {
    setLoading(true); // Start loading spinner
    try {
      const response = await fetch(
        `http://localhost:3233/grocery?item=${encodeURIComponent(newItem)}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      console.log("data:");
      console.log(data);

      // Flatten the data structure
      let products: Product[] = [];
      for (const [store, storeData] of Object.entries(data)) {
        if (storeData.products && Array.isArray(storeData.products)) {
          // amazon
          const storeProducts = storeData.products.map((product: any) => ({
            name: product.name,
            price: product.price,
            customerReview: product.customerReview,
            customerReviewCount: product.customerReviewCount,
            image: product.image,
            boughtInfo: product.boughtInfo,
            store: "Amazon",
            rating: parseFloat(product.customerReview?.split(" ")[0]) || 0,
          }));
          products = products.concat(storeProducts);
        } else {
          // walmart
          console.log("walmart cart:");
          console.log(storeData);
          const storeProducts = storeData.map((product: any) => ({
            name: product.title,
            price: product.price.currentPrice,
            customerReview: product.ratings,
            customerReviewCount: product.reviewsCount,
            image: product.image,
            boughtInfo: "no data",
            store: "Walmart",
            rating: parseFloat(product.ratings),
          }));
          products = products.concat(storeProducts);
        }
      }

      // Apply price and rating filters
      products = products.filter((product: Product) => {
        const price = parseFloat(product.price.replace(/[^0-9.]/g, ""));
        const meetsMinPrice = minPrice === null || price >= minPrice;
        const meetsMaxPrice = maxPrice === null || price <= maxPrice;

        const meetsMinRating = product.rating >= filters.minRating;
        const meetsMaxRating = product.rating <= filters.maxRating;

        const rightStore = filters.stores.includes(product.store);

        return (
          meetsMinPrice &&
          meetsMaxPrice &&
          meetsMinRating &&
          meetsMaxRating &&
          rightStore
        );
      });

      // Apply sorting
      products = sortProducts(products);

      if (products.length > 0) {
        setMatchedProducts(products);
        setSelectedProduct(products[0]);
        setErrorMessage("");
      } else {
        setErrorMessage("No products found within the specified criteria");
        setMatchedProducts([]);
        setSelectedProduct(null);
      }
    } catch (error) {
      setErrorMessage("Error fetching products. Please try again.");
      setMatchedProducts([]);
      setSelectedProduct(null);
    } finally {
      setLoading(false); // End loading spinner
    }
  };

  const addItemToList = (product: Product) => {
    if (product) {
      const price = product.price;
      // Extract numeric price value (removing currency symbol)
      const numericPrice = parseFloat(price.replace(/[^0-9.]/g, ""));
      const totalCost = numericPrice * newQuantity;

      setItems([
        ...items,
        {
          id: Math.random().toString(36).substring(7),
          name: product.name,
          quantity: newQuantity,
          price: product.price,
          totalCost: Number(totalCost.toFixed(2)), // Ensure we don't get floating point errors
          store: product.store || "Unknown Store",
        },
      ]);
      setNewItem("");
      setNewQuantity(1);
      setSelectedProduct(null);
      setMatchedProducts([]);
      setErrorMessage("");
    }
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addItem();
    }
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numberValue = value === "" ? null : parseFloat(value);
    setMinPrice(numberValue);
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numberValue = value === "" ? null : parseFloat(value);
    setMaxPrice(numberValue);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="grocery-list">Grocery List</Label>
        <div className="flex gap-2 mt-1.5">
          <Input
            type="number"
            placeholder="Min $"
            value={minPrice === null ? "" : minPrice}
            onChange={handleMinPriceChange}
            className="w-24"
            step="0.01"
            min="0"
          />
          <Input
            type="number"
            placeholder="Max $"
            value={maxPrice === null ? "" : maxPrice}
            onChange={handleMaxPriceChange}
            className="w-24"
            step="0.01"
            min="0"
          />
          <Input
            id="grocery-list"
            placeholder="Add item..."
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Input
            type="number"
            min="1"
            value={newQuantity}
            onChange={(e) => setNewQuantity(parseInt(e.target.value) || 1)}
            onKeyPress={handleKeyPress}
            className="w-20"
            aria-label="Quantity"
          />
          <Button onClick={addItem} size="icon" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" /> // Spinning loader icon
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span className="sr-only">Add item</span>
          </Button>
        </div>
        {/* Error Message */}
        {errorMessage && (
          <div className="mt-2 flex items-center gap-2 p-3 bg-red-100 text-red-700 rounded-md">
            <AlertCircle className="w-5 h-5" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {matchedProducts.length > 0 && (
        <ProductCard
          matchedProducts={matchedProducts}
          addItemToList={(product: Product) => addItemToList(product)}
          selectedProduct={selectedProduct}
          setSelectedProduct={(product: Product) => setSelectedProduct(product)}
          minPrice={minPrice}
          maxPrice={maxPrice}
        />
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-muted p-2 rounded-md"
          >
            <div className="flex items-center gap-4 w-full">
              <div className="flex flex-col items-start gap-1 w-full">
                <span className="font-medium">{item.name}</span>
                <span className="text-sm text-gray-500">{item.store}</span>
                <span className="font-medium">
                  {"$"}
                  {(Number(item.price.substring(1)) * item.quantity).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Minus Button */}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </Button>

                {/* Quantity Display */}
                <span className="w-6 text-center">{item.quantity}</span>

                {/* Plus Button */}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Remove Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove {item.name}</span>
              </Button>
            </div>
          </div>
        ))}
        {/* Reset Entire Cart Button */}
        {items.length > 0 && (
          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => setItems([])} // Clear the items array
          >
            Reset Cart
          </Button>
        )}
      </div>
    </div>
  );
}
