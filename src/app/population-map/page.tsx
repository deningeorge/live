"use client";

import { useState } from "react";
import Link from "next/link";

export default function PopulationHeatmap() {
  // Define the path to your local image
  const STATIC_IMAGE_PATH = "/population-density-map.png"; 

  return (
    <main className="w-screen h-screen relative bg-gray-100 flex flex-col items-center justify-center p-4">
      
      {/* Back Button */}
      <Link href="/">
        <button className="absolute top-4 left-4 z-10 bg-white hover:bg-gray-100 px-4 py-2 rounded-lg shadow-lg font-semibold transition">
          ← Back to Home
        </button>
      </Link>

      {/* Title */}
      <div className="bg-white/90 px-6 py-3 rounded-lg shadow-lg mb-6">
        <h2 className="font-bold text-xl text-gray-800">👥 Global Population Density</h2>
        <p className="text-sm text-gray-600 text-center">
          Worldwide population distribution heat map (Static View)
        </p>
      </div>

      {/* 💡 The Static Image */}
      <div className="relative max-w-6xl w-full h-auto shadow-xl border-4 border-gray-300 rounded-lg overflow-hidden">
        <img
          src={STATIC_IMAGE_PATH}
          alt="World Population Density Heatmap"
          className="w-full h-full object-contain"
        />
      </div>

      {/* Attribution */}
      <div className="mt-4 bg-white/90 px-3 py-2 rounded shadow text-sm">
        Image Source: <strong className="text-cyan-500">Original Data: CIESIN</strong>
      </div>
    </main>
  );
}