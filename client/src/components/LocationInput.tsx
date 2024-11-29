import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { MapPin } from 'lucide-react'
import { useState } from "react"

interface LocationInputProps {
  location: string
  setLocation: (location: string) => void
}

export function LocationInput({ location, setLocation }: LocationInputProps) {
  const [loading, setLoading] = useState(false)

  const detectLocation = async () => {
    setLoading(true)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject)
      })
      
      // Here you would typically reverse geocode the coordinates
      // For now we'll just display them
      setLocation(`${position.coords.latitude}, ${position.coords.longitude}`)
    } catch (error) {
      console.error("Error getting location:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="location">Your Location</Label>
        <div className="flex gap-2">
          <Input
            id="location"
            placeholder="Enter zip code or address..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex-1"
          />
          <Button onClick={detectLocation} disabled={loading}>
            <MapPin className="h-4 w-4 mr-2" />
            {loading ? "Detecting..." : "Detect"}
          </Button>
        </div>
      </div>
    </div>
  )
}