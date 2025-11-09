"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Particle system for animated background
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
    }> = [];

    // Create particles
    for (let i = 0; i < 100; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    // Animation loop
    const animate = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, index) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(100, 200, 255, ${particle.opacity})`;
        ctx.fill();

        // Draw connections
        particles.forEach((otherParticle, otherIndex) => {
          if (index === otherIndex) return;
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(100, 200, 255, ${0.1 * (1 - distance / 150)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
          }
        });
      });

      requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <main className="relative min-h-screen bg-black overflow-hidden">
      {/* Animated Background Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-black/50 z-10" />

      {/* Content */}
      <div className="relative z-20 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Logo/Title Section */}
        <div className="text-center mb-12 space-y-4">
          <div className="relative inline-block">
            <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-500 animate-pulse">
              LiveD
            </h1>
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur opacity-25 animate-pulse" />
          </div>
          <p className="text-xl text-gray-400 font-light tracking-wide">
            Real-Time Global Data Visualization
          </p>
          <p className="text-sm text-gray-500">
            Created by <strong className="text-white">Denin George</strong>

          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl">
          {/* Disaster Map Card */}
          <Link href="/disaster-map">
            <div className="group relative bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-red-500 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-red-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10 rounded-2xl transition-all duration-300" />
              <div className="relative">
                <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  🌋
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Disaster Map
                </h3>
                <p className="text-gray-400 text-sm">
                  Track earthquakes, volcanoes, and hurricanes in real-time
                </p>
                <div className="mt-4 flex items-center text-red-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Temperature Map Card */}
          <Link href="/temperature-map">
            <div className="group relative bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-orange-500 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-600/0 to-yellow-600/0 group-hover:from-orange-600/10 group-hover:to-yellow-600/10 rounded-2xl transition-all duration-300" />
              <div className="relative">
                <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  🌡️
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Temperature Map
                </h3>
                <p className="text-gray-400 text-sm">
                  Monitor global temperature variations across major cities
                </p>
                <div className="mt-4 flex items-center text-orange-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Time/Light Map Card */}
          <Link href="/time-light-map">
            <div className="group relative bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-blue-500 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-cyan-600/0 group-hover:from-blue-600/10 group-hover:to-cyan-600/10 rounded-2xl transition-all duration-300" />
              <div className="relative">
                <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  🌓
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Time & Light Map
                </h3>
                <p className="text-gray-400 text-sm">
                  View day/night cycles and local times around the world
                </p>
                <div className="mt-4 flex items-center text-blue-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>
          </Link>

          {/* News Map Card */}
          <Link href="/news">
            <div className="group relative bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-purple-500 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:to-pink-600/10 rounded-2xl transition-all duration-300" />
              <div className="relative">
                <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  📰
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  News Map
                </h3>
                <p className="text-gray-400 text-sm">
                  Access breaking news from regions worldwide
                </p>
                <div className="mt-4 flex items-center text-purple-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

       {/* Footer */}
<div className="mt-16 text-center text-gray-500 text-sm">
  <p>Powered by real-time data APIs • Updated continuously</p>
  <p className="mt-1 text-gray-400">
    © {new Date().getFullYear()} Denin George. All rights reserved.
  </p>
</div>

      </div>
    </main>
  );
}