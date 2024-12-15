import { Store } from 'lucide-react'
import type { StoreResult } from '../App'

interface StoreResultsProps {
  results: StoreResult[]
}

export function StoreResults({ results }: StoreResultsProps) {
  console.log('StoreResults received:', results);
  
  // Separate stores by type
  const walmartStores = results.filter(store => 
    store.name.toLowerCase().replace(/\s+/g, "").includes("walmart")
  );
  console.log('Filtered Walmart stores:', walmartStores);
  
  const wholeFoodsStores = results.filter(store => 
    store.name.toLowerCase().replace(/\s+/g, "").includes("wholefoods")
  );
  console.log('Filtered Whole Foods stores:', wholeFoodsStores);

  const renderStoreGroup = (stores: StoreResult[], title: string) => (
    <div className="space-y-4">
      <h3 className="text-md font-medium">{title}</h3>
      <div className="space-y-4">
        {stores.length > 0 ? (
          stores.map((store) => (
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
          ))
        ) : (
          <div className="text-sm text-muted-foreground">No {title} found within 10 miles</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Best Stores Near You</h2>
      {renderStoreGroup(walmartStores, "Walmart Stores")}
      {renderStoreGroup(wholeFoodsStores, "Whole Foods Stores")}
    </div>
  );
}