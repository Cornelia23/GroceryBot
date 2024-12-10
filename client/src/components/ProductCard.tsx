import { useState } from "react";
import mockProducts from "../../public/mockProduct.json";
import { GroceryList } from "./GroceryList";
import { Product } from "./Product.ts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "./ui/card";

import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { Search } from "lucide-react";

interface ProductCardProps {
  matchedProduct: Product; // Still used for initial match
  addItemToList: (product: Product) => void; // Update to accept a Product argument
}
export function ProductCard({
  matchedProduct,
  addItemToList,
}: ProductCardProps) {
  const [currentProductIndex, setCurrentProductIndex] = useState(
    mockProducts.findIndex((product) => product.id === matchedProduct.id)
  );

  // Get the current product based on the index
  const currentProduct = mockProducts[currentProductIndex];

  // Handle decline button to show the next product
  const handleDecline = () => {
    setCurrentProductIndex((prevIndex) => {
      // Increment index, wrap around if it exceeds the array length
      return (prevIndex + 1) % mockProducts.length;
    });
  };
  return (
    <Card className="product-card p-2 sm:p-4 shadow-lg space-y-2 sm:space-y-4 w-full max-w-[25rem] min-h-[20rem] sm:h-96 flex flex-col justify-between">
      <CardHeader className="space-y-1 sm:space-y-2">
        <CardTitle className="text-lg sm:text-xl font-semibold">
          {currentProduct ? currentProduct.name : ""}
        </CardTitle>
        <CardDescription className="text-sm sm:text-base text-gray-500">
          {currentProduct ? currentProduct.description : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-sm sm:text-base">
          <p className="text-gray-700 font-medium">Price:</p>
          <p className="text-green-600 font-bold">
            {currentProduct ? currentProduct.price : ""}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <p className="text-gray-700 font-medium text-sm sm:text-base">Rating:</p>
          <div className="flex">
            {[...Array(5)].map((_, index) => (
              <svg
                key={index}
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  index < currentProduct.rating
                    ? "text-yellow-500"
                    : "text-gray-300"
                }`}
              >
                <path d="M12 17.27l5.18 3.73-1.64-6.81L21 9.27l-6.87-.59L12 2 9.87 8.68 3 9.27l5.46 4.92-1.64 6.81z" />
              </svg>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between text-sm sm:text-base">
          <p className="text-gray-700 font-medium">Store:</p>
          <p
            className={`font-bold ${
              currentProduct.store === "Amazon"
                ? "text-blue-500"
                : "text-orange-500"
            }`}
          >
            {currentProduct.store}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between gap-2">
        <Button
          variant="outline"
          className="w-1/2 text-sm sm:text-base"
          onClick={handleDecline}
        >
          Decline
        </Button>
        <Button
          variant="default"
          className="w-1/2 text-sm sm:text-base"
          onClick={() => addItemToList(currentProduct)}
        >
          Accept
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ProductCard;
