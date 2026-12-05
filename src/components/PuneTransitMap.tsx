import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Sparkles, TrainFront } from 'lucide-react';
import { AutoVehicle, NodalPoint, RouteOptionId } from '../types';
import { getEffectiveMapsKey, loadGoogleMapsScript } from '../services/mapsService';

interface PuneTransitMapProps {
  source: string;
  destination: string;
  nodalPoints: NodalPoint[];
  autos: AutoVehicle[];
  selectedRouteId: RouteOptionId;
  routesPlanned: boolean;
  runtimeMapsKey?: string;
}

export const PuneTransitMap: React.FC<PuneTransitMapProps> = ({
  source,
  destination,
  nodalPoints,
  autos,
  selectedRouteId,
  routesPlanned,
  runtimeMapsKey,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [selectedPin, setSelectedPin] = useState<string>(nodalPoints[0]?.name || 'Wakad Chowk Nodal Point');
  const hasApiKey = Boolean(getEffectiveMapsKey(runtimeMapsKey));

  useEffect(() => {
    let active = true;
    if (!hasApiKey) {
      setMapsLoaded(false);
      return;
    }

    loadGoogleMapsScript(runtimeMapsKey).then((ok) => {
      if (!active || !ok || !mapContainerRef.current || !window.google?.maps) return;
      try {
        const map = new window.google.maps.Map(mapContainerRef.current, {
          center: { lat: 18.563, lng: 73.803 },
          zoom: 12,
          disableDefaultUI: true,
          zoomControl: true,
        });

        nodalPoints.forEach((np) => {
          new window.google!.maps!.Marker({
            position: { lat: np.coordinates.lat, lng: np.coordinates.lng },
            map,
            title: `${np.name} (${np.activeAutos} autos)`,
          });
        });

        const pathCoords = nodalPoints.map((np) => ({
          lat: np.coordinates.lat,
          lng: np.coordinates.lng,
        }));

        new window.google.maps.Polyline({
          path: pathCoords,
          geodesic: true,
          strokeColor: selectedRouteId === 'C' ? '#F59E0B' : '#1A73E8',
          strokeOpacity: 0.9,
          strokeWeight: 4,
          map,
        });

        setMapsLoaded(true);
      } catch {
        setMapsLoaded(false);
      }
    });

    return () => {
      active = false;
    };
  }, [hasApiKey, runtimeMapsKey, nodalPoints, selectedRouteId]);

  const routeColor =
    selectedRouteId === 'A'
      ? '#1A73E8'
      : selectedRouteId === 'B'
      ? '#1E8E3E'
      : '#EA8600';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Navigation className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Pune Corridor Live Map
            </p>
            <p className="text-[11px] text-slate-500">
              {source.split(',')[0]} → {destination.split(',')[0]}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            mapsLoaded
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          <Sparkles className="h-2.5 w-2.5" />
          {mapsLoaded ? 'Google Maps Live' : 'Interactive Corridor Map'}
        </span>
      </div>

      {hasApiKey && (
        <div
          ref={mapContainerRef}
          className={`w-full ${mapsLoaded ? 'h-52 block' : 'hidden'}`}
        />
      )}

      {!mapsLoaded && (
        <div className="relative bg-gradient-to-br from-slate-50 via-blue-50/40 to-emerald-50/40 p-3">
          <svg
            viewBox="0 0 400 230"
            className="h-48 w-full rounded-xl border border-slate-200/80 bg-white/90"
            role="img"
            aria-label="Interactive Pune Transit Route Schematic"
          >
            {/* Subtle city grid */}
            <defs>
              <pattern id="puneGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="400" height="230" fill="url(#puneGrid)" />

            {/* Mula-Mutha / Pavana river curve */}
            <path
              d="M 20 190 Q 150 165 250 185 T 390 155"
              fill="none"
              stroke="#dbeafe"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Direct Auto congestion road */}
            <path
              d="M 55 58 Q 160 32 255 158 T 345 202"
              fill="none"
              stroke={selectedRouteId === 'C' && routesPlanned ? '#f59e0b' : '#cbd5e1'}
              strokeWidth={selectedRouteId === 'C' && routesPlanned ? '3.5' : '2'}
              strokeDasharray="5 4"
            />

            {/* First Mile leg */}
            <path
              d="M 55 58 L 115 78"
              fill="none"
              stroke={routesPlanned && selectedRouteId !== 'C' ? '#1E8E3E' : '#94a3b8'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="4 3"
            />

            {/* Metro Line 3 Rapid Corridor */}
            <path
              d="M 115 78 L 185 122 L 255 158 L 325 196"
              fill="none"
              stroke={routesPlanned && selectedRouteId !== 'C' ? routeColor : '#1A73E8'}
              strokeWidth={routesPlanned && selectedRouteId !== 'C' ? '5' : '3.5'}
              strokeLinecap="round"
            />

            {/* Last Mile leg */}
            <path
              d="M 325 196 L 352 204"
              fill="none"
              stroke={routesPlanned && selectedRouteId !== 'C' ? '#1E8E3E' : '#94a3b8'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="4 3"
            />

            {/* Source pin */}
            <g transform="translate(55, 58)">
              <circle r="11" fill="#1E8E3E" opacity="0.18" />
              <circle r="6.5" fill="#1E8E3E" stroke="#fff" strokeWidth="2" />
              <text
                x="0"
                y="-14"
                textAnchor="middle"
                className="fill-slate-800 text-[10px] font-bold"
              >
                {source.split(',')[0]}
              </text>
            </g>

            {/* Nodal points */}
            {nodalPoints.map((np, idx) => (
              <g
                key={np.id}
                transform={`translate(${np.coordinates.x}, ${np.coordinates.y})`}
                className="cursor-pointer"
                onClick={() => setSelectedPin(np.name)}
              >
                {selectedPin === np.name && (
                  <circle r="14" fill="#1A73E8" opacity="0.18" />
                )}
                <circle
                  r="6"
                  fill={selectedPin === np.name ? '#1A73E8' : '#ffffff'}
                  stroke="#1A73E8"
                  strokeWidth="2.5"
                />
                <text
                  x={idx % 2 === 0 ? 0 : 8}
                  y={idx % 2 === 0 ? 17 : -10}
                  textAnchor={idx % 2 === 0 ? 'middle' : 'start'}
                  className="fill-slate-600 text-[9px] font-semibold"
                >
                  {np.area}
                </text>
              </g>
            ))}

            {/* Destination pin */}
            <g transform="translate(352, 204)">
              <circle r="11" fill="#EA4335" opacity="0.18" />
              <circle r="6.5" fill="#EA4335" stroke="#fff" strokeWidth="2" />
              <text
                x="-6"
                y="-13"
                textAnchor="end"
                className="fill-slate-800 text-[10px] font-bold"
              >
                {destination.split(',')[0]}
              </text>
            </g>

            {/* Live Auto badges */}
            {autos.slice(0, 3).map((auto, i) => {
              const positions = [
                { x: 84, y: 66 },
                { x: 145, y: 98 },
                { x: 300, y: 184 },
              ];
              const p = positions[i];
              return (
                <g key={auto.id} transform={`translate(${p.x}, ${p.y})`}>
                  <rect
                    x="-11"
                    y="-8"
                    width="22"
                    height="15"
                    rx="4"
                    fill="#FEF3C7"
                    stroke="#D97706"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    className="fill-amber-900 text-[7.5px] font-bold"
                  >
                    AUTO
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Bottom legend strip */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-600">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                HOP Auto
              </span>
              <span className="inline-flex items-center gap-1 font-medium">
                <TrainFront className="h-3 w-3 text-blue-600" />
                Pune Metro
              </span>
              <span className="inline-flex items-center gap-1 font-medium">
                <MapPin className="h-3 w-3 text-blue-600" />
                {selectedPin.split(' ')[0]} Hub
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              Simulated live telemetry
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
