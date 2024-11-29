import { useState } from "react"
import { GroceryList } from "./components/GroceryList"
import { LocationInput } from "./components/LocationInput"
import { StoreResults } from "./components/StoreResults"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card"
import { Separator } from "./components/ui/separator"
import { Button } from "./components/ui/button"
import { Search } from 'lucide-react'

export interface GroceryItem {
  id: string
  name: string
  quantity: number
}

export interface StoreResult {
  id: string
  name: string
  distance: string
  totalPrice: number
  address: string
}

function App() {
  const [items, setItems] = useState<GroceryItem[]>([])
  const [location, setLocation] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<StoreResult[]>([])

  const handleSubmit = async () => {
    if (items.length === 0 || !location) return

    setIsLoading(true)
    try {
      // This would be your API call
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      setResults([
        {
          id: "1",
          name: "Grocery Store A",
          distance: "0.5 miles",
          totalPrice: 45.67,
          address: "123 Main St",
        },
        {
          id: "2",
          name: "Grocery Store B",
          distance: "1.2 miles",
          totalPrice: 52.99,
          address: "456 Oak Ave",
        },
      ])
    } catch (error) {
      console.error("Error fetching results:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="container mx-auto p-4 min-h-screen">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">GroceryBot</CardTitle>
          <CardDescription>Find the best prices for your grocery list</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <GroceryList items={items} setItems={setItems} />
          <Separator />
          <LocationInput location={location} setLocation={setLocation} />
          <Separator />
          <div className="flex justify-center">
            <Button
              onClick={handleSubmit}
              size="lg"
            >
              <Search className="h-4 w-4 mr-2" />
              {isLoading ? "Calculating..." : "Find Best Prices"}
            </Button>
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
  )
}

export default App