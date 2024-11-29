import { Store } from 'lucide-react'
import type { StoreResult } from '../App'

interface StoreResultsProps {
  results: StoreResult[]
}

export function StoreResults({ results }: StoreResultsProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Best Stores Near You</h2>
      <div className="space-y-4">
        {results.map((store) => (
          <div
            key={store.id}
            className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Store className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium">{store.name}</div>
              <div className="text-sm text-muted-foreground">
                {store.distance} • {store.address}
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium">${store.totalPrice.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground">Total Price</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}