"use client";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import Link from "next/link";

const MapContainer = dynamic(
  () => import("react-leaflet").then(mod => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then(mod => mod.TileLayer),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import("react-leaflet").then(mod => mod.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then(mod => mod.Popup),
  { ssr: false }
);

export default function TemperatureMap() {
  const [temperatures, setTemperatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Major cities around the world for temperature or event data
  const cities = [
    // 🌍 North America
    { name: "New York", lat: 40.7128, lon: -74.0060 },
    { name: "Los Angeles", lat: 34.0522, lon: -118.2437 },
    { name: "Toronto", lat: 43.6532, lon: -79.3832 },
    { name: "Vancouver", lat: 49.2827, lon: -123.1207 },
    { name: "Mexico City", lat: 19.4326, lon: -99.1332 },
    { name: "Miami", lat: 25.7617, lon: -80.1918 },
    { name: "San Francisco", lat: 37.7749, lon: -122.4194 },
    { name: "Chicago", lat: 41.8781, lon: -87.6298 },
    { name: "Las Vegas", lat: 36.1699, lon: -115.1397 },
    { name: "Denver", lat: 39.7392, lon: -104.9903 },


    // 🌎 South America
    { name: "São Paulo", lat: -23.5505, lon: -46.6333 },
    { name: "Buenos Aires", lat: -34.6037, lon: -58.3816 },
    { name: "Santiago", lat: -33.4489, lon: -70.6693 },
    { name: "Lima", lat: -12.0464, lon: -77.0428 },
    { name: "Bogotá", lat: 4.7110, lon: -74.0721 },
    { name: "Rio de Janeiro", lat: -22.9068, lon: -43.1729 },
    { name: "Quito", lat: -0.1807, lon: -78.4678 },
    { name: "Caracas", lat: 10.4806, lon: -66.9036 },

    // 🌍 Europe
    { name: "London", lat: 51.5074, lon: -0.1278 },
    { name: "Paris", lat: 48.8566, lon: 2.3522 },
    { name: "Berlin", lat: 52.5200, lon: 13.4050 },
    { name: "Rome", lat: 41.9028, lon: 12.4964 },
    { name: "Madrid", lat: 40.4168, lon: -3.7038 },
    { name: "Barcelona", lat: 41.3851, lon: 2.1734 },
    { name: "Moscow", lat: 55.7558, lon: 37.6173 },
    { name: "Saint Petersburg", lat: 59.9343, lon: 30.3351 },
    { name: "Novosibirsk", lat: 55.0084, lon: 82.9357 },
    { name: "Istanbul", lat: 41.0082, lon: 28.9784 },
    { name: "Athens", lat: 37.9838, lon: 23.7275 },

    // 🌍 Africa
    { name: "Cairo", lat: 30.0444, lon: 31.2357 },
    { name: "Lagos", lat: 6.5244, lon: 3.3792 },
    { name: "Johannesburg", lat: -26.2041, lon: 28.0473 },
    { name: "Nairobi", lat: -1.2921, lon: 36.8219 },
    { name: "Addis Ababa", lat: 9.1450, lon: 40.4897 },
    { name: "Cape Town", lat: -33.9249, lon: 18.4241 },
    { name: "Casablanca", lat: 33.5731, lon: -7.5898 },


    // 🌏 Asia
    { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
    { name: "Beijing", lat: 39.9042, lon: 116.4074 },
    { name: "Seoul", lat: 37.5665, lon: 126.9780 },
    { name: "Hong Kong", lat: 22.3193, lon: 114.1694 },
    { name: "Bangkok", lat: 13.7563, lon: 100.5018 },
    { name: "Singapore", lat: 1.3521, lon: 103.8198 },
    { name: "Delhi", lat: 28.7041, lon: 77.1025 },
    { name: "Kochi", lat: 9.9312, lon: 76.2673 },
    { name: "Dubai", lat: 25.2048, lon: 55.2708 },



    // 🌏 Oceania
    { name: "Sydney", lat: -33.8688, lon: 151.2093 },
    { name: "Melbourne", lat: -37.8136, lon: 144.9631 },
    { name: "Perth", lat: -31.9505, lon: 115.8605 },
    { name: "Auckland", lat: -36.8485, lon: 174.7633 },

  ];


  console.log("TOTAL CITIES:", cities.length);

  useEffect(() => {
    fetchTemperatures();
  }, []);

  const fetchTemperatures = async () => {
    console.log("FETCHING TEMPERATURES FOR", cities.length, "CITIES"); // ADD THIS
    setLoading(true);
    const tempData: any[] = [];

    for (const city of cities) {
      try {
        console.log("Fetching:", city.name); // ADD THIS
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature`
        );
        const data = await response.json();

        tempData.push({
          name: city.name,
          coordinates: [city.lat, city.lon],
          temperature: data.current.temperature_2m,
          feels_like: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
        });

        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching temperature for ${city.name}:`, error);
      }
    }

    console.log("FINAL TEMP DATA LENGTH:", tempData.length); // ADD THIS
    setTemperatures(tempData);
    setLoading(false);
  };
  // Get color based on temperature
  const getTemperatureColor = (temp: number) => {
    if (temp < 0) return "#1e3a8a"; // Dark blue - freezing
    if (temp < 10) return "#3b82f6"; // Blue - cold
    if (temp < 20) return "#10b981"; // Green - cool
    if (temp < 25) return "#fbbf24"; // Yellow - warm
    if (temp < 30) return "#f59e0b"; // Orange - hot
    return "#dc2626"; // Red - very hot
  };

  return (
    <main className="w-screen h-screen relative">
      {/* Back Button */}
      <Link href="/">
        <button className="absolute top-4 left-4 z-[1000] bg-white hover:bg-gray-100 px-4 py-2 rounded-lg shadow-lg font-semibold transition">
          ← Back to Home
        </button>
      </Link>

      {/* Title */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white/95 px-6 py-3 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-gray-800">🌡️ Global Temperature Map</h1>
      </div>

      {/* Legend */}
      <div className="absolute top-20 right-4 z-[1000] bg-white p-4 rounded-lg shadow-lg">
        <h3 className="font-bold mb-2">Temperature Scale (°C)</h3>
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#dc2626]"></div>
            <span>30°C+ (Very Hot)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#f59e0b]"></div>
            <span>25-30°C (Hot)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#fbbf24]"></div>
            <span>20-25°C (Warm)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#10b981]"></div>
            <span>10-20°C (Cool)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#3b82f6]"></div>
            <span>0-10°C (Cold)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#1e3a8a]"></div>
            <span>&lt;0°C (Freezing)</span>
          </div>
        </div>

        {loading && (
          <div className="mt-3 text-sm text-gray-600">
            Loading temperatures...
          </div>
        )}

        <button
          onClick={fetchTemperatures}
          className="mt-3 w-full bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded text-sm transition"
        >
          Refresh Data
        </button>
      </div>

      {/* Stats Panel */}
      <div className="absolute bottom-20 left-4 z-[1000] bg-white/95 p-4 rounded-lg shadow-lg">
        <h3 className="font-bold mb-2">Statistics</h3>
        <div className="text-sm space-y-1">
          <div>
            <strong>Hottest:</strong>{" "}
            {temperatures.length > 0
              ? `${temperatures.reduce((prev, curr) =>
                prev.temperature > curr.temperature ? prev : curr
              ).name} (${Math.round(
                temperatures.reduce((prev, curr) =>
                  prev.temperature > curr.temperature ? prev : curr
                ).temperature
              )}°C)`
              : "Loading..."}
          </div>
          <div>
            <strong>Coldest:</strong>{" "}
            {temperatures.length > 0
              ? `${temperatures.reduce((prev, curr) =>
                prev.temperature < curr.temperature ? prev : curr
              ).name} (${Math.round(
                temperatures.reduce((prev, curr) =>
                  prev.temperature < curr.temperature ? prev : curr
                ).temperature
              )}°C)`
              : "Loading..."}
          </div>
          <div>
            <strong>Cities:</strong> {temperatures.length}
          </div>
        </div>
      </div>

      {/* Credit */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 px-3 py-2 rounded shadow text-sm">
        by <strong>Denin George</strong>
      </div>

      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution='Tiles &copy; Esri'

        />

        {temperatures.map((city, idx) => {
          const color = getTemperatureColor(city.temperature);
          return (
            <CircleMarker
              key={idx}
              center={city.coordinates}
              radius={10}
              pathOptions={{
                fillColor: color,
                fillOpacity: 0.7,
                color: color,
                weight: 2,
                opacity: 0.9,
              }}
            >
              <Popup>
                <div className="font-sans">
                  <strong className="text-lg">{city.name}</strong>
                  <br />
                  <span className="text-2xl font-bold" style={{ color }}>
                    {Math.round(city.temperature)}°C
                  </span>
                  <br />
                  <span className="text-sm text-gray-600">
                    Feels like: {Math.round(city.feels_like)}°C
                  </span>
                  <br />
                  <span className="text-sm text-gray-600">
                    Humidity: {city.humidity}%
                  </span>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </main>
  );
}