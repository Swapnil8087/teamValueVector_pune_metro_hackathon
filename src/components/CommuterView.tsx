import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bus,
  CarFront,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Navigation2,
  Sparkles,
  Star,
  Ticket,
  TrainFront,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  METRO_PMPML_OPTIONS,
  PUNE_LOCATIONS,
  buildRouteOptions,
} from '../data/mockData';
import { RouteOption } from '../types';
import { PuneTransitMap } from './PuneTransitMap';

type ExploreTab = 'nodal' | 'autos' | 'transit';

export const CommuterView: React.FC = () => {
  const {
    state,
    runtimeKeys,
    isPlanningAi,
    setSource,
    setDestination,
    planJourney,
    selectRoute,
    bookJourney,
    setActiveTab,
  } = useApp();

  const [exploreTab, setExploreTab] = useState<ExploreTab>('nodal');

  const routes = buildRouteOptions(state.source, state.destination);
  const selectedRoute =
    routes.find((r) => r.id === state.selectedRouteId) ?? routes[0];

  const handleSwap = () => {
    const prevSource = state.source;
    const prevDest = state.destination;
    setSource(prevDest);
    setDestination(prevSource);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Commuter Hero & Wallet Pill */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1A73E8] via-[#1967D2] to-[#0F9D58] p-4 text-white shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              Unified Pune Transit
            </span>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight">
              Where are you heading today?
            </h2>
            <p className="text-xs text-blue-100">
              One Pass. Every Ride. One Seamless Journey.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
            <div className="flex items-center justify-end gap-1 text-[10px] font-medium text-blue-100">
              <Wallet className="h-3 w-3" />
              <span>Demo Wallet</span>
            </div>
            <p className="text-base font-extrabold">₹{state.commuterWalletBalance}</p>
            {state.escrowBalance > 0 && (
              <p className="text-[10px] font-medium text-emerald-200">
                ₹{state.escrowBalance} locked
              </p>
            )}
          </div>
        </div>

        {/* Active Journey Quick Banner */}
        {state.activeJourney && state.activeJourney.status !== 'COMPLETED' && (
          <button
            type="button"
            onClick={() => setActiveTab('pass')}
            className="mt-3 flex w-full items-center justify-between rounded-2xl bg-white/95 px-3.5 py-2.5 text-left text-slate-900 shadow-sm transition hover:bg-white"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Ticket className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Active Pass: {state.activeJourney.journeyId}
                </p>
                <p className="text-[11px] text-slate-500">
                  Status: {state.activeJourney.status.replace(/_/g, ' ')} • Tap to open QR
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
              View Pass →
            </span>
          </button>
        )}
      </div>

      {/* Trip Planner Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative space-y-2.5">
          {/* Source */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
            <label className="block text-[10px] font-semibold tracking-wider text-emerald-700 uppercase">
              Pickup Source
            </label>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600 ring-4 ring-emerald-100" />
              <input
                type="text"
                list="pune-sources"
                value={state.source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Enter pickup location"
                className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none"
              />
              <datalist id="pune-sources">
                {PUNE_LOCATIONS.sources.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Swap button */}
          <button
            type="button"
            onClick={handleSwap}
            title="Swap source and destination"
            className="absolute top-1/2 right-4 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 active:scale-95"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 rotate-90" />
          </button>

          {/* Destination */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
            <label className="block text-[10px] font-semibold tracking-wider text-rose-600 uppercase">
              Destination
            </label>
            <div className="mt-0.5 flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-rose-600" />
              <input
                type="text"
                list="pune-destinations"
                value={state.destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination"
                className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none"
              />
              <datalist id="pune-destinations">
                {PUNE_LOCATIONS.destinations.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSource('Wakad, Pune');
              setDestination('Shivajinagar, Pune');
            }}
            className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 transition hover:bg-blue-100"
          >
            Wakad → Shivajinagar
          </button>
          <button
            type="button"
            onClick={() => {
              setSource('Hinjewadi Phase 2, Pune');
              setDestination('Deccan Gymkhana, Pune');
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Hinjewadi → Deccan
          </button>
        </div>

        {/* Plan Journey CTA */}
        <button
          type="button"
          onClick={() => planJourney()}
          disabled={isPlanningAi}
          className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1A73E8] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
        >
          <Navigation2 className="h-4 w-4" />
          {isPlanningAi ? 'Planning Multimodal Routes...' : 'Plan Journey'}
        </button>
      </div>

      {/* Planned Routes + Gemini AI Recommendation */}
      {state.routesPlanned && (
        <div className="space-y-3">
          {/* AI Recommendation Card */}
          {state.aiRecommendation && (
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-emerald-50 p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-bold text-blue-900">
                    Gemini AI Route Advisor
                  </span>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                  {state.aiRecommendation.source === 'gemini'
                    ? 'Live Gemini API'
                    : 'AI Demo Fallback'}
                </span>
              </div>
              <p className="mt-2 text-xs font-bold text-slate-900">
                {state.aiRecommendation.headline}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {state.aiRecommendation.explanation}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {state.aiRecommendation.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70"
                  >
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Route Options A, B, C */}
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              Recommended Multimodal Routes
            </h3>
            <span className="text-[11px] font-medium text-slate-500">
              Select a route to book
            </span>
          </div>

          <div className="space-y-2.5">
            {routes.map((route) => (
              <RouteOptionCard
                key={route.id}
                route={route}
                isSelected={state.selectedRouteId === route.id}
                isAiPick={state.aiRecommendation?.recommendedRouteId === route.id}
                onSelect={() => selectRoute(route.id)}
                onBook={() => bookJourney(route.id)}
              />
            ))}
          </div>

          {/* Primary Book CTA */}
          <div className="sticky bottom-16 z-10 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Selected: Option {selectedRoute.id} ({selectedRoute.name})
                </p>
                <p className="text-sm font-extrabold text-slate-900">
                  ₹{selectedRoute.totalFare} total • {selectedRoute.totalDurationMins} mins
                  <span className="ml-1.5 text-[10px] font-semibold text-emerald-700">
                    (Simulated Fare)
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => bookJourney(selectedRoute.id)}
                className="shrink-0 rounded-xl bg-[#1E8E3E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
              >
                Book Journey
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Pune Transit Map */}
      <PuneTransitMap
        source={state.source}
        destination={state.destination}
        nodalPoints={state.nodalPoints}
        autos={state.nearbyAutos}
        selectedRouteId={state.selectedRouteId}
        routesPlanned={state.routesPlanned}
        runtimeMapsKey={runtimeKeys.googleMapsApiKey}
      />

      {/* Nearby Nodal Points / Available Autos / Metro & PMPML */}
      <div className="rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex gap-1 rounded-2xl bg-slate-100 p-1">
          {[
            { id: 'nodal', label: 'Nodal Points', count: state.nodalPoints.length },
            { id: 'autos', label: 'Available Autos', count: state.nearbyAutos.filter((a) => a.available).length },
            { id: 'transit', label: 'Metro & PMPML', count: METRO_PMPML_OPTIONS.length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setExploreTab(tab.id as ExploreTab)}
              className={`flex-1 rounded-xl px-2 py-2 text-[11px] font-bold transition ${
                exploreTab === tab.id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2">
          {exploreTab === 'nodal' &&
            state.nodalPoints.map((np) => (
              <div
                key={np.id}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{np.name}</p>
                    <p className="text-[11px] text-slate-500">{np.metroLine}</p>
                    <p className="mt-1 text-[10px] font-medium text-emerald-700">
                      {np.activeAutos} HOP Autos • {np.pmpmlBays} PMPML Bays
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
                    {np.distanceKm} km
                  </span>
                  <p className="mt-1 text-[10px] font-semibold text-blue-700">
                    {np.utilisationPct}% load
                  </p>
                </div>
              </div>
            ))}

          {exploreTab === 'autos' &&
            state.nearbyAutos.map((auto) => (
              <div
                key={auto.id}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <CarFront className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-slate-900">
                        {auto.driverName} • {auto.vehicleNumber}
                      </p>
                      {auto.hopEnabled && (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                          HOP
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Near {auto.nodalPoint}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-600">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                        <Star className="h-2.5 w-2.5 fill-amber-500" />
                        {auto.rating}
                      </span>
                      <span>• {auto.distanceKm} km away</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      auto.available
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {auto.available ? `${auto.etaMins} min ETA` : 'Offline'}
                  </span>
                </div>
              </div>
            ))}

          {exploreTab === 'transit' &&
            METRO_PMPML_OPTIONS.map((opt) => (
              <div
                key={opt.id}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      opt.mode === 'METRO'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {opt.mode === 'METRO' ? (
                      <TrainFront className="h-4 w-4" />
                    ) : (
                      <Bus className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {opt.lineOrRoute}
                    </p>
                    <p className="text-[11px] text-slate-500">{opt.corridor}</p>
                    <p className="mt-1 text-[10px] font-medium text-slate-600">
                      {opt.frequency} • {opt.fareRange}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    In {opt.nextArrivalMins}m
                  </span>
                  <p className="mt-1 text-[10px] text-slate-500">{opt.status}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

interface RouteOptionCardProps {
  route: RouteOption;
  isSelected: boolean;
  isAiPick: boolean;
  onSelect: () => void;
  onBook: () => void;
}

const RouteOptionCard: React.FC<RouteOptionCardProps> = ({
  route,
  isSelected,
  isAiPick,
  onSelect,
  onBook,
}) => {
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect();
      }}
      className={`cursor-pointer rounded-2xl border p-3.5 transition ${
        isSelected
          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-100'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              {route.code}
            </span>
            <h4 className="text-sm font-bold text-slate-900">{route.name}</h4>
            {isAiPick && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                <Sparkles className="h-2.5 w-2.5" />
                Best Choice
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{route.trafficNote}</p>
        </div>
        <div className="text-right">
          <p className="flex items-center justify-end text-base font-extrabold text-slate-900">
            <IndianRupee className="h-3.5 w-3.5" />
            {route.totalFare}
          </p>
          <p className="flex items-center justify-end gap-1 text-[11px] font-semibold text-blue-700">
            <Clock className="h-3 w-3" />
            {route.totalDurationMins} min
          </p>
        </div>
      </div>

      {/* Legs pill trail */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {route.legs.map((leg, index) => (
          <React.Fragment key={leg.id}>
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                leg.mode === 'METRO'
                  ? 'bg-blue-100 text-blue-800'
                  : leg.mode === 'PMPML'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {leg.mode === 'METRO' ? (
                <TrainFront className="h-3 w-3" />
              ) : leg.mode === 'PMPML' ? (
                <Bus className="h-3 w-3" />
              ) : (
                <CarFront className="h-3 w-3" />
              )}
              {leg.mode} ₹{leg.fare}
            </span>
            {index < route.legs.length - 1 && (
              <span className="text-xs text-slate-400">→</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
        <span className="text-[11px] font-medium text-slate-500">
          {route.transfers === 0
            ? 'Direct ride • 0 transfers'
            : `${route.transfers} seamless QR transfers • ${route.co2SavedKg} kg CO₂ saved`}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onBook();
          }}
          className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-blue-700"
        >
          Book ₹{route.totalFare}
        </button>
      </div>
    </div>
  );
};
