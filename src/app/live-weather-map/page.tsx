"use client";
import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import "leaflet/dist/leaflet.css";

// Lazy-load Leaflet components (for Next.js SSR)
const MapContainer = dynamic(
  () => import("react-leaflet").then(mod => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then(mod => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then(mod => mod.Marker),
  { ssr: false }
);
const Tooltip = dynamic(
  () => import("react-leaflet").then(mod => mod.Tooltip),
  { ssr: false }
);

const Polygon = dynamic(
  () => import("react-leaflet").then(mod => mod.Polygon),
  { ssr: false }
);
const cities = [
  // 🌎 North America
  { name: "New York", lat: 40.71, lon: -74.01 },
  { name: "Los Angeles", lat: 34.05, lon: -118.24 },
  { name: "Toronto", lat: 43.65, lon: -79.38 },
  { name: "Mexico City", lat: 19.43, lon: -99.13 },

  // 🌍 South America
  { name: "São Paulo", lat: -23.55, lon: -46.63 },
  { name: "Buenos Aires", lat: -34.60, lon: -58.38 },
  { name: "Lima", lat: -12.04, lon: -77.03 },
  { name: "Bogotá", lat: 4.71, lon: -74.07 },

  // 🌍 Europe
  { name: "London", lat: 51.51, lon: -0.13 },
  { name: "Paris", lat: 48.85, lon: 2.35 },
  { name: "Berlin", lat: 52.52, lon: 13.40 },
  { name: "Moscow", lat: 55.75, lon: 37.62 },
  { name: "Madrid", lat: 40.42, lon: -3.70 },
  { name: "Rome", lat: 41.90, lon: 12.50 },

  // 🌏 Asia
  { name: "Delhi", lat: 28.61, lon: 77.20 },
  { name: "Mumbai", lat: 19.08, lon: 72.88 },
  { name: "Beijing", lat: 39.90, lon: 116.40 },
  { name: "Tokyo", lat: 35.68, lon: 139.76 },
  { name: "Seoul", lat: 37.57, lon: 126.98 },
  { name: "Bangkok", lat: 13.75, lon: 100.50 },
  { name: "Jakarta", lat: -6.21, lon: 106.85 },

  // 🌍 Africa
  { name: "Cairo", lat: 30.04, lon: 31.24 },
  { name: "Lagos", lat: 6.46, lon: 3.39 },
  { name: "Nairobi", lat: -1.29, lon: 36.82 },
  { name: "Cape Town", lat: -33.92, lon: 18.42 },

  // 🌏 Oceania
  { name: "Sydney", lat: -33.86, lon: 151.21 },
  { name: "Melbourne", lat: -37.81, lon: 144.96 },
  { name: "Auckland", lat: -36.85, lon: 174.76 },

  // 🌍 Middle East
  { name: "Dubai", lat: 25.27, lon: 55.30 },
  { name: "Riyadh", lat: 24.71, lon: 46.67 },
  { name: "Istanbul", lat: 41.01, lon: 28.97 },

  // 🧊 Polar / Remote
  { name: "Anchorage", lat: 61.22, lon: -149.90 },
  { name: "Reykjavik", lat: 64.13, lon: -21.82 },
  { name: "Honolulu", lat: 21.31, lon: -157.86 },
];


export default function LiveWeatherMap() {
  const [weatherData, setWeatherData] = useState<any[]>([]);
  const [dominantWeather, setDominantWeather] = useState<string>("clear");
  const [nightPolygon, setNightPolygon] = useState<[number, number][]>([]);
  const LRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);



  const fetchWeather = async () => {
    const results = await Promise.all(
      cities.map(async c => {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=weather_code,temperature_2m,wind_speed_10m&daily=sunrise,sunset&timezone=auto`
        );
        const data = await res.json();
        return {
          ...c,
          ...data.current,
          sunrise: data.daily.sunrise[0],
          sunset: data.daily.sunset[0],
          timezone: data.timezone,
        };
      })
    );
    setWeatherData(results);

    // Determine dominant weather for animation
    const weatherTypes = results.map(r => getWeatherType(r.weather_code));
    const mostCommon = weatherTypes.sort((a, b) =>
      weatherTypes.filter(v => v === a).length - weatherTypes.filter(v => v === b).length
    ).pop();
    setDominantWeather(mostCommon || "clear");
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 300000);
    return () => clearInterval(interval);
  }, []);

  // Dynamically import Leaflet only on the client to avoid SSR/window errors
  useEffect(() => {
    let mounted = true;
    import("leaflet").then(mod => {
      if (!mounted) return;
      LRef.current = (mod && (mod.default || mod));
    }).catch(() => {
      // swallow - leaflet not available at runtime
    });
    return () => { mounted = false; };
  }, []);

  // Night-region calculation and periodic refresh
  useEffect(() => {
    const calculateNightRegionForDate = (now: Date = new Date()): [number, number][] => {
      const dayOfYear = Math.floor(
        (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
      );

      // Fractional year (radians)
      const gamma = (2 * Math.PI / 365) * (dayOfYear - 1 + (now.getUTCHours() - 12) / 24);

      // Solar declination (radians)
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

      // Calculate terminator line points
      const points: [number, number][] = [];
      for (let lon = -180; lon <= 180; lon += 2) {
        const lonDiff = (lon - subsolarLon) * (Math.PI / 180);
        const lat = Math.atan(-Math.cos(lonDiff) / Math.tan(decl)) * (180 / Math.PI);

        if (!isNaN(lat) && isFinite(lat)) points.push([lat, lon]);
      }

      if (points.length === 0) return [];

      const fillLat = decl > 0 ? 90 : -90;

      const nightArea: [number, number][] = [
        [fillLat, -180],
        ...points,
        [points[points.length - 1][0], 180],
        [fillLat, 180],
      ];
      return nightArea;
    };

    // initial
    setNightPolygon(calculateNightRegionForDate(new Date()));
    const t = setInterval(() => setNightPolygon(calculateNightRegionForDate(new Date())), 60000);
    return () => clearInterval(t);
  }, []);

  // Weather animation canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles: any[] = [];

    const createParticles = () => {
      particles = [];
      const count = dominantWeather === "snow" ? 200 : dominantWeather === "rain" ? 300 : 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: dominantWeather === "snow" ? Math.random() * 1 + 0.5 : Math.random() * 5 + 5,
          size: dominantWeather === "snow" ? Math.random() * 3 + 2 : Math.random() * 2 + 1,
          opacity: Math.random() * 0.5 + 0.3,
        });
      }
    };
    createParticles();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (dominantWeather === "rain") {
        particles.forEach(p => {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(173, 216, 230, ${p.opacity})`;
          ctx.lineWidth = p.size;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2, p.y + 10);
          ctx.stroke();
          p.y += p.speed;
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
        });
      } else if (dominantWeather === "snow") {
        particles.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.fill();
          p.y += p.speed;
          p.x += Math.sin(p.y / 30) * 0.5;
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
        });
      }
      requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      createParticles();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [dominantWeather]);

  const getWeatherType = (code: number) => {
    if (code >= 71 && code <= 77) return "snow";
    if (code >= 51 && code <= 67) return "rain";
    if (code >= 95) return "storm";
    return "clear";
  };

  const getIcon = (code: number, city: any) => {
    const now = new Date();
    const localNow = new Date(
      now.toLocaleString("en-US", { timeZone: city.timezone || "UTC" })
    );
    const sunrise = new Date(city.sunrise);
    const sunset = new Date(city.sunset);
    const isNight = localNow < sunrise || localNow > sunset;

    if (isNight) {
      if (code === 0 || code <= 3) return "🌙";
      if (code >= 45 && code <= 48) return "🌫️";
      if (code >= 51 && code <= 67) return "🌧️";
      if (code >= 71 && code <= 77) return "❄️";
      if (code >= 95) return "⛈️";
      return "🌙";
    } else {
      if (code === 0) return "☀️";
      if (code <= 3) return "🌤️";
      if (code >= 45 && code <= 48) return "🌫️";
      if (code >= 51 && code <= 67) return "🌧️";
      if (code >= 71 && code <= 77) return "❄️";
      if (code >= 95) return "⛈️";
      return "🌤️";
    }
  };

  const getWeatherDescription = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 95) return "Thunderstorm";
    return "Unknown";
  };

  const getBackgroundGradient = () => {
    if (dominantWeather === "rain") return "from-gray-700 via-blue-900 to-gray-800";
    if (dominantWeather === "snow") return "from-blue-200 via-blue-300 to-gray-400";
    if (dominantWeather === "storm") return "from-gray-900 via-purple-900 to-black";
    return "from-blue-400 via-cyan-500 to-blue-600";
  };

  return (
    <div className={`relative h-screen w-full bg-gradient-to-br ${getBackgroundGradient()} transition-all duration-1000`}>
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* Back Button */}
      <Link href="/">
        <button className="absolute top-4 left-4 z-[1000] bg-white/90 hover:bg-white px-4 py-2 rounded-lg shadow-lg font-semibold transition backdrop-blur-sm">
          ← Back to Home
        </button>
      </Link>

      {/* Title */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-md px-6 py-3 rounded-xl shadow-xl">
        <h1 className="text-2xl font-bold text-gray-800">🌦️ Live Global Weather</h1>
        <p className="text-sm text-gray-600 text-center">Real-time weather conditions worldwide</p>
      </div>

      {/* Weather Stats */}
      <div className="absolute top-32 right-4 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-xl">
        <h3 className="font-bold mb-3">Weather Stats</h3>
        <div className="space-y-2 text-sm">
          <div><strong>Cities Tracked:</strong> {weatherData.length}</div>
          <div><strong>Dominant Weather:</strong> {dominantWeather}</div>
          {weatherData.length > 0 && (
            <div>
              <strong>Avg Temperature:</strong>{" "}
              {(weatherData.reduce((sum, c) => sum + c.temperature_2m, 0) / weatherData.length).toFixed(1)}°C
            </div>
          )}
        </div>
        <button
          onClick={fetchWeather}
          className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Credit */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg text-sm">
        by <strong className="text-blue-600">Denin George</strong>
      </div>

      {/* Map */}
      <MapContainer center={[20, 0]} zoom={2} className="h-full w-full" scrollWheelZoom={true}>
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
          attribution='Tiles &copy; Esri — Source: USGS, Esri, Garmin, etc.'
        />


        {weatherData.map(city => (
          <Marker
            key={city.name}
            position={[city.lat, city.lon]}
            icon={
              LRef.current
                ? LRef.current.divIcon({
                  html: `
                      <div class="weather-marker-wrapper">
                        <div class="weather-emoji">${getIcon(city.weather_code, city)}</div>
                        <div class="weather-temp">${Math.round(city.temperature_2m)}°</div>
                      </div>
                    `,
                  className: "custom-weather-marker",
                  iconSize: [60, 60],
                })
                : undefined
            }
          >
            <Tooltip direction="top" offset={[0, -30]} opacity={0.95}>
              <div className="text-center p-2">
                <strong className="text-lg">{city.name}</strong>
                <div className="text-3xl my-2">{getIcon(city.weather_code, city)}</div>
                <div className="text-2xl font-bold text-blue-600">{Math.round(city.temperature_2m)}°C</div>
                <div className="text-sm text-gray-600 mt-1">{getWeatherDescription(city.weather_code)}</div>
                <div className="text-xs text-gray-500 mt-1">💨 Wind: {city.wind_speed_10m} km/h</div>
              </div>
            </Tooltip>
          </Marker>
        ))}
        {/* Night region overlay (semi-transparent) */}
        {nightPolygon.length > 0 && (
          // cast to any to satisfy react-leaflet typings at runtime
          <Polygon
            // @ts-expect-error - runtime positions shape is acceptable
            positions={nightPolygon as any}
            pathOptions={{ fillColor: "#000000", fillOpacity: 0.28, color: "#00000000", weight: 0 }}
          />
        )}
      </MapContainer>

      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-8px) scale(1.1); }
          100% { transform: translateY(0px) scale(1); }
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.8); }
        }

        .custom-weather-marker {
          background: transparent !important;
          border: none !important;
        }

        .weather-marker-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }

        .weather-emoji {
          font-size: 2.5rem;
          animation: float 3s ease-in-out infinite;
          filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
          text-shadow: 0 0 15px rgba(255,255,255,0.6);
        }

        .weather-temp {
          font-size: 0.9rem;
          font-weight: bold;
          background: rgba(255, 255, 255, 0.95);
          padding: 2px 8px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .leaflet-tooltip {
          background: rgba(255, 255, 255, 0.98) !important;
          border: 2px solid rgba(59, 130, 246, 0.3) !important;
          border-radius: 12px !important;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
        }
      `}</style>
    </div>
  );
}
