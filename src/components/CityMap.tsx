import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface CityMapProps {
  cities: { city: string; count: number; avgSalary: number }[]
}

/**
 * City-to-coordinate mapping strategy:
 * Since the API returns city names (not coordinates), we maintain a manual
 * lookup table mapping city names to their geographic coordinates (lat, lng).
 * This is necessary because geocoding APIs would add external dependencies
 * and latency. For a known, fixed set of cities from the API data,
 * a static mapping is the most reliable approach.
 */
const CITY_COORDS: Record<string, [number, number]> = {
  'Edinburgh': [55.9533, -3.1883],
  'Tokyo': [35.6762, 139.6503],
  'San Francisco': [37.7749, -122.4194],
  'New York': [40.7128, -74.0060],
  'London': [51.5074, -0.1278],
  'Sidney': [-33.8688, 151.2093],
  'Sydney': [-33.8688, 151.2093],
  'Singapore': [1.3521, 103.8198],
}

function CityMap({ cities }: CityMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView([30, 0], 2)
    mapInstanceRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    // Add city markers
    for (const city of cities) {
      const coords = CITY_COORDS[city.city]
      if (!coords) continue

      const radius = Math.max(8, Math.min(25, city.count * 3))

      L.circleMarker(coords, {
        radius,
        fillColor: '#4f46e5',
        color: '#3730a3',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.6,
      })
        .bindPopup(
          `<strong>${city.city}</strong><br/>` +
          `Employees: ${city.count}<br/>` +
          `Avg Salary: $${city.avgSalary.toLocaleString()}`
        )
        .addTo(map)
    }

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [cities])

  return (
    <div
      ref={mapRef}
      className="w-full rounded-lg border border-gray-200 z-0"
      style={{ height: 400 }}
    />
  )
}

export default CityMap
