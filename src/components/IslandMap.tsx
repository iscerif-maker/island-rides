import React from "react";
import { MapPin, Navigation, Store } from "lucide-react";
import { Restaurant } from "../types";

interface IslandMapProps {
  restaurants?: Restaurant[];
  selectedCoords?: { x: number; y: number };
  onSelectCoords?: (coords: { x: number; y: number }) => void;
  driverCoords?: { x: number; y: number };
  targetCoords?: { x: number; y: number };
  interactive?: boolean;
  heightClass?: string;
  showLandmarks?: boolean;
}

export const IslandMap: React.FC<IslandMapProps> = ({
  restaurants = [],
  selectedCoords,
  onSelectCoords,
  driverCoords,
  targetCoords,
  interactive = false,
  heightClass = "h-64",
  showLandmarks = true
}) => {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onSelectCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    onSelectCoords({ x, y });
  };

  return (
    <div
      onClick={handleClick}
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden select-none border border-emerald-900/10 shadow-inner ${
        interactive ? "cursor-crosshair" : "cursor-default"
      }`}
      style={{
        background: "radial-gradient(ellipse at center, #67E8F9 0%, #06B6D4 50%, #0891B2 100%)"
      }}
    >
      {/* Ocean waves svg texture */}
      <svg className="absolute inset-0 w-full h-full opacity-25" xmlns="http://www.w3.org/2000/svg">
        <pattern id="waves" width="40" height="20" patternUnits="userSpaceOnUse">
          <path d="M 0 10 Q 10 5, 20 10 T 40 10" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#waves)" />
      </svg>

      {/* Tropical Island Landmass */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full drop-shadow-md">
        {/* Sand beach perimeter */}
        <path
          d="M 20,25 C 35,10 65,12 80,28 C 92,42 85,70 65,82 C 45,92 25,85 18,65 C 10,48 12,32 20,25 Z"
          fill="#FDE68A"
          stroke="#F59E0B"
          strokeWidth="0.8"
        />
        {/* Lush Green Jungle Interior */}
        <path
          d="M 24,28 C 36,15 62,16 75,30 C 86,42 79,66 61,77 C 43,86 27,78 22,62 C 16,48 18,34 24,28 Z"
          fill="#10B981"
        />
        {/* Dense hill canopy */}
        <path
          d="M 32,32 C 42,22 58,24 66,35 C 74,45 68,62 55,70 C 42,76 32,68 28,55 C 25,43 27,37 32,32 Z"
          fill="#059669"
        />

        {/* Dirt Paths & Trails */}
        <path
          d="M 25,35 Q 38,48 42,52 T 70,30"
          fill="none"
          stroke="#D97706"
          strokeWidth="0.8"
          strokeDasharray="1.5,1.5"
        />
        <path
          d="M 42,52 Q 48,68 55,75"
          fill="none"
          stroke="#D97706"
          strokeWidth="0.8"
          strokeDasharray="1.5,1.5"
        />

        {/* Pier 1 (Koh Touch Port Pier) */}
        <rect x="36" y="47" width="10" height="2.5" fill="#78350F" rx="0.5" transform="rotate(-15 36 47)" />
        {/* Pier 2 (Sok San Pier) */}
        <rect x="30" y="24" width="8" height="2" fill="#78350F" rx="0.5" transform="rotate(30 30 24)" />
      </svg>

      {/* Island Landmarks labels */}
      {showLandmarks && (
        <>
          <div className="absolute top-[12%] left-[45%] text-[9px] font-bold text-emerald-950/70 bg-white/70 px-1.5 py-0.5 rounded-full backdrop-blur-xs pointer-events-none">
            ⛰️ Central Mountain Road
          </div>
          <div className="absolute top-[48%] left-[18%] text-[9px] font-bold text-amber-900/80 bg-amber-100/90 px-1.5 py-0.5 rounded-full pointer-events-none">
            ⚓ Koh Touch Port
          </div>
          <div className="absolute top-[32%] left-[62%] text-[9px] font-bold text-sky-900/80 bg-sky-100/90 px-1.5 py-0.5 rounded-full pointer-events-none">
            🏖️ Long Set 4K Beach
          </div>
          <div className="absolute top-[68%] left-[55%] text-[9px] font-bold text-teal-900/80 bg-teal-100/90 px-1.5 py-0.5 rounded-full pointer-events-none">
            🌅 Sok San Beach
          </div>
        </>
      )}

      {/* Restaurants Pins */}
      {restaurants.map((r) => (
        <div
          key={r.id}
          style={{ left: `${r.mapCoords.x}%`, top: `${r.mapCoords.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 cursor-pointer"
        >
          <div className="bg-white text-neutral-800 p-1 rounded-full shadow-md border border-neutral-200 hover:scale-115 transition-transform flex items-center justify-center">
            <Store className="w-3.5 h-3.5 text-[#D70F64]" />
          </div>
          <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-neutral-900 text-white text-[10px] font-semibold py-0.5 px-1.5 rounded whitespace-nowrap z-20 shadow-lg">
            {r.name}
          </div>
        </div>
      ))}

      {/* Target Destination Line (if driver is moving to destination) */}
      {driverCoords && targetCoords && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <line
            x1={`${driverCoords.x}%`}
            y1={`${driverCoords.y}%`}
            x2={`${targetCoords.x}%`}
            y2={`${targetCoords.y}%`}
            stroke="#D70F64"
            strokeWidth="2.5"
            strokeDasharray="4,4"
            className="animate-pulse"
          />
        </svg>
      )}

      {/* Selected Customer Delivery Pin */}
      {selectedCoords && (
        <div
          style={{ left: `${selectedCoords.x}%`, top: `${selectedCoords.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-full z-20 transition-all pointer-events-none"
        >
          <div className="relative flex flex-col items-center">
            <div className="bg-[#D70F64] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-md mb-0.5 whitespace-nowrap animate-bounce">
              📍 Drop-off Pin
            </div>
            <MapPin className="w-6 h-6 text-[#D70F64] fill-[#D70F64] drop-shadow-md" />
            <div className="w-2.5 h-1 bg-black/30 rounded-full blur-[1px] -mt-0.5" />
          </div>
        </div>
      )}

      {/* Moving Driver Scooter */}
      {driverCoords && (
        <div
          style={{ left: `${driverCoords.x}%`, top: `${driverCoords.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-25 transition-all duration-700 ease-in-out"
        >
          <div className="relative flex items-center justify-center">
            {/* Radar wave */}
            <div className="absolute w-8 h-8 rounded-full bg-[#D70F64]/40 radar-pulse pointer-events-none" />
            <div className="w-7 h-7 bg-[#D70F64] text-white rounded-full shadow-lg flex items-center justify-center border-2 border-white">
              <span className="text-xs">🛵</span>
            </div>
          </div>
        </div>
      )}

      {/* Hint for interactive pin dropping */}
      {interactive && (
        <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-xs text-white text-[10px] px-2 py-1 rounded-md flex items-center gap-1.5 shadow pointer-events-none">
          <Navigation className="w-3 h-3 text-[#D70F64]" />
          <span>Tap island map to drop exact bungalow pin</span>
        </div>
      )}
    </div>
  );
};
