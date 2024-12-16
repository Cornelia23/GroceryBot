import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Product } from "./Product";

interface ProductCardProps {
  matchedProducts: Product[];
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product) => void;
  addItemToList: (product: Product) => void;
}

export function ProductCard({
  matchedProducts,
  selectedProduct,
  setSelectedProduct,
  addItemToList,
}: ProductCardProps) {
  if (!selectedProduct) return null;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          {selectedProduct.name}
        </CardTitle>
        {selectedProduct.boughtInfo && (
          <CardDescription className="text-green-600">
            {selectedProduct.boughtInfo}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Product Image */}
        {selectedProduct.image && (
          <div className="flex justify-center">
            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="h-48 object-contain"
            />
          </div>
        )}

        {/* Price */}
        <div className="flex items-center justify-between">
          <p className="text-gray-700 font-medium">Price:</p>
          <p className="text-green-600 font-bold">{selectedProduct.price}</p>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-between">
          <p className="text-gray-700 font-medium">Rating:</p>
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, index) => (
                <svg
                  key={index}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  className={`w-4 h-4 ${
                    index < (selectedProduct.rating || 0)
                      ? "text-yellow-500"
                      : "text-gray-300"
                  }`}
                >
                  <path d="M12 17.27l5.18 3.73-1.64-6.81L21 9.27l-6.87-.59L12 2 9.87 8.68 3 9.27l5.46 4.92-1.64 6.81z" />
                </svg>
              ))}
            </div>
            {selectedProduct.customerReviewCount && (
              <span className="text-sm text-gray-500">
                ({selectedProduct.customerReviewCount} reviews)
              </span>
            )}
          </div>
        </div>

        {/* Product Selector */}
        {matchedProducts.length > 1 && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Other Options:</label>
            <div className="flex flex-wrap gap-2">
              {matchedProducts.map((product, index) => (
                <Button
                  key={index}
                  variant={selectedProduct === product ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedProduct(product)}
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  ${product.price.replace(/[^0-9.]/g, "")}
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          onClick={() => addItemToList(selectedProduct)}
        >
          Add to List
        </Button>
      </CardFooter>
    </Card>
  );
}
