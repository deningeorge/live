"use client";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";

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

export default function Home() {
  const [earthquakes, setEarthquakes] = useState<any[]>([]);
  const [volcanoes, setVolcanoes] = useState<any[]>([]);
  const [hurricanes, setHurricanes] = useState<any[]>([]);
  
  // Toggle states
  const [showEarthquakes, setShowEarthquakes] = useState(true);
  const [showVolcanoes, setShowVolcanoes] = useState(true);
  const [showHurricanes, setShowHurricanes] = useState(true);
useEffect(() => {
  // Fetch earthquakes directly
  fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson")
    .then(res => res.json())
    .then(data => {
      const events = data.features.map((feature: any) => {
        const coords = feature.geometry.coordinates;
        return {
          type: "earthquake",
          location: feature.properties.place,
          coordinates: [coords[1], coords[0]], // lat, lon
          severity: feature.properties.mag,
          timestamp: feature.properties.time
        };
      });
      setEarthquakes(events);
    })
    .catch(console.error);

  // Fetch volcanoes directly
  fetch("https://eonet.gsfc.nasa.gov/api/v3/events?category=volcanoes&status=open")
    .then(res => res.json())
    .then(data => {
      const volcanoes = data.events
        .filter((event: any) => event.geometry && event.geometry.length > 0)
        .map((event: any) => {
          const coords = event.geometry[0].coordinates;
          return {
            type: "volcano",
            location: event.title,
            coordinates: [coords[1], coords[0]], // lat, lon
            severity: "active",
            timestamp: event.geometry[0].date || ""
          };
        });
      setVolcanoes(volcanoes);
    })
    .catch(console.error);

  // Fetch hurricanes directly
  fetch("https://eonet.gsfc.nasa.gov/api/v3/events?category=severeStorms&status=open")
    .then(res => res.json())
    .then(data => {
      const hurricanes = data.events
        .filter((event: any) => event.geometry && event.geometry.length > 0)
        .map((event: any) => {
          const coords = event.geometry[0].coordinates;
          return {
            type: "hurricane",
            location: event.title,
            coordinates: [coords[1], coords[0]], // lat, lon
            severity: "active",
            timestamp: event.geometry[0].date || ""
          };
        });
      setHurricanes(hurricanes);
    })
    .catch(console.error);
}, []);

  const getEarthquakeStyle = (magnitude: number) => {
    let color = "#00ff00";
    let radius = 5;

    if (magnitude >= 7) {
      color = "#8b0000";
      radius = 20;
    } else if (magnitude >= 6) {
      color = "#ff0000";
      radius = 15;
    } else if (magnitude >= 5) {
      color = "#ff6600";
      radius = 12;
    } else if (magnitude >= 4) {
      color = "#ffaa00";
      radius = 10;
    } else if (magnitude >= 3) {
      color = "#ffff00";
      radius = 8;
    }

    return { color, radius };
  };

  return (
    <main className="w-screen h-screen relative">
      {/* Toggle Controls */}
      <div className="absolute top-8 left-4 z-[1000] bg-white p-3 rounded-lg shadow-lg space-y-2">
        <h3 className="font-bold text-sm mb-2">Show/Hide Layers</h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showEarthquakes}
            onChange={(e) => setShowEarthquakes(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm">🌍 Earthquakes ({earthquakes.length})</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showVolcanoes}
            onChange={(e) => setShowVolcanoes(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm">🌋 Volcanoes ({volcanoes.length})</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showHurricanes}
            onChange={(e) => setShowHurricanes(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm">🌀 Hurricanes ({hurricanes.length})</span>
        </label>
      </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 z-[1000] bg-white p-4 rounded-lg shadow-lg">
        <h3 className="font-bold mb-2">Legend</h3>
        
        {/* Earthquake Legend */}
        <div className="mb-3">
          <h4 className="text-sm font-semibold mb-1">🌍 Earthquakes</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[#8b0000]"></div>
              <span>7.0+ Major</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff0000]"></div>
              <span>6.0-6.9 Strong</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff6600]"></div>
              <span>5.0-5.9 Moderate</span>
            </div>
          </div>
        </div>

        {/* Volcano Legend */}
        <div className="mb-3">
          <h4 className="text-sm font-semibold mb-1">🌋 Volcanoes</h4>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-4 h-4 rounded-full bg-[#ff4500]"></div>
            <span>Active</span>
          </div>
        </div>

        {/* Hurricane Legend */}
        <div>
          <h4 className="text-sm font-semibold mb-1">🌀 Hurricanes</h4>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-4 h-4 rounded-full bg-[#1e90ff]"></div>
            <span>Active Storm</span>
          </div>
        </div>
      </div>

      {/* Credit */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 px-3 py-2 rounded shadow text-sm">
        by <strong>Denin George</strong>
      </div>

// @ts-ignore
<MapContainer
  center={[20, 0]}
  zoom={2}
  style={{ height: "100%", width: "100%" }}
>



        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap"
        />
        
        {/* Earthquakes */}
        {showEarthquakes && earthquakes.map((ev, idx) => {
          const style = getEarthquakeStyle(ev.severity);
          return (
            <CircleMarker
              key={`eq-${idx}`}
              center={ev.coordinates}
              radius={style.radius}
              pathOptions={{
                fillColor: style.color,
                fillOpacity: 0.6,
                color: style.color,
                weight: 2,
                opacity: 0.8
              }}
            >
              <Popup>
                <div className="font-sans">
                  <strong className="text-lg">🌍 EARTHQUAKE</strong>
                  <br />
                  <span className="text-gray-700">{ev.location}</span>
                  <br />
                  <span className="font-bold text-red-600">
                    Magnitude: {ev.severity}
                  </span>
                  <br />
                  <span className="text-sm text-gray-500">
                    {new Date(ev.timestamp).toLocaleString()}
                  </span>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Volcanoes */}
        {showVolcanoes && volcanoes.map((volcano, idx) => (
          <CircleMarker
            key={`volcano-${idx}`}
            center={volcano.coordinates}
            radius={12}
            pathOptions={{
              fillColor: "#ff4500",
              fillOpacity: 0.7,
              color: "#8b0000",
              weight: 2,
              opacity: 0.9
            }}
          >
            <Popup>
              <div className="font-sans">
                <strong className="text-lg">🌋 VOLCANO</strong>
                <br />
                <span className="text-gray-700">{volcano.location}</span>
                <br />
                <span className="font-bold text-orange-600">
                  Status: {volcano.severity}
                </span>
                <br />
                <span className="text-sm text-gray-500">
                  {volcano.timestamp ? new Date(volcano.timestamp).toLocaleString() : 'Active'}
                </span>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Hurricanes */}
        {showHurricanes && hurricanes.map((hurricane, idx) => (
          <CircleMarker
            key={`hurricane-${idx}`}
            center={hurricane.coordinates}
            radius={15}
            pathOptions={{
              fillColor: "#1e90ff",
              fillOpacity: 0.6,
              color: "#0047ab",
              weight: 2,
              opacity: 0.8
            }}
          >
            <Popup>
              <div className="font-sans">
                <strong className="text-lg">🌀 HURRICANE/STORM</strong>
                <br />
                <span className="text-gray-700">{hurricane.location}</span>
                <br />
                <span className="font-bold text-blue-600">
                  Status: {hurricane.severity}
                </span>
                <br />
                <span className="text-sm text-gray-500">
                  {hurricane.timestamp ? new Date(hurricane.timestamp).toLocaleString() : 'Active'}
                </span>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </main>
  );
}