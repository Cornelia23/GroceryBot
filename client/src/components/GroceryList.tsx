import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Plus, X, AlertCircle } from "lucide-react";
import { useState } from "react";
import type { GroceryItem } from "../App";
import { ProductCard } from "./ProductCard";
import { Product } from "./Product.ts";

interface StoredGroceryItem extends GroceryItem {
  price: string;
  totalCost: number;
  store: string;
}

interface GroceryListProps {
  items: StoredGroceryItem[];
  setItems: (items: StoredGroceryItem[]) => void;
}

export function GroceryList({ items, setItems }: GroceryListProps) {
  const [newItem, setNewItem] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [matchedProducts, setMatchedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const addItem = async () => {
    try {
      const response = await fetch(
        //RapidAPI endpoint
        //`http://localhost:3233/grocery?item=${encodeURIComponent(newItem)}`

        //SerpAPI endpoint
        `http://localhost:3233/serpapi?item=${encodeURIComponent(newItem)}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      console.log("API Response:", JSON.stringify(data, null, 2));

      // Log shopping_results specifically
      if (data.shopping_results) {
        console.log(
          "Shopping Results:",
          JSON.stringify(data.shopping_results, null, 2)
        );
      } else {
        console.error("No shopping_results field in API response:", data);
      }

      //Uncomment below to use RapidAPI format

      //if (data.products && data.products.length > 0) {
      // Convert API response to Product format
      // const products = data.products.map((product: any) => ({
      //   name: product.name,
      //   price: product.price,
      //   customerReview: product.customerReview,
      //   customerReviewCount: product.customerReviewCount,
      //   image: product.image,
      //   boughtInfo: product.boughtInfo,
      //   store: product.shippingMessage?.includes('Prime') ? 'Amazon' : 'Walmart',
      //   rating: parseFloat(product.customerReview?.split(" ")[0]) || 0,

      //Uncomment below to use SerpAPI format

      if (data.shopping_results && data.shopping_results.length > 0) {
        const products = data.shopping_results.map((product: any) => ({
          name: product.title,
          price: product.extracted_price
            ? `$${product.extracted_price.toFixed(2)}`
            : "Unknown",
          customerReview: `${product.rating || "N/A"} stars`,
          customerReviewCount: product.reviews || 0,
          image: product.thumbnail,
          boughtInfo: "N/A", // SerpAPI doesn't provide specific purchase info
          store: product.source || "Unknown",
          rating: product.rating || 0,
        }));

        setMatchedProducts(products);
        setSelectedProduct(products[0]);
        setErrorMessage("");
      } else {
        setErrorMessage(`No products found for "${newItem}"`);
        setMatchedProducts([]);
        setSelectedProduct(null);
      }
    } catch (error) {
      setErrorMessage(
        "Error fetching products. Please try again. (The backend server is probably not running.)"
      );
      setMatchedProducts([]);
      setSelectedProduct(null);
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

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="grocery-list">Grocery List</Label>
        <div className="flex gap-2 mt-1.5">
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
          <Button onClick={addItem} size="icon">
            <Plus className="h-4 w-4" />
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
        />
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-muted p-2 rounded-md"
          >
            <span className="flex-1">
              {item.name} ({item.quantity}) - {item.store} - {item.price}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeItem(item.id)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Remove {item.name}</span>
            </Button>
          </div>
        ))}
        {/* Reset Entire Cart Button */}
        {items.length > 0 && (
          <Button
            variant="destructive"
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
