import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ActiveJourney,
  AppState,
  AppTab,
  JourneyLeg,
  RouteOptionId,
  ToastMessage,
  WalletLedgerEntry,
} from '../types';
import { buildRouteOptions, createInitialAppState } from '../data/mockData';
import { getGeminiRouteRecommendation } from '../services/geminiService';

const STORAGE_KEY = 'opp_demo_state_v1';
const KEYS_STORAGE_KEY = 'opp_runtime_keys_v1';

interface RuntimeKeys {
  geminiApiKey: string;
  googleMapsApiKey: string;
}

interface AppContextValue {
  state: AppState;
  toasts: ToastMessage[];
  runtimeKeys: RuntimeKeys;
  isPlanningAi: boolean;
  setRuntimeKeys: (keys: RuntimeKeys) => void;
  setActiveTab: (tab: AppTab) => void;
  setSource: (source: string) => void;
  setDestination: (destination: string) => void;
  planJourney: (customSource?: string, customDestination?: string) => Promise<void>;
  selectRoute: (routeId: RouteOptionId) => void;
  bookJourney: (routeId?: RouteOptionId) => void;
  addToGoogleWallet: () => void;
  startFirstMile: () => void;
  completeAutoTrip: () => void;
  enterMetro: () => void;
  exitMetro: () => void;
  startLastMile: () => void;
  completeJourney: () => void;
  toggleDriverAvailability: () => void;
  driverAcceptRide: () => void;
  driverValidateQr: (payload: string) => { ok: boolean; message: string };
  driverCompleteRide: () => void;
  toggleLiveFeed: () => void;
  resetDemo: () => void;
  notify: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function nowTimeStr(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function makeJourneyId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `OPP-PUN-2026-${num}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const initial = createInitialAppState();
    return {
      ...initial,
      ...parsed,
      driver: { ...initial.driver, ...(parsed.driver || {}) },
      adminBase: { ...initial.adminBase, ...(parsed.adminBase || {}) },
    };
  } catch {
    return createInitialAppState();
  }
}

function loadRuntimeKeys(): RuntimeKeys {
  try {
    const raw = localStorage.getItem(KEYS_STORAGE_KEY);
    if (!raw) return { geminiApiKey: '', googleMapsApiKey: '' };
    return JSON.parse(raw) as RuntimeKeys;
  } catch {
    return { geminiApiKey: '', googleMapsApiKey: '' };
  }
}

function settleUnsettledLegs(
  legs: JourneyLeg[],
  upToRoles: JourneyLeg['role'][],
  journeyId: string
): { updatedLegs: JourneyLeg[]; newEntries: WalletLedgerEntry[]; settledDelta: number } {
  let settledDelta = 0;
  const newEntries: WalletLedgerEntry[] = [];
  const timestamp = nowTimeStr();

  const updatedLegs = legs.map((leg) => {
    if (!upToRoles.includes(leg.role) || leg.settled) {
      return leg;
    }

    settledDelta += leg.fare;

    let type: WalletLedgerEntry['type'] = 'DRIVER_CREDIT';
    let party = `Driver ${leg.operatorName}`;
    let description = `Simulated settlement for ${leg.title}`;

    if (leg.mode === 'METRO') {
      type = 'METRO_SETTLEMENT';
      party = 'Pune Metro (MahaMetro)';
      description = `Simulated Metro AFC gate settlement (${leg.from} → ${leg.to})`;
    } else if (leg.role === 'last_mile') {
      type = 'LAST_MILE_CREDIT';
      party =
        leg.mode === 'PMPML'
          ? 'PMPML Transit Settlement'
          : `Last-Mile ${leg.operatorName}`;
      description = `Simulated last-mile settlement (${leg.vehicleCode || leg.mode})`;
    } else if (leg.role === 'first_mile' || leg.role === 'direct') {
      type = 'DRIVER_CREDIT';
      party = `Driver Rajesh (MH12 AB 1234)`;
      description = `Simulated auto-rickshaw fare credited from escrow`;
    }

    newEntries.push({
      id: makeId('led'),
      timestamp,
      journeyId,
      type,
      party,
      description,
      amount: leg.fare,
      direction: 'CREDIT',
      status: 'SETTLED',
      simulated: true,
    });

    return {
      ...leg,
      status: 'COMPLETED' as const,
      settled: true,
      completedAt: leg.completedAt || timestamp,
    };
  });

  return { updatedLegs, newEntries, settledDelta };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [runtimeKeys, setRuntimeKeysState] = useState<RuntimeKeys>(() => loadRuntimeKeys());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isPlanningAi, setIsPlanningAi] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const setRuntimeKeys = useCallback((keys: RuntimeKeys) => {
    setRuntimeKeysState(keys);
    try {
      localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(keys));
    } catch {
      // Ignore
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  // Subtle live nodal point utilisation pulse in Admin / Commuter
  useEffect(() => {
    if (!state.liveFeedEnabled) return;
    const timer = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        nodalPoints: prev.nodalPoints.map((np) => {
          const delta = Math.floor(Math.random() * 5) - 2;
          const nextUtil = Math.max(42, Math.min(97, np.utilisationPct + delta));
          return { ...np, utilisationPct: nextUtil };
        }),
      }));
    }, 6500);
    return () => window.clearInterval(timer);
  }, [state.liveFeedEnabled]);

  const setActiveTab = useCallback((tab: AppTab) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const setSource = useCallback((source: string) => {
    setState((prev) => ({ ...prev, source }));
  }, []);

  const setDestination = useCallback((destination: string) => {
    setState((prev) => ({ ...prev, destination }));
  }, []);

  const planJourney = useCallback(
    async (customSource?: string, customDestination?: string) => {
      const src = customSource ?? state.source;
      const dst = customDestination ?? state.destination;
      const routes = buildRouteOptions(src, dst);

      setIsPlanningAi(true);
      setState((prev) => ({
        ...prev,
        source: src,
        destination: dst,
        routesPlanned: true,
      }));

      const rec = await getGeminiRouteRecommendation(
        src,
        dst,
        routes,
        runtimeKeys.geminiApiKey
      );

      setIsPlanningAi(false);
      setState((prev) => ({
        ...prev,
        routesPlanned: true,
        selectedRouteId: rec.recommendedRouteId,
        aiRecommendation: rec,
      }));

      notify(
        '3 Multimodal Routes Ready',
        rec.source === 'gemini'
          ? `Gemini AI recommends Option ${rec.recommendedRouteId}`
          : `AI Demo recommends Option ${rec.recommendedRouteId} (Auto + Metro + Auto)`,
        'info'
      );
    },
    [state.source, state.destination, runtimeKeys.geminiApiKey, notify]
  );

  const selectRoute = useCallback((routeId: RouteOptionId) => {
    setState((prev) => ({ ...prev, selectedRouteId: routeId }));
  }, []);

  const bookJourney = useCallback(
    (routeId?: RouteOptionId) => {
      const chosenId = routeId ?? state.selectedRouteId;
      const routes = buildRouteOptions(state.source, state.destination);
      const chosen = routes.find((r) => r.id === chosenId) ?? routes[0];

      const journeyId = makeJourneyId();
      const timestamp = nowTimeStr();
      const qrPayload = JSON.stringify({
        protocol: 'OPP_TRANSIT_V1',
        journeyId,
        route: chosen.id,
        simulated: true,
      });

      const legs: JourneyLeg[] = chosen.legs.map((l) => ({
        ...l,
        status: 'UPCOMING',
        settled: false,
      }));

      const newJourney: ActiveJourney = {
        journeyId,
        source: state.source,
        destination: state.destination,
        routeId: chosen.id,
        routeName: chosen.name,
        status: 'BOOKED',
        totalFare: chosen.totalFare,
        lockedEscrow: chosen.totalFare,
        settledAmount: 0,
        totalDurationMins: chosen.totalDurationMins,
        transfers: chosen.transfers,
        bookedAt: timestamp,
        addedToGoogleWallet: false,
        driverAccepted: false,
        qrValidated: false,
        qrPayload,
        legs,
      };

      const lockEntry: WalletLedgerEntry = {
        id: makeId('led'),
        timestamp,
        journeyId,
        type: 'ESCROW_LOCK',
        party: 'OPP Simulated Escrow Vault',
        description: `Locked ₹${chosen.totalFare} estimated fare for ${chosen.name} (${state.source.split(',')[0]} → ${state.destination.split(',')[0]})`,
        amount: chosen.totalFare,
        direction: 'LOCK',
        status: 'LOCKED',
        simulated: true,
      };

      setState((prev) => ({
        ...prev,
        selectedRouteId: chosen.id,
        activeTab: 'pass',
        commuterWalletBalance: Math.max(0, prev.commuterWalletBalance - chosen.totalFare),
        escrowBalance: prev.escrowBalance + chosen.totalFare,
        activeJourney: newJourney,
        ledger: [lockEntry, ...prev.ledger],
      }));

      notify(
        `Digital One Pass Issued (${journeyId})`,
        `₹${chosen.totalFare} simulated fare locked in wallet escrow. QR ready for HOP boarding.`,
        'success'
      );
    },
    [state.selectedRouteId, state.source, state.destination, notify]
  );

  const addToGoogleWallet = useCallback(() => {
    setState((prev) => {
      if (!prev.activeJourney) return prev;
      return {
        ...prev,
        activeJourney: {
          ...prev.activeJourney,
          addedToGoogleWallet: true,
        },
      };
    });
    notify(
      'Saved to Google Wallet (Simulated)',
      'Your One Pass QR ticket is pinned for tap & scan access.',
      'success'
    );
  }, [notify]);

  const startFirstMile = useCallback(() => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j || j.status === 'COMPLETED') return prev;
      const t = nowTimeStr();
      const updatedLegs = j.legs.map((leg) =>
        leg.role === 'first_mile' || leg.role === 'direct'
          ? { ...leg, status: 'IN_PROGRESS' as const, startedAt: leg.startedAt || t }
          : leg
      );

      return {
        ...prev,
        activeJourney: {
          ...j,
          status: 'FIRST_MILE_IN_PROGRESS',
          driverAccepted: true,
          legs: updatedLegs,
        },
      };
    });
    notify('First-Mile Auto Started', 'Driver Rajesh (MH12 AB 1234) is en route to Metro Nodal Point.', 'info');
  }, [notify]);

  const finalizeFirstMileSettlement = useCallback(
    (prev: AppState): AppState => {
      const j = prev.activeJourney;
      if (!j) return prev;
      const t = nowTimeStr();
      const firstLeg = j.legs.find((l) => l.role === 'first_mile' || l.role === 'direct');
      if (!firstLeg) return prev;

      const { updatedLegs, newEntries, settledDelta } = settleUnsettledLegs(
        j.legs,
        [firstLeg.role],
        j.journeyId
      );

      const isDirect = firstLeg.role === 'direct';
      const nextStatus = isDirect ? 'COMPLETED' : 'FIRST_MILE_COMPLETED';

      const completedJourney: ActiveJourney = {
        ...j,
        status: nextStatus,
        driverAccepted: true,
        qrValidated: true,
        qrValidatedAt: j.qrValidatedAt || t,
        lockedEscrow: Math.max(0, j.lockedEscrow - settledDelta),
        settledAmount: j.settledAmount + settledDelta,
        completedAt: isDirect ? t : j.completedAt,
        legs: updatedLegs,
      };

      const alreadyRecordedTrip = prev.driver.tripHistory.some(
        (tr) => tr.journeyId === j.journeyId
      );

      const nextDriverHistory =
        settledDelta > 0 && !alreadyRecordedTrip
          ? [
              {
                id: makeId('tr'),
                journeyId: j.journeyId,
                routeLabel: `${firstLeg.from} → ${firstLeg.to}`,
                passengerName: 'Commuter (One Pass)',
                fare: firstLeg.fare,
                status: 'COMPLETED' as const,
                timestamp: t,
                simulated: true as const,
              },
              ...prev.driver.tripHistory,
            ]
          : prev.driver.tripHistory;

      return {
        ...prev,
        escrowBalance: Math.max(0, prev.escrowBalance - settledDelta),
        activeJourney: completedJourney,
        completedJourneysHistory:
          isDirect && !prev.completedJourneysHistory.some((h) => h.journeyId === j.journeyId)
            ? [completedJourney, ...prev.completedJourneysHistory]
            : prev.completedJourneysHistory,
        driver: {
          ...prev.driver,
          walletEarnings: prev.driver.walletEarnings + settledDelta,
          todayTripsCount:
            settledDelta > 0 && !alreadyRecordedTrip
              ? prev.driver.todayTripsCount + 1
              : prev.driver.todayTripsCount,
          tripHistory: nextDriverHistory,
        },
        ledger: [...newEntries, ...prev.ledger],
      };
    },
    []
  );

  const completeAutoTrip = useCallback(() => {
    let creditedFare = 25;
    setState((prev) => {
      const firstLeg = prev.activeJourney?.legs.find(
        (l) => l.role === 'first_mile' || l.role === 'direct'
      );
      if (firstLeg) creditedFare = firstLeg.fare;
      return finalizeFirstMileSettlement(prev);
    });
    notify(
      'First-Mile Auto Completed',
      `₹${creditedFare} (simulated) released from escrow to Driver Rajesh.`,
      'success'
    );
  }, [finalizeFirstMileSettlement, notify]);

  const enterMetro = useCallback(() => {
    setState((prev) => {
      let current = prev;
      const j = current.activeJourney;
      if (!j || j.status === 'COMPLETED') return prev;

      // Ensure first-mile is settled if user jumps straight to Metro
      const firstLeg = j.legs.find((l) => l.role === 'first_mile');
      if (firstLeg && !firstLeg.settled) {
        current = finalizeFirstMileSettlement(current);
      }

      const j2 = current.activeJourney!;
      const t = nowTimeStr();
      const updatedLegs = j2.legs.map((leg) =>
        leg.role === 'metro'
          ? { ...leg, status: 'IN_PROGRESS' as const, startedAt: leg.startedAt || t }
          : leg
      );

      return {
        ...current,
        activeJourney: {
          ...j2,
          status: 'METRO_IN_PROGRESS',
          legs: updatedLegs,
        },
      };
    });
    notify('Metro AFC Gate Opened', 'Entered Pune Metro via One Pass QR.', 'info');
  }, [finalizeFirstMileSettlement, notify]);

  const exitMetro = useCallback(() => {
    setState((prev) => {
      let current = prev;
      const j = current.activeJourney;
      if (!j || j.status === 'COMPLETED') return prev;

      const firstLeg = j.legs.find((l) => l.role === 'first_mile');
      if (firstLeg && !firstLeg.settled) {
        current = finalizeFirstMileSettlement(current);
      }

      const j2 = current.activeJourney!;
      const { updatedLegs, newEntries, settledDelta } = settleUnsettledLegs(
        j2.legs,
        ['metro'],
        j2.journeyId
      );

      return {
        ...current,
        escrowBalance: Math.max(0, current.escrowBalance - settledDelta),
        activeJourney: {
          ...j2,
          status: 'METRO_COMPLETED',
          lockedEscrow: Math.max(0, j2.lockedEscrow - settledDelta),
          settledAmount: j2.settledAmount + settledDelta,
          legs: updatedLegs,
        },
        ledger: [...newEntries, ...current.ledger],
      };
    });
    notify('Exited Pune Metro', '₹25 (simulated) settled to MahaMetro Pune.', 'success');
  }, [finalizeFirstMileSettlement, notify]);

  const startLastMile = useCallback(() => {
    setState((prev) => {
      let current = prev;
      const j = current.activeJourney;
      if (!j || j.status === 'COMPLETED') return prev;

      const firstLeg = j.legs.find((l) => l.role === 'first_mile');
      if (firstLeg && !firstLeg.settled) {
        current = finalizeFirstMileSettlement(current);
      }

      const j2 = current.activeJourney!;
      const metroSettled = settleUnsettledLegs(j2.legs, ['metro'], j2.journeyId);
      const t = nowTimeStr();

      const finalLegs = metroSettled.updatedLegs.map((leg) =>
        leg.role === 'last_mile'
          ? { ...leg, status: 'IN_PROGRESS' as const, startedAt: leg.startedAt || t }
          : leg
      );

      return {
        ...current,
        escrowBalance: Math.max(0, current.escrowBalance - metroSettled.settledDelta),
        activeJourney: {
          ...j2,
          status: 'LAST_MILE_IN_PROGRESS',
          lockedEscrow: Math.max(0, j2.lockedEscrow - metroSettled.settledDelta),
          settledAmount: j2.settledAmount + metroSettled.settledDelta,
          legs: finalLegs,
        },
        ledger: [...metroSettled.newEntries, ...current.ledger],
      };
    });
    notify('Last-Mile Ride Started', 'Boarding last-mile feeder at Shivajinagar Hub.', 'info');
  }, [finalizeFirstMileSettlement, notify]);

  const completeJourney = useCallback(() => {
    setState((prev) => {
      let current = prev;
      const j = current.activeJourney;
      if (!j) return prev;

      const firstLeg = j.legs.find((l) => l.role === 'first_mile' || l.role === 'direct');
      if (firstLeg && !firstLeg.settled) {
        current = finalizeFirstMileSettlement(current);
      }

      const j2 = current.activeJourney!;
      const { updatedLegs, newEntries, settledDelta } = settleUnsettledLegs(
        j2.legs,
        ['metro', 'last_mile'],
        j2.journeyId
      );

      const t = nowTimeStr();
      const finished: ActiveJourney = {
        ...j2,
        status: 'COMPLETED',
        lockedEscrow: 0,
        settledAmount: j2.settledAmount + settledDelta,
        completedAt: j2.completedAt || t,
        legs: updatedLegs,
      };

      const existsInHistory = current.completedJourneysHistory.some(
        (h) => h.journeyId === finished.journeyId
      );

      return {
        ...current,
        escrowBalance: Math.max(0, current.escrowBalance - settledDelta),
        activeJourney: finished,
        completedJourneysHistory: existsInHistory
          ? current.completedJourneysHistory.map((h) =>
              h.journeyId === finished.journeyId ? finished : h
            )
          : [finished, ...current.completedJourneysHistory],
        ledger: [...newEntries, ...current.ledger],
      };
    });
    notify(
      'Journey Completed & Settled!',
      'All multimodal legs settled from simulated wallet escrow.',
      'success'
    );
  }, [finalizeFirstMileSettlement, notify]);

  const toggleDriverAvailability = useCallback(() => {
    setState((prev) => {
      const nextAvail = !prev.driver.isAvailable;
      return {
        ...prev,
        driver: { ...prev.driver, isAvailable: nextAvail },
        nearbyAutos: prev.nearbyAutos.map((a) =>
          a.vehicleNumber === prev.driver.vehicleNumber ? { ...a, available: nextAvail } : a
        ),
      };
    });
    notify('Driver Availability Updated', 'Status synced with Wakad Nodal Point dispatch.', 'info');
  }, [notify]);

  const driverAcceptRide = useCallback(() => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j) return prev;
      const t = nowTimeStr();
      const updatedLegs = j.legs.map((leg) =>
        leg.role === 'first_mile' || leg.role === 'direct'
          ? { ...leg, status: 'IN_PROGRESS' as const, startedAt: leg.startedAt || t }
          : leg
      );
      return {
        ...prev,
        activeJourney: {
          ...j,
          driverAccepted: true,
          status: j.status === 'BOOKED' ? 'FIRST_MILE_IN_PROGRESS' : j.status,
          legs: updatedLegs,
        },
      };
    });
    notify(
      'HOP Ride Accepted!',
      'Auto MH12 AB 1234 assigned. Scan passenger One Pass QR to board.',
      'success'
    );
  }, [notify]);

  const driverValidateQr = useCallback(
    (payload: string): { ok: boolean; message: string } => {
      const j = state.activeJourney;
      if (!j) {
        return { ok: false, message: 'No active passenger journey found.' };
      }

      const trimmed = payload.trim();
      let extractedId = trimmed;
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed?.journeyId) extractedId = String(parsed.journeyId);
      } catch {
        // Plain Journey ID string or URI
        if (trimmed.includes('OPP-PUN-')) {
          const match = trimmed.match(/OPP-PUN-\d{4}-\d{4}/);
          if (match) extractedId = match[0];
        }
      }

      if (extractedId !== j.journeyId) {
        notify('QR Mismatch', `Scanned "${extractedId}" does not match ${j.journeyId}`, 'warning');
        return { ok: false, message: `Invalid QR: expected ${j.journeyId}` };
      }

      const t = nowTimeStr();
      setState((prev) => {
        if (!prev.activeJourney) return prev;
        return {
          ...prev,
          activeJourney: {
            ...prev.activeJourney,
            driverAccepted: true,
            qrValidated: true,
            qrValidatedAt: t,
            status:
              prev.activeJourney.status === 'BOOKED'
                ? 'FIRST_MILE_IN_PROGRESS'
                : prev.activeJourney.status,
            legs: prev.activeJourney.legs.map((leg) =>
              leg.role === 'first_mile' || leg.role === 'direct'
                ? { ...leg, status: 'IN_PROGRESS', startedAt: leg.startedAt || t }
                : leg
            ),
          },
        };
      });

      notify(
        `QR Validated: ${j.journeyId}`,
        'Passenger verified with zero cash exchange. Safe ride!',
        'success'
      );
      return { ok: true, message: `Verified ${j.journeyId}` };
    },
    [state.activeJourney, notify]
  );

  const driverCompleteRide = useCallback(() => {
    let fare = 25;
    setState((prev) => {
      const leg = prev.activeJourney?.legs.find(
        (l) => l.role === 'first_mile' || l.role === 'direct'
      );
      if (leg) fare = leg.fare;
      return finalizeFirstMileSettlement(prev);
    });
    notify(
      'Ride Completed — Fare Credited!',
      `₹${fare} (simulated) credited to Rajesh's Driver Wallet.`,
      'success'
    );
  }, [finalizeFirstMileSettlement, notify]);

  const toggleLiveFeed = useCallback(() => {
    setState((prev) => ({ ...prev, liveFeedEnabled: !prev.liveFeedEnabled }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = createInitialAppState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    notify('Demo Reset', 'All simulated journeys, wallets, and driver logs restored.', 'info');
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        runtimeKeys,
        isPlanningAi,
        setRuntimeKeys,
        setActiveTab,
        setSource,
        setDestination,
        planJourney,
        selectRoute,
        bookJourney,
        addToGoogleWallet,
        startFirstMile,
        completeAutoTrip,
        enterMetro,
        exitMetro,
        startLastMile,
        completeJourney,
        toggleDriverAvailability,
        driverAcceptRide,
        driverValidateQr,
        driverCompleteRide,
        toggleLiveFeed,
        resetDemo,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
