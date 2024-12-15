import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { MapPin } from "lucide-react";
import { useState } from "react";

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationInputProps {
  location: string | Coordinates;
  setLocation: (location: string | Coordinates) => void;
}

export function LocationInput({ location, setLocation }: LocationInputProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [zipCode, setZipCode] = useState("");
  const [locationDetails, setLocationDetails] = useState<{ city: string; state: string } | null>(null);

  const handleLocationInput = (value: string) => {
    setError(null); // Clear any existing errors
    setZipCode(value);
  };

  const convertZipToCoordinates = async (zipCode: string) => {
    try {
      const API_KEY = import.meta.env.VITE_OPENCAGE_TOKEN;
      if (!API_KEY) {
        console.error("OpenCage API key not found. Please add VITE_OPENCAGE_TOKEN to your .env file.");
        throw new Error("API key is not configured");
      }

      console.log("Starting ZIP code conversion for:", zipCode);
      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${zipCode}&countrycode=us&key=${API_KEY}`
      );
      
      console.log("API Response status:", response.status);
      const data = await response.json();
      console.log("API Response data:", data);
      
      if (data.status?.code !== undefined) {
        console.error("API Error status:", data.status);
      }
      
      if (data.results && data.results.length > 0) {
        const { lat, lng } = data.results[0].geometry;
        console.log("Successfully converted to coordinates:", { lat, lng });
        return {
          latitude: lat,
          longitude: lng
        };
      } else {
        console.error("No results found in API response");
        throw new Error("Could not find coordinates for this ZIP code");
      }
    } catch (error) {
      console.error("Detailed error in convertZipToCoordinates:", {
        error,
        message: error instanceof Error ? error.message : "Unknown error",
        zipCode
      });
      throw error;
    }
  };
  
  const getLocationDetails = async (coords: Coordinates) => {
    try {
      const API_KEY = import.meta.env.VITE_OPENCAGE_TOKEN;
      if (!API_KEY) {
        throw new Error("API key is not configured");
      }

      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${coords.latitude}+${coords.longitude}&key=${API_KEY}`
      );
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const result = data.results[0].components;
        return {
          city: result.city || result.town || result.village || 'Unknown City',
          state: result.state || 'Unknown State'
        };
      }
      throw new Error("Could not find location details");
    } catch (error) {
      console.error("Error getting location details:", error);
      return { city: 'Unknown City', state: 'Unknown State' };
    }
  };
  
  const handleZipSubmit = async () => {
    if (!zipCode) {
      setError("Please enter a ZIP code");
    } else if (!/^\d{5}$/.test(zipCode)) {
      setError("Please enter a valid 5-digit ZIP code");
    } else {
      try {
        console.log("Converting ZIP code:", zipCode);
        const coordinates = await convertZipToCoordinates(zipCode);
        console.log("Coordinates:", coordinates);
        
        // Get location details after getting coordinates
        const details = await getLocationDetails(coordinates);
        setLocationDetails(details);
        
        setLocation(coordinates);
        setError(null);
      } catch (error) {
        setError("Failed to convert ZIP code to coordinates");
      }
    }
  };

  const getCurrentLocation = () => {
    setIsLocating(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        const details = await getLocationDetails(coords);
        setLocationDetails(details);
        setLocation(coords);
        setIsLocating(false);
        setError(null);
      },
      (error) => {
        setError(
          error.code === 1
            ? "Location permission denied"
            : "Failed to get location"
        );
        setIsLocating(false);
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        <h3 className="font-medium text-foreground mb-1">Store Location</h3>
        <p>Enter a ZIP code manually or use your browser's location services to find stores near you.</p>
      </div>
      
      {location && (
        <div className="p-3 bg-muted rounded-md text-sm">
          <p className="font-medium">Current Location:</p>
          {typeof location === "string" ? (
            <p>ZIP Code: {location}</p>
          ) : (
            <>
              <p>Coordinates: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
              {locationDetails && (
                <p className="text-muted-foreground mt-1">
                  {locationDetails.city}, {locationDetails.state}
                </p>
              )}
            </>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <Label htmlFor="location">Enter ZIP Code</Label>
          <div className="flex gap-2 mt-1.5">
            <Input
              id="location"
              placeholder="Enter ZIP code..."
              value={zipCode}
              onChange={(e) => handleLocationInput(e.target.value)}
              maxLength={5}
              className="flex-1"
            />
            <Button onClick={handleZipSubmit}>
              Submit
            </Button>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <div>
          <Button
            onClick={getCurrentLocation}
            variant="outline"
            disabled={isLocating}
            className="w-full"
          >
            <MapPin className="h-4 w-4 mr-2" />
            {isLocating ? "Locating..." : "Use My Location"}
          </Button>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    </div>
  );
}