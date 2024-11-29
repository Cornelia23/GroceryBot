import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Plus, X } from 'lucide-react'
import { useState } from "react"
import type { GroceryItem } from "../App"

interface GroceryListProps {
  items: GroceryItem[]
  setItems: (items: GroceryItem[]) => void
}

export function GroceryList({ items, setItems }: GroceryListProps) {
  const [newItem, setNewItem] = useState("")
  const [newQuantity, setNewQuantity] = useState(1)

  const addItem = () => {
    if (newItem.trim()) {
      setItems([
        ...items,
        {
          id: Math.random().toString(36).substring(7),
          name: newItem.trim(),
          quantity: newQuantity,
        },
      ])
      setNewItem("")
      setNewQuantity(1)
    }
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addItem()
    }
  }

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
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-2 bg-muted p-2 rounded-md">
            <span className="flex-1">
              {item.name} ({item.quantity})
            </span>
            <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Remove {item.name}</span>
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}