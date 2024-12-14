import { useState, useEffect } from "react";
import { GroceryList } from "./components/GroceryList";
import { LocationInput } from "./components/LocationInput";
import { StoreResults } from "./components/StoreResults";
import ProductCard from "./components/ProductCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";

import { Separator } from "./components/ui/separator";
import { Button } from "./components/ui/button";
import { Search } from "lucide-react";
import { Product } from "./components/Product";
import { FilterSettings, defaultSettings } from "./types/FilterSettings";
import { FilterSettingsPanel } from "./components/FilterSettings";

export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
}

export interface StoreResult {
  id: string;
  name: string;
  distance: string;
  totalPrice: number;
  address: string;
}

interface StoredGroceryItem extends GroceryItem {
  price: string;
  totalCost: number;
  store: string;
}

interface Coordinates {
  latitude: number;
  longitude: number;
}

const STORAGE_KEY = 'grocerybot-items';

function App() {
  const [items, setItems] = useState<StoredGroceryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const [location, setLocation] = useState<string | Coordinates>("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<StoreResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterSettings>(defaultSettings);

  const handleSubmit = async () => {
    if (items.length === 0 || !location) return;

    setIsLoading(true);
    setError(null);
    try {
      // First, get nearest stores
      const storeResponse = await fetch(
        `http://localhost:3233/stores/nearest?latitude=${(location as Coordinates).latitude}&longitude=${(location as Coordinates).longitude}`
      );

      if (!storeResponse.ok) {
        const errorData = await storeResponse.json();
        throw new Error(errorData.message || 'Failed to fetch nearby stores');
      }
      const stores = await storeResponse.json();

      // Then get prices for items
      const pricePromises = items.map(async (item) => {
        const response = await fetch(
          `http://localhost:3233/price?item=${encodeURIComponent(item.name)}`
        );
        if (!response.ok) {
          throw new Error(`Failed to get price for ${item.name}`);
        }
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        }
        return {
          itemId: item.id,
          price: data.price * item.quantity,
        };
      });

      const prices = await Promise.all(pricePromises);
      const totalPrice = prices.reduce((sum, item) => sum + item.price, 0);

      // Transform store results
      const storeResults = stores.map((store: any) => ({
        id: store.name.replace(/\s+/g, '-').toLowerCase(),
        name: store.name,
        distance: `${store.distance.toFixed(1)} miles`,
        totalPrice: totalPrice,
        address: `${store.address}, ${store.city}, ${store.state} ${store.zipCode}`
      }));

      setResults(storeResults);
    } catch (error) {
      console.error("Error fetching results:", error);
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto p-4 min-h-screen">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">GroceryBot</CardTitle>
          <CardDescription>
            Find the best prices for your grocery list
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <GroceryList items={items} setItems={setItems} />
          <Separator />
          <FilterSettingsPanel filters={filters} setFilters={setFilters} />
          <Separator />
          <LocationInput location={location} setLocation={setLocation} />
          <Separator />
          <div className="flex flex-col items-center gap-4">
            <Button onClick={handleSubmit} size="lg">
              <Search className="h-4 w-4 mr-2" />
              {isLoading ? "Calculating..." : "Find Best Prices"}
            </Button>
            {error && (
              <div className="text-red-500 text-sm text-center">{error}</div>
            )}
          </div>
          {results.length > 0 && (
            <>
              <Separator />
              <StoreResults results={results} />
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
