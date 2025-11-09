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
const Polygon = dynamic(
  () => import("react-leaflet").then(mod => mod.Polygon),
  { ssr: false }
);

export default function TimeLightMap() {
  const [cityTimes, setCityTimes] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [nightPolygon, setNightPolygon] = useState<any[]>([]);

  // Major cities with time zones
  const cities = [
    { name: "New York", lat: 40.7128, lon: -74.0060, timezone: "America/New_York" },
    { name: "London", lat: 51.5074, lon: -0.1278, timezone: "Europe/London" },
    { name: "Tokyo", lat: 35.6762, lon: 139.6503, timezone: "Asia/Tokyo" },
    { name: "Sydney", lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney" },
    { name: "Mumbai", lat: 19.0760, lon: 72.8777, timezone: "Asia/Kolkata" },
    { name: "Dubai", lat: 25.2048, lon: 55.2708, timezone: "Asia/Dubai" },
    { name: "São Paulo", lat: -23.5505, lon: -46.6333, timezone: "America/Sao_Paulo" },
    { name: "Moscow", lat: 55.7558, lon: 37.6173, timezone: "Europe/Moscow" },
    { name: "Paris", lat: 48.8566, lon: 2.3522, timezone: "Europe/Paris" },
    { name: "Beijing", lat: 39.9042, lon: 116.4074, timezone: "Asia/Shanghai" },
    { name: "Cairo", lat: 30.0444, lon: 31.2357, timezone: "Africa/Cairo" },
    { name: "Los Angeles", lat: 34.0522, lon: -118.2437, timezone: "America/Los_Angeles" },
    { name: "Singapore", lat: 1.3521, lon: 103.8198, timezone: "Asia/Singapore" },
    { name: "Berlin", lat: 52.5200, lon: 13.4050, timezone: "Europe/Berlin" },
    { name: "Mexico City", lat: 19.4326, lon: -99.1332, timezone: "America/Mexico_City" },
    { name: "Lagos", lat: 6.5244, lon: 3.3792, timezone: "Africa/Lagos" },
    { name: "Bangkok", lat: 13.7563, lon: 100.5018, timezone: "Asia/Bangkok" },
    { name: "Buenos Aires", lat: -34.6037, lon: -58.3816, timezone: "America/Argentina/Buenos_Aires" },
    { name: "Istanbul", lat: 41.0082, lon: 28.9784, timezone: "Europe/Istanbul" },
    { name: "Seoul", lat: 37.5665, lon: 126.9780, timezone: "Asia/Seoul" },
    { name: "Toronto", lat: 43.6532, lon: -79.3832, timezone: "America/Toronto" },
    { name: "Kochi", lat: 9.9312, lon: 76.2673, timezone: "Asia/Kolkata" },
    { name: "Miami", lat: 25.7617, lon: -80.1918, timezone: "America/New_York" },
    { name: "Barcelona", lat: 41.3851, lon: 2.1734, timezone: "Europe/Madrid" },
    { name: "Amsterdam", lat: 52.3676, lon: 4.9041, timezone: "Europe/Amsterdam" },
    { name: "Vancouver", lat: 49.2827, lon: -123.1207, timezone: "America/Vancouver" },
    { name: "Delhi", lat: 28.7041, lon: 77.1025, timezone: "Asia/Kolkata" },
    { name: "Rome", lat: 41.9028, lon: 12.4964, timezone: "Europe/Rome" },
    { name: "San Francisco", lat: 37.7749, lon: -122.4194, timezone: "America/Los_Angeles" },
    { name: "Hong Kong", lat: 22.3193, lon: 114.1694, timezone: "Asia/Hong_Kong" },
  ];

  useEffect(() => {
    fetchCityTimes();
    calculateNightRegion();

    // Update every minute
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      fetchCityTimes();
      calculateNightRegion();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchCityTimes = async () => {
    const times: any[] = [];

    for (const city of cities) {
      try {
        // Fetch sunrise/sunset data
        const response = await fetch(
          `https://api.sunrise-sunset.org/json?lat=${city.lat}&lng=${city.lon}&formatted=0`
        );
        const data = await response.json();

        // Get local time for the city
        const localTime = new Date().toLocaleString("en-US", { 
          timeZone: city.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });

        const sunrise = new Date(data.results.sunrise);
        const sunset = new Date(data.results.sunset);
        const now = new Date();

        // Determine if it's day or night
        const isDaytime = now >= sunrise && now <= sunset;

        times.push({
          name: city.name,
          coordinates: [city.lat, city.lon],
          localTime: localTime,
          sunrise: sunrise.toLocaleTimeString("en-US", { 
            timeZone: city.timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          }),
          sunset: sunset.toLocaleTimeString("en-US", { 
            timeZone: city.timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          }),
          isDaytime: isDaytime,
          timezone: city.timezone
        });

        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching time for ${city.name}:`, error);
      }
    }

    setCityTimes(times);
  };

  // Calculate the day/night terminator line more accurately
const calculateNightRegion = () => {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );

  // Fractional year (radians)
  const gamma = (2 * Math.PI / 365) * (dayOfYear - 1 + (now.getUTCHours() - 12) / 24);

  // More accurate solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Subsolar longitude (degrees)
  const timeOffset = eqTime + 4 * 0; // at Greenwich (lon = 0)
  const tst = now.getUTCHours() * 60 + now.getUTCMinutes() + timeOffset; // true solar time
  const subsolarLon = ((180 - (tst / 4)) % 360) - 180; // range [-180,180]

  // Subsolar latitude (degrees)
  const subsolarLat = (decl * 180) / Math.PI;

  // Calculate terminator line points
  const points: [number, number][] = [];
  for (let lon = -180; lon <= 180; lon += 2) {
    // Calculate latitude of terminator at this longitude
    const lonDiff = (lon - subsolarLon) * (Math.PI / 180);
    const lat =
      Math.atan(-Math.cos(lonDiff) / Math.tan(decl)) * (180 / Math.PI);

    if (!isNaN(lat) && isFinite(lat)) points.push([lat, lon]);
  }

  // Create polygon for night region (dark side)
  const nightArea: [number, number][] = [
    ...points,
    [points[points.length - 1][0], 180],
    [-90, 180],
    [-90, -180],
    [points[0][0], -180],
  ];

  setNightPolygon(nightArea);
};


  const getMarkerColor = (isDaytime: boolean) => {
    return isDaytime ? "#fbbf24" : "#1e3a8a"; // Yellow for day, dark blue for night
  };

  const getTimeIcon = (isDaytime: boolean) => {
    return isDaytime ? "☀️" : "🌙";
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
        <h1 className="text-2xl font-bold text-gray-800">🌍 World Time & Day/Night Map</h1>
      </div>

      {/* Current UTC Time */}
      <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-[1000] bg-white/95 px-4 py-2 rounded-lg shadow">
        <p className="text-sm font-semibold">
          UTC: {currentTime.toUTCString()}
        </p>
      </div>

      {/* Legend */}
      <div className="absolute top-20 right-4 z-[1000] bg-white p-4 rounded-lg shadow-lg">
        <h3 className="font-bold mb-2">Legend</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#fbbf24]"></div>
            <span>☀️ Daytime</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#1e3a8a]"></div>
            <span>🌙 Nighttime</span>
          </div>
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-full h-2 bg-black/30"></div>
            </div>
            <span className="text-xs">Night Region Overlay</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t text-xs">
  <div><strong>Debug Info:</strong></div>
  <div>UTC: {currentTime.getUTCHours()}:{currentTime.getUTCMinutes()}</div>
  <div>Night polygon points: {nightPolygon.length}</div>
</div>
      </div>

      {/* Stats Panel */}
      <div className="absolute bottom-20 left-4 z-[1000] bg-white/95 p-4 rounded-lg shadow-lg max-w-xs">
        <h3 className="font-bold mb-2">Statistics</h3>
        <div className="text-sm space-y-1">
          <div>
            <strong>Cities in Daytime:</strong>{" "}
            {cityTimes.filter(c => c.isDaytime).length}
          </div>
          <div>
            <strong>Cities in Nighttime:</strong>{" "}
            {cityTimes.filter(c => !c.isDaytime).length}
          </div>
          <div>
            <strong>Total Cities:</strong> {cityTimes.length}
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
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap"
        />

        {/* Night Region Overlay */}
        {nightPolygon.length > 0 && (
          <Polygon
            positions={nightPolygon}
            pathOptions={{
              fillColor: "#000000",
              fillOpacity: 0.3,
              color: "#1e3a8a",
              weight: 2,
              opacity: 0.5,
            }}
          />
        )}

        {/* City Markers */}
        {cityTimes.map((city, idx) => {
          const color = getMarkerColor(city.isDaytime);
          return (
            <CircleMarker
              key={idx}
              center={city.coordinates}
              radius={8}
              pathOptions={{
                fillColor: color,
                fillOpacity: 0.8,
                color: color,
                weight: 2,
                opacity: 1,
              }}
            >
              <Popup>
                <div className="font-sans">
                  <div className="text-2xl mb-1">{getTimeIcon(city.isDaytime)}</div>
                  <strong className="text-lg">{city.name}</strong>
                  <br />
                  <span className="text-xl font-bold" style={{ color }}>
                    {city.localTime}
                  </span>
                  <br />
                  <div className="text-sm text-gray-600 mt-2">
                    <div>🌅 Sunrise: {city.sunrise}</div>
                    <div>🌇 Sunset: {city.sunset}</div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {city.timezone}
                  </div>
                  <div className="mt-2 text-xs font-semibold">
                    {city.isDaytime ? "☀️ Currently Daytime" : "🌙 Currently Nighttime"}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </main>
  );
}