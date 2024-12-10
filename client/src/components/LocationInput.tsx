import { Button } from "./ui/button"
import { MapPin } from 'lucide-react'
import { useState } from "react"

interface LocationInputProps {
  location: string
  setLocation: (location: string) => void
}

export function LocationInput({ location, setLocation }: LocationInputProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const detectLocation = async () => {
    setLoading(true)
    setError(null)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject)
      })
      
      setLocation(`${position.coords.latitude}, ${position.coords.longitude}`)
    } catch (error) {
      console.error("Error getting location:", error)
      setError("Could not detect location. Please ensure location access is enabled.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2">
        <Button 
          onClick={detectLocation} 
          disabled={loading}
          size="lg"
          className="w-full max-w-sm"
        >
          <MapPin className="h-4 w-4 mr-2" />
          {loading ? "Detecting Location..." : "Detect My Location"}
        </Button>
        {location && !error && (
          <p className="text-sm text-green-600">
            Location detected: {location}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-500">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}