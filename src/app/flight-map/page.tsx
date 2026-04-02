"use client";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import { useEffect, useState, useCallback, FormEvent } from "react";
import Link from "next/link";
import React from "react";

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
const Popup = dynamic(
  () => import("react-leaflet").then(mod => mod.Popup),
  { ssr: false }
);

interface FlightData {
  icao24: string;
  callsign: string;
  origin_country: string;
  longitude: number;
  latitude: number;
  altitude: number;
  velocity: number; // m/s
  true_track: number; // heading
}

export default function FlightMap() {
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [mounted, setMounted] = useState(false);
  const [bounds, setBounds] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);
  const [mapRef, setMapRef] = useState<any>(null);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [savedPassword, setSavedPassword] = useState("");

  useEffect(() => {
    // Check if session storage has the password so user doesn't have to retype on refresh
    const storedPass = sessionStorage.getItem('flight_map_pass');
    if (storedPass) {
      setSavedPassword(storedPass);
      setIsAuthenticated(true);
    }
    setMounted(true);
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!passwordInput) return;
    setSavedPassword(passwordInput);
    sessionStorage.setItem('flight_map_pass', passwordInput);
    setIsAuthenticated(true);
    setAuthError("");
  };

  useEffect(() => {
    if (!mapRef || !isAuthenticated) return;
    const updateBounds = () => setBounds(mapRef.getBounds());
    mapRef.on('moveend', updateBounds);
    mapRef.on('zoomend', updateBounds);
    updateBounds(); // initial call
    return () => {
      mapRef.off('moveend', updateBounds);
      mapRef.off('zoomend', updateBounds);
    };
  }, [mapRef, isAuthenticated]);

  const fetchFlights = useCallback(async () => {
    if (!bounds || !isAuthenticated) return;
    
    const lamin = bounds.getSouthWest().lat;
    const lomin = bounds.getSouthWest().lng;
    const lamax = bounds.getNorthEast().lat;
    const lomax = bounds.getNorthEast().lng;
    
    setLoading(true);
    try {
      const resp = await fetch(`/api/flights?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`, {
        headers: {
          'Authorization': `Bearer ${savedPassword}`
        }
      });
      
      if (resp.status === 401) {
        setIsAuthenticated(false);
        setAuthError("Incorrect password. Access denied.");
        sessionStorage.removeItem('flight_map_pass');
        setLoading(false);
        return;
      }
      
      if (!resp.ok) {
        if (resp.status === 429) {
            throw new Error("API Rate Limit exceeded (OpenSky Network max 400 free requests/day).");
        }
        throw new Error("Failed to fetch live flight data.");
      }
      const data = await resp.json();
      
      if (data && data.states) {
        const parsed: FlightData[] = data.states.map((state: any) => ({
          icao24: state[0],
          callsign: state[1] ? state[1].trim() : "Unknown",
          origin_country: state[2],
          longitude: state[5],
          latitude: state[6],
          altitude: state[7],
          velocity: state[9],
          true_track: state[10],
        })).filter((f: FlightData) => f.longitude !== null && f.latitude !== null);
        
        setFlights(parsed.slice(0, 1000));
        setError(null);
      } else {
        setFlights([]);
      }
      setLastUpdate(new Date());
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to fetch flight data.");
    } finally {
      setLoading(false);
    }
  }, [bounds, isAuthenticated, savedPassword]);

  useEffect(() => {
    if (bounds && isAuthenticated) {
      fetchFlights();
      const interval = setInterval(() => {
        fetchFlights();
      }, 20000);
      return () => clearInterval(interval);
    }
  }, [bounds, fetchFlights, isAuthenticated]);

  const createPlaneIcon = useCallback((heading: number) => {
    const L = require("leaflet");
    return L.divIcon({
      html: `<div style="transform: rotate(${heading - 45}deg); font-size: 20px; text-align: center; line-height: 20px; color: #10b981; filter: drop-shadow(0 0 2px rgba(0,0,0,0.9)); margin-top: -10px; margin-left: -10px; pointer-events: none;">✈</div>`,
      className: 'plane-icon',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  }, []);

  if (!mounted) return (
    <div className="w-screen h-screen bg-black flex items-center justify-center text-white text-xl">
      Loading Flight Map...
    </div>
  );

  if (!isAuthenticated) {
    return (
      <main className="w-screen h-screen bg-gray-900 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-black to-black z-0" />
        
        <Link href="/">
          <button className="absolute top-4 left-4 z-50 text-gray-400 hover:text-white transition">
            ← Back to Home
          </button>
        </Link>
        
        <div className="relative z-10 w-full max-w-md bg-black/60 backdrop-blur-xl border border-gray-800 p-8 rounded-2xl shadow-2xl">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">✈️</div>
            <h1 className="text-2xl font-bold text-white mb-2">Restricted Area</h1>
            <p className="text-sm text-emerald-400">Please enter the master password to view live flight data.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password..."
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
                autoFocus
              />
            </div>
            {authError && (
              <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 p-2 rounded">
                {authError}
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
            >
              Access System
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="w-screen h-screen relative bg-black">
      <Link href="/">
        <button className="absolute top-4 left-4 z-[1000] bg-white hover:bg-gray-100 px-4 py-2 rounded-lg shadow-lg font-semibold transition">
          ← Back to Home
        </button>
      </Link>

      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white/95 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-800">✈️ Live Flight Map</h1>
        {loading && <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>}
      </div>

      <div className="absolute bottom-6 left-4 z-[1000] bg-white/95 p-4 rounded-lg shadow-lg max-w-sm">
        <h3 className="font-bold mb-2">Flight Statistics (Visible)</h3>
        {error && (
            <div className="bg-red-100 text-red-700 p-2 rounded text-xs mb-2">
                {error}
            </div>
        )}
        <div className="text-sm space-y-1">
          <div>
            <strong>Visible Flights:</strong> {flights.length} {flights.length >= 1000 && "(Max Render Limit)"}
          </div>
          <div>
            <strong>Last Updated:</strong> {lastUpdate.toLocaleTimeString()}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Real-time data provided by OpenSky Network. Auto-updates every 20s. Drag the map to fetch flights in new bounds.
          </p>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 px-3 py-2 rounded shadow text-sm flex gap-2 items-center">
        <span>by <strong>Denin George</strong></span>
        <span className="text-emerald-600 font-bold ml-2 text-xs border border-emerald-600 px-1 rounded">SECURE</span>
      </div>

      {/* @ts-ignore */}
      <MapContainer
        ref={setMapRef}
        center={[40.7128, -74.0060]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
        minZoom={3}
      >
        {/* @ts-ignore */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors &copy; <a href='https://carto.com/attributions'>CARTO</a>"
        />

        {flights.map((flight) => (
          /* @ts-ignore */
          <Marker
            key={flight.icao24}
            position={[flight.latitude, flight.longitude]}
            icon={createPlaneIcon(flight.true_track || 0)}
          >
            {/* @ts-ignore */}
            <Popup>
              <div className="font-sans text-sm min-w-[200px]">
                <strong className="text-lg text-emerald-600 pb-1 border-b block mb-2">{flight.callsign && flight.callsign !== "Unknown" ? flight.callsign : flight.icao24.toUpperCase()}</strong>
                <div><strong>Origin:</strong> {flight.origin_country}</div>
                <div><strong>Altitude:</strong> {flight.altitude ? Math.round(flight.altitude) + ' m' : 'N/A'}</div>
                <div><strong>Speed:</strong> {flight.velocity ? Math.round(flight.velocity * 3.6) + ' km/h' : 'N/A'}</div>
                <div><strong>Heading:</strong> {flight.true_track ? Math.round(flight.true_track) + '°' : 'N/A'}</div>
                <div className="mt-2 text-xs text-gray-400">ICAO24 HEX: {flight.icao24.toUpperCase()}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </main>
  );
}
