import React from 'react';
import {
  Activity,
  BarChart3,
  CarFront,
  CheckCircle2,
  IndianRupee,
  Lock,
  MapPin,
  Pause,
  Play,
  Receipt,
  TrainFront,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminView: React.FC = () => {
  const { state, toggleLiveFeed } = useApp();
  const { activeJourney, completedJourneysHistory, adminBase, ledger, driver } = state;

  const isActiveOngoing =
    Boolean(activeJourney) && activeJourney!.status !== 'COMPLETED';

  const completedDemoCount = completedJourneysHistory.length;
  const totalJourneys =
    adminBase.baseTotalJourneys + completedDemoCount + (isActiveOngoing ? 1 : 0);
  const activeJourneys = isActiveOngoing ? 1 : 0;
  const completedJourneys = adminBase.baseCompletedJourneys + completedDemoCount;
  const availableAutos = state.nearbyAutos.filter((a) => a.available).length;

  const demoDriverSettled = ledger
    .filter(
      (l) =>
        (l.type === 'DRIVER_CREDIT' || l.type === 'LAST_MILE_CREDIT') &&
        l.journeyId !== 'OPP-PUN-2026-1042'
    )
    .reduce((sum, l) => sum + l.amount, 0);

  const demoMetroSettled = ledger
    .filter((l) => l.type === 'METRO_SETTLEMENT')
    .reduce((sum, l) => sum + l.amount, 0);

  const totalDriverSettlement = adminBase.baseDriverSettlement + demoDriverSettled;
  const totalMetroSettlement = adminBase.baseMetroSettlement + demoMetroSettled;
  const totalFareCollection =
    adminBase.baseFareCollection +
    demoDriverSettled +
    demoMetroSettled +
    state.escrowBalance;

  return (
    <div className="space-y-4 pb-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-[#1A73E8] to-[#0F9D58] p-4 text-white shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase">
              <Activity className="h-3 w-3" />
              City Mobility Command
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold">
              OPP Admin &amp; Settlement Console
            </h2>
            <p className="text-xs text-blue-100">
              Real-time simulated transit telemetry &amp; escrow ledger
            </p>
          </div>
          <button
            type="button"
            onClick={toggleLiveFeed}
            className="inline-flex items-center gap-1 rounded-xl bg-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm transition hover:bg-white/30"
          >
            {state.liveFeedEnabled ? (
              <>
                <Pause className="h-3 w-3" /> Live
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Paused
              </>
            )}
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <KpiCard
          icon={<Users className="h-4 w-4 text-blue-600" />}
          label="Total Journeys"
          value={String(totalJourneys)}
          subtext={`${completedJourneys} completed`}
          accent="blue"
        />
        <KpiCard
          icon={<Activity className="h-4 w-4 text-emerald-600" />}
          label="Active Journeys"
          value={String(activeJourneys)}
          subtext={
            isActiveOngoing
              ? `${activeJourney!.journeyId} live`
              : 'Ready for next booking'
          }
          accent="emerald"
        />
        <KpiCard
          icon={<CarFront className="h-4 w-4 text-amber-600" />}
          label="Available Autos"
          value={`${availableAutos} / ${state.nearbyAutos.length}`}
          subtext={`Rajesh: ${driver.isAvailable ? 'Online' : 'Offline'}`}
          accent="amber"
        />
        <KpiCard
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          label="Completed Journeys"
          value={String(completedJourneys)}
          subtext={`+${completedDemoCount} in current session`}
          accent="emerald"
        />
      </div>

      {/* Fare Collection & Settlement Breakdown */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Simulated Fare Collection &amp; Settlements
          </h3>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold text-amber-900">
            SIMULATED
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-blue-50/80 p-3">
            <p className="text-[11px] font-semibold text-blue-800">
              Total Fare Collection
            </p>
            <p className="mt-1 flex items-center text-xl font-extrabold text-blue-950">
              <IndianRupee className="h-4 w-4" />
              {totalFareCollection.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-blue-700">
              <Lock className="h-2.5 w-2.5" /> ₹{state.escrowBalance} in active escrow
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/80 p-3">
            <p className="text-[11px] font-semibold text-emerald-800">
              Driver Settlement
            </p>
            <p className="mt-1 flex items-center text-xl font-extrabold text-emerald-950">
              <IndianRupee className="h-4 w-4" />
              {totalDriverSettlement.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-emerald-700">
              Rajesh Wallet: ₹{driver.walletEarnings}
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <TrainFront className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-semibold text-slate-700">
              MahaMetro &amp; PMPML Settlement
            </span>
          </div>
          <span className="text-sm font-extrabold text-slate-900">
            ₹{totalMetroSettlement.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Active / Recent Journey Monitor */}
      {activeJourney && (
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Current Session Journey Monitor
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                activeJourney.status === 'COMPLETED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {activeJourney.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="mt-2.5 rounded-2xl bg-slate-50 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-900">
                {activeJourney.journeyId}
              </span>
              <span className="font-bold text-slate-700">
                Settled ₹{activeJourney.settledAmount} / ₹{activeJourney.totalFare}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              {activeJourney.source} → {activeJourney.destination} ({activeJourney.routeName})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeJourney.legs.map((leg) => (
                <span
                  key={leg.id}
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                    leg.settled
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {leg.mode} ₹{leg.fare}: {leg.settled ? 'Settled' : 'Escrow'}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Nodal Point Utilisation */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Nodal Point Utilisation
            </h3>
          </div>
          <span className="text-[10px] font-medium text-slate-400">
            Live capacity %
          </span>
        </div>

        <div className="mt-3 space-y-3">
          {state.nodalPoints.map((np) => (
            <div key={np.id}>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <MapPin className="h-3 w-3 text-blue-600" />
                  {np.name}
                </span>
                <span className="font-bold text-slate-900">{np.utilisationPct}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    np.utilisationPct >= 85
                      ? 'bg-amber-500'
                      : 'bg-gradient-to-r from-[#1A73E8] to-[#1E8E3E]'
                  }`}
                  style={{ width: `${np.utilisationPct}%` }}
                />
              </div>
              <p className="mt-0.5 text-[10px] text-slate-500">
                {np.activeAutos} HOP Autos • {np.pmpmlBays} PMPML Bays
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Simulated Wallet Ledger */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Simulated Wallet &amp; Escrow Ledger
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-600">
            ALL TRANSACTIONS SIMULATED
          </span>
        </div>

        <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
          {ledger.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                      entry.status === 'LOCKED'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {entry.type}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-700">
                    {entry.journeyId}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-900">{entry.party}</p>
                <p className="text-[11px] text-slate-500">{entry.description}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {entry.timestamp} • Simulated Ledger
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-extrabold ${
                    entry.direction === 'LOCK'
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {entry.direction === 'LOCK' ? '🔒 ' : '+'}₹{entry.amount}
                </p>
                <span className="text-[9px] font-bold text-slate-500">
                  {entry.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
  accent: 'blue' | 'emerald' | 'amber';
}

const KpiCard: React.FC<KpiCardProps> = ({ icon, label, value, subtext, accent }) => {
  const bg =
    accent === 'blue'
      ? 'bg-blue-50'
      : accent === 'emerald'
      ? 'bg-emerald-50'
      : 'bg-amber-50';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-500">{label}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-xl ${bg}`}>
          {icon}
        </span>
      </div>
      <p className="mt-1.5 text-xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
        {subtext}
      </p>
    </div>
  );
};
