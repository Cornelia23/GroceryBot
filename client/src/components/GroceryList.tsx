import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Plus, X, AlertCircle } from "lucide-react";
import { useState } from "react";
import type { GroceryItem } from "../App";
import mockProducts from "/Users/chriszou/Desktop/cs320/term-project-anish-chris-cornelia-ethan/client/public/mockProduct.json";
import { ProductCard } from "./ProductCard"; // Import the ProductCard component
import { Product } from "./Product.ts";

interface GroceryListProps {
  items: GroceryItem[];
  setItems: (items: GroceryItem[]) => void;
}

export function GroceryList({ items, setItems }: GroceryListProps) {
  const [newItem, setNewItem] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [errorMessage, setErrorMessage] = useState(""); // State for error message
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null); // State to hold the matched product

  const addItem = () => {
    const foundProduct = mockProducts.find((product) =>
      product.name.toLowerCase().includes(newItem.toLowerCase())
    );

    if (foundProduct) {
      // Set the matched product to display in the ProductCard
      setMatchedProduct(foundProduct);
    } else {
      setErrorMessage(`Item "${newItem}" not found in the product list.`); // Set the error message
    }
  };
  const addItemToList = () => {
    if (matchedProduct) {
      // Only proceed if matchedProduct is not null
      setItems([
        ...items,
        {
          id: Math.random().toString(36).substring(7),
          name: matchedProduct.name, // Use the full product name from the JSON
          quantity: newQuantity,
        },
      ]);
      setNewItem(""); // Reset input field
      setNewQuantity(1); // Reset quantity
      setMatchedProduct(null); // Clear matched product after adding
      setErrorMessage(""); // Clear error message
    } else {
      setErrorMessage("Please select a valid product first.");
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

      {/* Display ProductCard if a matched product is found */}
      {matchedProduct && (
        <ProductCard
          matchedProduct={matchedProduct}
          addItemToList={addItemToList}
        />
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-muted p-2 rounded-md"
          >
            <span className="flex-1">
              {item.name} ({item.quantity})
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
      </div>
    </div>
  );
}
