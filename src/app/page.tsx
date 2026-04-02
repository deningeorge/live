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

  const cards = [
    {
      href: "/flight-map",
      emoji: "✈️",
      title: "Live Flight Map",
      description: "Track live global flights in real-time",
      color: "emerald",
      hoverBorder: "hover:border-emerald-500",
      hoverShadow: "hover:shadow-emerald-500/20",
      gradient: "from-emerald-600/0 to-teal-600/0 group-hover:from-emerald-600/10 group-hover:to-teal-600/10",
      textColor: "text-emerald-400"
    },
    {
      href: "/disaster-map",
      emoji: "🌋",
      title: "Disaster Map",
      description: "Track earthquakes, volcanoes, and hurricanes in real-time",
      color: "red",
      hoverBorder: "hover:border-red-500",
      hoverShadow: "hover:shadow-red-500/20",
      gradient: "from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10",
      textColor: "text-red-400"
    },
    {
      href: "/temperature-map",
      emoji: "🌡️",
      title: "Temperature Map",
      description: "Monitor global temperature variations across major cities",
      color: "orange",
      hoverBorder: "hover:border-orange-500",
      hoverShadow: "hover:shadow-orange-500/20",
      gradient: "from-orange-600/0 to-yellow-600/0 group-hover:from-orange-600/10 group-hover:to-yellow-600/10",
      textColor: "text-orange-400"
    },
    {
      href: "/time-light-map",
      emoji: "🌓",
      title: "Time & Light Map",
      description: "View day/night cycles and local times around the world",
      color: "blue",
      hoverBorder: "hover:border-blue-500",
      hoverShadow: "hover:shadow-blue-500/20",
      gradient: "from-blue-600/0 to-cyan-600/0 group-hover:from-blue-600/10 group-hover:to-cyan-600/10",
      textColor: "text-blue-400"
    },
    {
      href: "/news",
      emoji: "📰",
      title: "News Map",
      description: "Access breaking news from regions worldwide",
      color: "purple",
      hoverBorder: "hover:border-purple-500",
      hoverShadow: "hover:shadow-purple-500/20",
      gradient: "from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:to-pink-600/10",
      textColor: "text-purple-400"
    },
    {
      href: "/live-weather-map",
      emoji: "☁️",
      title: "Live Weather Map",
      description: "Watch real-time rain, clouds, and sunlight animations worldwide",
      color: "cyan",
      hoverBorder: "hover:border-cyan-500",
      hoverShadow: "hover:shadow-cyan-500/20",
      gradient: "from-cyan-600/0 to-blue-600/0 group-hover:from-cyan-600/10 group-hover:to-blue-600/10",
      textColor: "text-cyan-400"
    },
    {
      href: "/population-map",
      emoji: "👥",
      title: "Population Density",
      description: "Explore global population clusters and density levels",
      color: "red",
      hoverBorder: "hover:border-red-500",
      hoverShadow: "hover:shadow-red-500/20",
      gradient: "from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10",
      textColor: "text-red-400"
    },
    {
      href: "/festival-map",
      emoji: "🎉",
      title: "Festival Map",
      description: "See upcoming global celebrations and festivals around the world",
      color: "pink",
      hoverBorder: "hover:border-pink-500",
      hoverShadow: "hover:shadow-pink-500/20",
      gradient: "from-pink-600/0 to-yellow-600/0 group-hover:from-pink-600/10 group-hover:to-yellow-600/10",
      textColor: "text-pink-400"
    },
    
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `
      }} />
      
      <main className="relative min-h-screen bg-black overflow-hidden">
        {/* Animated Background Canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 z-0" />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-black/50 z-10" />

        {/* Content */}
        <div className="relative z-20 min-h-screen flex flex-col items-center justify-center px-4 py-12">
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
              by <strong className="text-white">Denin George</strong>
            </p>

            <p className="text-xs text-gray-500 mt-2 italic md:hidden">
              💡 Best viewed on a computer — currently optimized for larger screens.
            </p>
          </div>

          {/* Netflix-style Carousel */}
          <div className="relative w-full max-w-7xl mx-auto px-12">
            {/* Left Scroll Button */}
            <button
              onClick={() => {
                const container = document.getElementById("card-carousel");
                if (container) {
                  const cardWidth = container.querySelector('.card-item')?.clientWidth || 0;
                  const gap = 24;
                  const scrollAmount = (cardWidth + gap) * 4;
                  container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
                }
              }}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-30 bg-black/70 hover:bg-black/90 text-white p-4 rounded-full shadow-xl transition-all hover:scale-110"
              aria-label="Scroll left"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Scrollable Container */}
            <div
              id="card-carousel"
              className="overflow-x-auto scroll-smooth scrollbar-hide"
              style={{
                scrollSnapType: 'x mandatory',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <div className="flex gap-6 pb-6">
                {cards.map((card, index) => (
                  <Link 
                    key={index} 
                    href={card.href}
                    className="card-item flex-shrink-0 w-[calc(25%-18px)] min-w-[280px] snap-start"
                    style={{ scrollSnapAlign: 'start' }}
                  >
                    <div className={`h-full group relative bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 ${card.hoverBorder} transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${card.hoverShadow} cursor-pointer`}>
                      <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} rounded-2xl transition-all duration-300`} />
                      <div className="relative">
                        <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                          {card.emoji}
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">
                          {card.title}
                        </h3>
                        <p className="text-gray-400 text-sm line-clamp-3">
                          {card.description}
                        </p>
                        <div className={`mt-4 flex items-center ${card.textColor} font-semibold opacity-0 group-hover:opacity-100 transition-opacity`}>
                          <span>Explore</span>
                          <span className="ml-2">→</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Scroll Button */}
            <button
              onClick={() => {
                const container = document.getElementById("card-carousel");
                if (container) {
                  const cardWidth = container.querySelector('.card-item')?.clientWidth || 0;
                  const gap = 24;
                  const scrollAmount = (cardWidth + gap) * 4;
                  container.scrollBy({ left: scrollAmount, behavior: "smooth" });
                }
              }}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-30 bg-black/70 hover:bg-black/90 text-white p-4 rounded-full shadow-xl transition-all hover:scale-110"
              aria-label="Scroll right"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Footer */}
          <div className="mt-16 text-center text-gray-500 text-sm">
            <p>Powered by real-time data  • Updated continuously</p>
            <p className="mt-1 text-gray-400">
              © {new Date().getFullYear()} Denin George. All rights reserved.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}