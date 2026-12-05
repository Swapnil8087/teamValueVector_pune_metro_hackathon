export type AppTab = 'commuter' | 'pass' | 'driver' | 'admin';

export type RouteOptionId = 'A' | 'B' | 'C';

export type TransportMode = 'AUTO' | 'METRO' | 'PMPML';

export type LegStatus = 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED';

export type JourneyStatus =
  | 'BOOKED'
  | 'FIRST_MILE_IN_PROGRESS'
  | 'FIRST_MILE_COMPLETED'
  | 'METRO_IN_PROGRESS'
  | 'METRO_COMPLETED'
  | 'LAST_MILE_IN_PROGRESS'
  | 'COMPLETED';

export interface RouteLegTemplate {
  id: string;
  role: 'first_mile' | 'metro' | 'last_mile' | 'direct';
  mode: TransportMode;
  title: string;
  subtitle: string;
  from: string;
  to: string;
  durationMins: number;
  fare: number;
  operatorName: string;
  vehicleCode?: string;
}

export interface RouteOption {
  id: RouteOptionId;
  code: string;
  name: string;
  shortLabel: string;
  badge?: string;
  totalDurationMins: number;
  totalFare: number;
  transfers: number;
  co2SavedKg: number;
  trafficNote: string;
  legs: RouteLegTemplate[];
}

export interface JourneyLeg extends RouteLegTemplate {
  status: LegStatus;
  settled: boolean;
  startedAt?: string;
  completedAt?: string;
}

export interface ActiveJourney {
  journeyId: string;
  source: string;
  destination: string;
  routeId: RouteOptionId;
  routeName: string;
  status: JourneyStatus;
  totalFare: number;
  lockedEscrow: number;
  settledAmount: number;
  totalDurationMins: number;
  transfers: number;
  bookedAt: string;
  completedAt?: string;
  addedToGoogleWallet: boolean;
  driverAccepted: boolean;
  qrValidated: boolean;
  qrValidatedAt?: string;
  qrPayload: string;
  legs: JourneyLeg[];
}

export interface NodalPoint {
  id: string;
  name: string;
  area: string;
  metroLine: string;
  distanceKm: number;
  activeAutos: number;
  pmpmlBays: number;
  utilisationPct: number;
  coordinates: { lat: number; lng: number; x: number; y: number };
}

export interface AutoVehicle {
  id: string;
  driverName: string;
  vehicleNumber: string;
  nodalPoint: string;
  etaMins: number;
  distanceKm: number;
  rating: number;
  hopEnabled: boolean;
  available: boolean;
}

export interface MetroPmpmlOption {
  id: string;
  mode: 'METRO' | 'PMPML';
  lineOrRoute: string;
  corridor: string;
  frequency: string;
  nextArrivalMins: number;
  fareRange: string;
  status: 'On Time' | 'Frequent';
}

export type LedgerEntryType =
  | 'WALLET_TOPUP'
  | 'ESCROW_LOCK'
  | 'DRIVER_CREDIT'
  | 'METRO_SETTLEMENT'
  | 'LAST_MILE_CREDIT';

export interface WalletLedgerEntry {
  id: string;
  timestamp: string;
  journeyId: string;
  type: LedgerEntryType;
  party: string;
  description: string;
  amount: number;
  direction: 'DEBIT' | 'CREDIT' | 'LOCK';
  status: 'LOCKED' | 'SETTLED';
  simulated: true;
}

export interface DriverTripRecord {
  id: string;
  journeyId: string;
  routeLabel: string;
  passengerName: string;
  fare: number;
  status: 'COMPLETED' | 'IN_PROGRESS';
  timestamp: string;
  simulated: true;
}

export interface DriverProfile {
  name: string;
  fullName: string;
  vehicleNumber: string;
  nodalHub: string;
  rating: number;
  isAvailable: boolean;
  walletEarnings: number;
  todayTripsCount: number;
  tripHistory: DriverTripRecord[];
}

export interface AdminStats {
  baseTotalJourneys: number;
  baseCompletedJourneys: number;
  baseFareCollection: number;
  baseDriverSettlement: number;
  baseMetroSettlement: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}

export interface GeminiRecommendation {
  recommendedRouteId: RouteOptionId;
  headline: string;
  explanation: string;
  highlights: string[];
  source: 'gemini' | 'fallback';
  generatedAt: string;
}

export interface AppState {
  activeTab: AppTab;
  source: string;
  destination: string;
  routesPlanned: boolean;
  selectedRouteId: RouteOptionId;
  aiRecommendation: GeminiRecommendation | null;
  commuterWalletBalance: number;
  escrowBalance: number;
  activeJourney: ActiveJourney | null;
  completedJourneysHistory: ActiveJourney[];
  driver: DriverProfile;
  nodalPoints: NodalPoint[];
  nearbyAutos: AutoVehicle[];
  ledger: WalletLedgerEntry[];
  adminBase: AdminStats;
  liveFeedEnabled: boolean;
}
