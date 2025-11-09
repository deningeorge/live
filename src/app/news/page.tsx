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

interface NewsArticle {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
}

export default function NewsMap() {
  const [selectedRegion, setSelectedRegion] = useState<string>("Global");
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // News regions with coordinates and RSS feeds
  const newsRegions = [
    {
      name: "Global",
      lat: 20,
      lon: 0,
      color: "#3b82f6",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/rss.xml",
      ]
    },
    {
      name: "United States",
      lat: 37.0902,
      lon: -95.7129,
      color: "#ef4444",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml",
      ]
    },
    {
      name: "United Kingdom",
      lat: 55.3781,
      lon: -3.4360,
      color: "#8b5cf6",
      feeds: [
        "https://feeds.bbci.co.uk/news/uk/rss.xml",
      ]
    },
    {
      name: "Europe",
      lat: 50.8503,
      lon: 4.3517,
      color: "#10b981",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/europe/rss.xml",
      ]
    },
    {
      name: "Asia",
      lat: 34.0479,
      lon: 100.6197,
      color: "#f59e0b",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/asia/rss.xml",
      ]
    },
    {
      name: "Middle East",
      lat: 29.2985,
      lon: 42.5510,
      color: "#ec4899",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/middle_east/rss.xml",
      ]
    },
    {
      name: "Africa",
      lat: -8.7832,
      lon: 34.5085,
      color: "#06b6d4",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/africa/rss.xml",
      ]
    },
    {
      name: "Latin America",
      lat: -14.2350,
      lon: -51.9253,
      color: "#84cc16",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/latin_america/rss.xml",
      ]
    },
    {
      name: "Australia",
      lat: -25.2744,
      lon: 133.7751,
      color: "#f97316",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/australia/rss.xml",
      ]
    },
    {
      name: "India",
      lat: 20.5937,
      lon: 78.9629,
      color: "#14b8a6",
      feeds: [
        "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml",
      ]
    },
  ];

  useEffect(() => {
    fetchNews("Global");
  }, []);

  const fetchNews = async (regionName: string) => {
    setLoading(true);
    setSelectedRegion(regionName);
    setSidebarOpen(true);

    const region = newsRegions.find(r => r.name === regionName);
    if (!region) return;

    try {
      const allArticles: NewsArticle[] = [];

      for (const feedUrl of region.feeds) {
        // Use RSS2JSON API to parse RSS feeds (free, no key needed)
        const response = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`
        );
        const data = await response.json();

        if (data.status === "ok") {
          const articles = data.items.slice(0, 10).map((item: any) => ({
            title: item.title,
            link: item.link,
            description: item.description?.replace(/<[^>]*>/g, "").slice(0, 200) + "..." || "No description",
            pubDate: new Date(item.pubDate).toLocaleString(),
            source: data.feed.title || "BBC News"
          }));
          allArticles.push(...articles);
        }
      }

      setNews(allArticles.slice(0, 15)); // Limit to 15 articles
    } catch (error) {
      console.error("Error fetching news:", error);
      setNews([]);
    }

    setLoading(false);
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
        <h1 className="text-2xl font-bold text-gray-800">📰 World News Map</h1>
        <p className="text-sm text-gray-600 text-center">Click any region to see latest news</p>
      </div>

      {/* Legend */}
      <div className="absolute top-32 right-4 z-[1000] bg-white p-4 rounded-lg shadow-lg max-h-[70vh] overflow-y-auto">
        <h3 className="font-bold mb-3">News Regions</h3>
        <div className="space-y-2 text-sm">
          {newsRegions.map((region) => (
            <button
              key={region.name}
              onClick={() => fetchNews(region.name)}
              className={`flex items-center gap-2 w-full text-left p-2 rounded hover:bg-gray-100 transition ${
                selectedRegion === region.name ? "bg-blue-50 border-2 border-blue-500" : ""
              }`}
            >
              <div 
                className="w-4 h-4 rounded-full flex-shrink-0" 
                style={{ backgroundColor: region.color }}
              ></div>
              <span className="font-medium">{region.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* News Sidebar */}
      {sidebarOpen && (
        <div className="absolute top-0 left-0 h-full w-96 bg-white shadow-2xl z-[999] overflow-y-auto">
          {/* Sidebar Header */}
          <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold">{selectedRegion} News</h2>
              <p className="text-sm text-gray-600">{news.length} articles</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-2xl hover:bg-gray-100 w-8 h-8 rounded flex items-center justify-center"
            >
              ×
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading news...</p>
            </div>
          )}

          {/* News Articles */}
          {!loading && (
            <div className="p-4 space-y-4">
              {news.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No news available for this region</p>
              ) : (
                news.map((article, idx) => (
                  <div
                    key={idx}
                    className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                    onClick={() => window.open(article.link, "_blank")}
                  >
                    <h3 className="font-bold text-lg mb-2 hover:text-blue-600 line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                      {article.description}
                    </p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span className="font-medium">{article.source}</span>
                      <span>{article.pubDate}</span>
                    </div>
                    <div className="mt-2">
                      <span className="text-blue-600 text-sm hover:underline">
                        Read more →
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Refresh Button */}
          <div className="sticky bottom-0 bg-white border-t p-4">
            <button
              onClick={() => fetchNews(selectedRegion)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              🔄 Refresh News
            </button>
          </div>
        </div>
      )}

      {/* Credit */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 px-3 py-2 rounded shadow text-sm">
        by <strong>Denin George</strong>
      </div>

      {/* Map */}
      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap"
        />

        {/* Region Markers */}
        {newsRegions.map((region, idx) => (
          <CircleMarker
            key={idx}
            center={[region.lat, region.lon]}
            radius={15}
            pathOptions={{
              fillColor: region.color,
              fillOpacity: 0.7,
              color: region.color,
              weight: 3,
              opacity: 1,
            }}
            eventHandlers={{
              click: () => fetchNews(region.name),
            }}
          >
            <Popup>
              <div className="font-sans text-center">
                <strong className="text-lg">📰 {region.name}</strong>
                <br />
                <button
                  onClick={() => fetchNews(region.name)}
                  className="mt-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold transition"
                >
                  View News
                </button>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </main>
  );
}