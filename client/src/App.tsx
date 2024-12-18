import { useState, useEffect } from "react";
import { GroceryList } from "./components/GroceryList";
import { LocationInput } from "./components/LocationInput";
import { StoreResults } from "./components/StoreResults";
import { initializeApp } from "firebase/app";
import ProductCard from "./components/ProductCard";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  SignIn,
} from "@clerk/clerk-react";
import { useUser } from "@clerk/clerk-react";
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

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";


// Firebase configuration (using environment variables)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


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

const USER_CART_COLLECTION = "userCarts";

function App() {
  const [items, setItems] = useState<StoredGroceryItem[]>([]);
  const [location, setLocation] = useState<string | Coordinates>("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<StoreResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterSettings>(defaultSettings);

  const { user } = useUser();
  const userId = user?.id;

  // Fetch grocery items from Firestore on component mount
  useEffect(() => {
    const fetchCartItems = async () => {
      if (!userId) {
        console.warn("No user ID available");
        return;
      }

      console.log("Attempting to fetch cart for user ID:", userId);

      const cartRef = doc(db, USER_CART_COLLECTION, userId);
      const cartDoc = await getDoc(cartRef);

      if (cartDoc.exists()) {
        setItems(cartDoc.data().items || []);
      } else {
        await setDoc(cartRef, { items: [] }); // Initialize an empty cart if none exists
      }
    };

    fetchCartItems().catch((err) => {
      console.error("Error fetching cart from Firestore:", err);
    });
  }, [userId]);

    // Save items to Firestore whenever `items` changes
    useEffect(() => {
      const saveCartItems = async () => {
        if (!userId) return;
        const cartRef = doc(db, USER_CART_COLLECTION, userId);
        try {
          await setDoc(cartRef, { items }, { merge: true });
        } catch (err) {
          console.error("Error saving cart to Firestore:", err);
        }
      };
  
      saveCartItems();
    }, [items, userId]);
  

  const handleSubmit = async () => {
    console.log("handleSubmit called");
    console.log("Current items:", items);
    console.log("Current location:", location);

    if (items.length === 0 || !location) {
      console.log("Returning early - no items or no location");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      // First, get nearest stores
      const storeResponse = await fetch(
        `http://localhost:3233/stores/nearest?latitude=${
          (location as Coordinates).latitude
        }&longitude=${(location as Coordinates).longitude}`
      );

      if (!storeResponse.ok) {
        const errorData = await storeResponse.json();
        throw new Error(errorData.message || "Failed to fetch nearby stores");
      }
      const stores = await storeResponse.json();
      console.log("Received stores:", stores);

      if (!Array.isArray(stores) || stores.length === 0) {
        throw new Error("No stores found nearby");
      }

      // Then get prices for items
      const pricePromises = items.map(async (item) => {
        const response = await fetch(
          `http://localhost:3233/price?item=${encodeURIComponent(item.name)}`
        );
        if (!response.ok) {
          throw new Error(`Failed to get price for ${item.name}`);
        }
        const data = await response.json();
        console.log(`Price data for ${item.name}:`, data);
        if (data.error) {
          throw new Error(data.error);
        }
        return {
          itemId: item.id,
          price: data.price * item.quantity,
        };
      });

      const prices = await Promise.all(pricePromises);
      console.log("All prices:", prices);
      const totalPrice = prices.reduce((sum, item) => sum + item.price, 0);
      console.log("Total price:", totalPrice);

      const storeResults = stores.map((store: any) => ({
        id: store.id,
        name: store.name,
        distance: `${store.distance.toFixed(1)} miles`,
        totalPrice: totalPrice,
        address: `${store.address}, ${store.city}, ${store.state} ${store.zipCode}`,
      }));

      console.log("Transformed store results:", storeResults);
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
    <>
      <div className="absolute top-0 left-0 p-4">
        <h2>GroceryBot</h2>
      </div>
      <SignedOut>
        <div className="flex items-center justify-center min-h-screen">
          <div className="grey-container flex justify-end">
            <div className="shopping-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                data-name="Layer 1"
                viewBox="0 0 128 160"
                x="0px"
                y="0px"
              >
                <title>shopping and retail 01 solid</title>
                <path d="M42.15475,6.78662C44.706,9.14258,46,12.91553,46,18a2,2,0,0,0,4,0c0-6.27637-1.74219-11.05225-5.17871-14.19531A15.51021,15.51021,0,0,0,33.82223.02783a2,2,0,0,0,.34668,3.98486A11.60076,11.60076,0,0,1,42.15475,6.78662Z" />
                <path d="M96.367,26.45972a4.86664,4.86664,0,0,0-.33191-3.75732c-1.42834-2.79358-5.2724-4.36469-7.43671-5.05255a18.372,18.372,0,0,0-5.43018-.936h-.00012c-4.37177.00012-5.6615,2.48639-6.01306,3.5553a4.86662,4.86662,0,0,0,.33185,3.75732c1.42834,2.79352,5.2724,4.36469,7.43671,5.05255a18.37262,18.37262,0,0,0,5.43048.936C94.72568,30.015,96.01541,27.52869,96.367,26.45972Z" />
                <path d="M76.91037,35.73926h-.00012c-3.0473.00006-4.59479,1.20758-5.37323,2.30157a11.93367,11.93367,0,0,1,1.65143-.10919A10.08179,10.08179,0,0,1,78.166,39.13379a6.91317,6.91317,0,0,0,6.44727.00049,12.95991,12.95991,0,0,1,1.71991-.72333,20.11367,20.11367,0,0,0-3.99261-1.73572A18.372,18.372,0,0,0,76.91037,35.73926Z" />
                <path d="M101.02145,39.13379a10.65509,10.65509,0,0,1,2.78259-.9978c2.05139-12.79193,1.43329-23.94952-2.00989-30.68378A13.13851,13.13851,0,0,0,94.23056.527,11.33624,11.33624,0,0,0,90.79172,0h-.002C78.30606.00189,65.859,18.87421,58.60446,38.06763a10.31052,10.31052,0,0,1,3.1626,1.06665c.20764.10132.40247.195.59711.28186C70.15854,18.701,81.96976,4.00134,90.79037,4a7.309,7.309,0,0,1,2.22852.33905c7.54944,2.39954,9.83344,17.03387,6.45935,35.40936A7.66661,7.66661,0,0,0,101.02145,39.13379Z" />
                <path d="M4,128H36a3.99891,3.99891,0,0,0,4-4V61.1c0-2.55-9.32-19.31-10.55-22.38A3.98949,3.98949,0,0,0,32,35V31a3.99887,3.99887,0,0,0-4-4H12a3.99887,3.99887,0,0,0-4,4v4a3.991,3.991,0,0,0,2.58,3.73C9.34994,41.88,0,58.56,0,61.1V124A3.99891,3.99891,0,0,0,4,128Zm8-97H28v4H12Zm8,42A12,12,0,1,1,8,85,12.00952,12.00952,0,0,1,20,73Z" />
                <path d="M127.97653,98.71484l.01563-.53662a2.00005,2.00005,0,0,0-2.12793-2.17383A53.2139,53.2139,0,0,0,110.81241,99.389c-.80286-5.98615-4.4743-12.45685-10.996-19.30408l-.35742-.37891A2.00174,2.00174,0,0,0,97.95407,79a1.9133,1.9133,0,0,0-1.51953.67529c-1.76135,1.99292-9.19037,10.89691-11.02246,21.08057a53.33876,53.33876,0,0,0-18.2793-4.75146,1.9804,1.9804,0,0,0-1.58594.57959,1.91782,1.91782,0,0,0-.53906,1.57422l.001.14355.01172.41064c.332,12.33838,3.43262,20.94238,9.21582,25.57275A17.42651,17.42651,0,0,0,85.458,128a27.37921,27.37921,0,0,0,5.25488-.53955,2.0009,2.0009,0,0,0,1.61523-2.002,20.1899,20.1899,0,0,0-1.53418-6.72461c-.16992-.41309-.35646-.82617-.56836-1.25391a15.16961,15.16961,0,0,0-8.71973-7.70117A2,2,0,1,0,80.207,113.562a11.08666,11.08666,0,0,1,6.44141,5.708c.16211.32813.31152.65625.45117.99707a16.70418,16.70418,0,0,1,1.0293,3.55957c-4.63672.57275-8.46289-.31836-11.39258-2.66406-4.585-3.67139-7.1582-10.71631-7.65723-20.95117,6.12793.75153,21.88715,3.82837,25.54016,15.70282a25.40937,25.40937,0,0,0-.16516,10.37384,1.99966,1.99966,0,1,0,3.93945-.68945c-1.04492-5.97412.0166-11.03467,3.1582-15.041,5.84961-7.46289,17.38672-9.70264,22.36621-10.3374-.49609,10.29834-3.06055,17.3623-7.62988,21.0127-2.86621,2.28857-6.59863,3.15869-11.11035,2.59619a16.937,16.937,0,0,1,1.02148-3.57666,11.16277,11.16277,0,0,1,6.78613-6.69531,1.99976,1.99976,0,1,0-1.31445-3.77734A15.19282,15.19282,0,0,0,102.5,118.731a20.43449,20.43449,0,0,0-1.51953,6.72656,2.00071,2.00071,0,0,0,1.61035,2.001,26.68657,26.68657,0,0,0,5.19727.5415,17.1107,17.1107,0,0,0,10.99609-3.6416C124.5527,119.751,127.64548,111.123,127.97653,98.71484Zm-29.57324,9.375-.01434.01935a10.63674,10.63674,0,0,1,.92548-7.20929A2.00024,2.00024,0,0,0,95.7402,99.103a14.66731,14.66731,0,0,0-1.52875,8.12036,25.40042,25.40042,0,0,0-5.04822-4.3299c.91449-7.90137,6.19495-15.4928,8.85724-18.86713,5.7041,6.27618,8.70947,12.02112,8.96375,17.1261A26.58015,26.58015,0,0,0,98.40329,108.08984Z" />
                <path d="M78,68V93.83c1.5.39,3.09.87006,4.7,1.46A46.96057,46.96057,0,0,1,86,87.73V68a4,4,0,0,0-8,0Z" />
                <path d="M52,68v34a4,4,0,0,0,8,0V68a4,4,0,0,0-8,0Z" />
                <path d="M38.33426,47.27667C42.16067,54.10553,44,57.54572,44,61.09814v58.81281c.18158,1.6806.33716,3.06885.46,4.08905H44a8.00658,8.00658,0,0,1-.06689.9834c-.01013.08063-.02411.15967-.03668.23956a7.91192,7.91192,0,0,1-.1604.77972c-.01416.054-.02649.10828-.04169.16174a7.94409,7.94409,0,0,1-.76355,1.81384L42.92,128h29.6c-.27-.19-.53-.39-.78-.59-.21-.17-.42-.34-.62-.52C66.27,122.7,63.15,116.21,61.78,107.52A7.99266,7.99266,0,0,1,48,102V68a8,8,0,0,1,16,0V92.81a6.02323,6.02323,0,0,1,3.39-.8,56.41086,56.41086,0,0,1,6.61.9V68a8,8,0,0,1,16,0V81.36c1.47-2.04,2.74-3.54,3.44-4.33a5.993,5.993,0,0,1,9,.01l.28.29c.9.94,1.75,1.88,2.54,2.82l2.73-36a.56281.56281,0,0,0,0-.13c0-.03.01-.06.01-.09,0-.05-.01-.1-.01-.15a.12659.12659,0,0,1-.01-.06A2.00246,2.00246,0,0,0,106,41.93a10.16856,10.16856,0,0,0-4.98,1.2,6.90049,6.90049,0,0,1-6.45,0,10.93345,10.93345,0,0,0-9.96,0,6.88035,6.88035,0,0,1-6.44,0,10.93332,10.93332,0,0,0-9.96,0,6.88035,6.88035,0,0,1-6.44,0,10.91268,10.91268,0,0,0-9.95,0,6.90049,6.90049,0,0,1-6.45,0,10.09084,10.09084,0,0,0-4.97-1.2,9.86448,9.86448,0,0,0-4.47.96c.00293.00555.00677.02228.00989.03052C36.89352,44.70386,37.8182,46.35559,38.33426,47.27667Z" />
                <path d="M34.58133,39.51843c.2774-.11249.54669-.241.84-.38416a10.8949,10.8949,0,0,1,9.95166,0,6.90616,6.90616,0,0,0,6.44287,0,11.00644,11.00644,0,0,1,2.47064-.93353A117.50478,117.50478,0,0,1,65.09726,15.77686,25.01336,25.01336,0,0,0,52.5372,8.62567l.00024.00073A28.26159,28.26159,0,0,1,54,18a6,6,0,0,1-12,0c0-3.90576-.85352-6.68262-2.53662-8.25439-.21881-.03522-.33173-.285-.50415-.41132A25.12908,25.12908,0,0,0,24.10153,23H28a8.009,8.009,0,0,1,8,8v4A7.927,7.927,0,0,1,34.58133,39.51843Z" />
                <text
                  x="0"
                  y="143"
                  fill="#000000"
                  font-size="5px"
                  font-weight="bold"
                  font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif"
                >
                  GroceryBot
                </text>
                <text
                  x="0"
                  y="148"
                  fill="#000000"
                  font-size="5px"
                  font-weight="bold"
                  font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif"
                >
                  Better Prices, Better Shopping
                </text>
              </svg>
            </div>
            <SignIn />
          </div>
        </div>
      </SignedOut>
      <SignedIn>
        <div className="absolute top-0 right-0 p-4">
          <UserButton />
        </div>
        <main className="container mx-auto p-4 min-h-screen">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">GroceryBot</CardTitle>
              <CardDescription>
                Find the best prices for your grocery list
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <GroceryList
                items={items}
                setItems={setItems}
                filters={filters}
              />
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
                  <div className="text-red-500 text-sm text-center">
                    {error}
                  </div>
                )}
              </div>
              {results.length > 0 && (
                <>
                  <Separator />
                  <div className="text-center py-4">
                    <h3 className="text-xl font-semibold">Total Price</h3>
                    <p className="text-2xl">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(results[0].totalPrice)}
                    </p>
                  </div>
                  <StoreResults results={results} />
                </>
              )}
            </CardContent>
          </Card>
        </main>
      </SignedIn>
    </>
  );
}

export default App;

