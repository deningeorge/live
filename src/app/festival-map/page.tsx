"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import React from "react";

// Dynamically load react-leaflet components (client only)
const MapContainer = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(m => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(m => m.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(m => m.Popup), { ssr: false });

export default function FestivalMap() {
  const [festivals, setFestivals] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [filterMode, setFilterMode] = useState<"upcoming" | "all">("all");

  const allFestivals = [
    // ✨ Global / Major
    {
      name: "Christmas",
      date: "2026-12-25",
      locations: [
        { city: "New York", lat: 40.7128, lng: -74.006 },
        { city: "Paris", lat: 48.8566, lng: 2.3522 },
      ],
      emoji: "🎄",
    },
    {
      name: "New Year’s Eve",
      date: "2026-12-31",
      locations: [
        { city: "Sydney", lat: -33.8688, lng: 151.2093 },
        { city: "London", lat: 51.5074, lng: -0.1278 },
        { city: "Dubai", lat: 25.2048, lng: 55.2708 },
      ],
      emoji: "🎆",
    },

    // 🇺🇸 North America
    {
      name: "Coachella",
      date: "2026-04-10",
      locations: [{ city: "Indio, CA", lat: 33.7206, lng: -116.2156 }],
      emoji: "🎡",
    },
    {
      name: "Burning Man",
      date: "2026-08-30",
      locations: [{ city: "Black Rock City", lat: 40.7864, lng: -119.2065 }],
      emoji: "🔥",
    },
    {
      name: "Day of the Dead",
      date: "2026-11-01",
      locations: [{ city: "Mexico City", lat: 19.4326, lng: -99.1332 }],
      emoji: "💀",
    },
    {
      name: "Calgary Stampede",
      date: "2026-07-03",
      locations: [{ city: "Calgary", lat: 51.0447, lng: -114.0719 }],
      emoji: "🤠",
    },

    // 🇪🇺 Europe
    {
      name: "Glastonbury Festival",
      date: "2026-06-24",
      locations: [{ city: "Pilton, UK", lat: 51.1558, lng: -2.5856 }],
      emoji: "⛺",
    },
    {
      name: "Tomorrowland",
      date: "2026-07-17",
      locations: [{ city: "Boom, Belgium", lat: 51.0880, lng: 4.3823 }],
      emoji: "🎶",
    },
    {
      name: "Oktoberfest",
      date: "2026-09-19",
      locations: [{ city: "Munich", lat: 48.1351, lng: 11.582 }],
      emoji: "🍺",
    },
    {
      name: "La Tomatina",
      date: "2026-08-26",
      locations: [{ city: "Buñol", lat: 39.4183, lng: -0.7897 }],
      emoji: "🍅",
    },
    {
      name: "Cannes Film Festival",
      date: "2026-05-12",
      locations: [{ city: "Cannes", lat: 43.5528, lng: 7.0174 }],
      emoji: "🎬",
    },

    // 🇧🇷 South America
    {
      name: "Rio Carnival",
      date: "2026-02-13",
      locations: [{ city: "Rio de Janeiro", lat: -22.9068, lng: -43.1729 }],
      emoji: "🎉",
    },
    {
      name: "Inti Raymi",
      date: "2026-06-24",
      locations: [{ city: "Cusco", lat: -13.532, lng: -71.9675 }],
      emoji: "☀️",
    },

    // 🇮🇳 Asia
    {
      name: "Songkran (Thai New Year)",
      date: "2026-04-13",
      locations: [{ city: "Bangkok", lat: 13.7563, lng: 100.5018 }],
      emoji: "🔫",
    },
    {
      name: "Holi",
      date: "2026-03-03",
      locations: [{ city: "Vrindavan", lat: 27.57, lng: 77.7 }],
      emoji: "🌈",
    },
    {
      name: "Diwali",
      date: "2026-11-08",
      locations: [{ city: "New Delhi", lat: 28.6139, lng: 77.209 }],
      emoji: "🪔",
    },
    {
      name: "Cherry Blossom Festival",
      date: "2026-03-25",
      locations: [{ city: "Kyoto", lat: 35.0116, lng: 135.7681 }],
      emoji: "🌸",
    },

    // 🌍 Africa
    {
      name: "Lake of Stars",
      date: "2026-09-20",
      locations: [{ city: "Mangochi", lat: -14.478, lng: 35.2642 }],
      emoji: "✨",
    },
  ];

  useEffect(() => {
    setIsClient(true);
    updateFestivals(filterMode);
  }, [filterMode]);

  const updateFestivals = (mode: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let displayList = allFestivals;

    if (mode === "upcoming") {
      const cutoff = new Date(today);
      cutoff.setDate(today.getDate() + 90); // Next 90 days
      displayList = allFestivals.filter(fest => {
        const festDate = new Date(fest.date);
        return festDate >= today && festDate <= cutoff;
      });
    }

    // Sort by date closest to today
    displayList.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    setFestivals(displayList);
  }

  const createIcon = (emoji: string) => {
    if (typeof window === "undefined") return undefined;
    const L = require("leaflet");
    return L.divIcon({
      className: "custom-festival-icon",
      html: `<div class="festival-marker">${emoji}</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
    });
  };

  if (!isClient) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-b from-black via-purple-900 to-indigo-900 text-white">
        Loading festive map...
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-black via-purple-900 to-indigo-900 overflow-hidden">
      {/* Back Button */}
      <Link href="/">
        <button className="absolute top-4 left-4 z-[1000] bg-white hover:bg-gray-100 px-4 py-2 rounded-lg shadow-lg font-semibold transition">
          ← Back to Home
        </button>
      </Link>

      {/* Title overlay */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-sm px-6 py-3 rounded-xl shadow-lg text-center flex flex-col items-center gap-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">🎉 Global Festival Map 🎊</h1>
        <div className="flex bg-gray-200 rounded-full p-1 mt-1">
          <button 
            onClick={() => setFilterMode("all")}
            className={`px-4 py-1 text-xs font-bold rounded-full transition ${filterMode === 'all' ? 'bg-purple-600 text-white shadow' : 'text-gray-600 hover:bg-gray-300'}`}
          >
            All Festivals 2026
          </button>
          <button 
            onClick={() => setFilterMode("upcoming")}
            className={`px-4 py-1 text-xs font-bold rounded-full transition ${filterMode === 'upcoming' ? 'bg-purple-600 text-white shadow' : 'text-gray-600 hover:bg-gray-300'}`}
          >
            Upcoming (90 days)
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-32 right-4 z-[1000] bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg max-h-[70vh] overflow-y-auto min-w-[250px]">
        <h3 className="font-bold mb-3">{filterMode === 'all' ? 'Festivals 2026' : 'Upcoming Festivals'}</h3>
        {festivals.length > 0 ? (
          <div className="space-y-3 text-sm">
            {festivals.map((fest, idx) => {
              const isPast = new Date(fest.date) < new Date();
              return (
                <div key={idx} className={`flex items-center gap-3 ${isPast ? 'opacity-50 grayscale' : ''}`}>
                  <span className="text-2xl">{fest.emoji}</span>
                  <div>
                    <div className="font-semibold">{fest.name}</div>
                    <div className="text-xs text-gray-600">
                      {new Date(fest.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {isPast && " (Past)"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-sm text-gray-500 py-4 text-center">No festivals found in this time frame.</div>
        )}
      </div>

      {/* Credit */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 px-3 py-2 rounded shadow text-sm">
        by <strong className="text-purple-600">Denin George</strong>
      </div>

      {/* @ts-ignore */}
      <MapContainer center={[20, 0]} zoom={2} className="h-full w-full" style={{ zIndex: 0 }} worldCopyJump={true}>
        {/* @ts-ignore */}
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />

        {festivals.flatMap((fest, fi) =>
          fest.locations.map((loc: any, li: number) => {
            const isPast = new Date(fest.date) < new Date();
            const icon = createIcon(fest.emoji);
            if (!icon) return null;
            return (
              /* @ts-ignore */
              <Marker key={`${fi}-${li}`} position={[loc.lat, loc.lng]} icon={icon}>
                {/* @ts-ignore */}
                <Popup>
                  <div className="text-center p-2 min-w-[150px]">
                    <div className="text-4xl mb-2">{fest.emoji}</div>
                    <strong className="text-lg">{fest.name}</strong>
                    <br />
                    <span className="text-gray-700 font-semibold">{loc.city}</span>
                    <br />
                    <span className={`text-sm ${isPast ? 'text-red-500 font-bold' : 'text-green-600 font-bold'}`}>
                      {new Date(fest.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                      {isPast && " (Completed)"}
                    </span>
                  </div>
                </Popup>
              </Marker>
            );
          })
        )}
      </MapContainer>

      <style jsx global>{`
        .festival-marker {
          font-size: 32px;
          text-align: center;
          animation: bounce 2s ease-in-out infinite;
          filter: drop-shadow(0 0 8px rgba(128, 90, 213, 0.6));
          text-shadow: 0 0 10px rgba(0,0,0,0.2);
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        .custom-festival-icon {
          background: transparent !important;
          border: none !important;
        }

        .leaflet-popup-content-wrapper {
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
