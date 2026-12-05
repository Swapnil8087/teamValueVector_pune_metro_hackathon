import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Bus,
  CarFront,
  CheckCircle2,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JourneyStatus } from '../types';

const PROGRESS_STEPS: { key: string; label: string; statuses: JourneyStatus[] }[] = [
  {
    key: 'booked',
    label: 'Booked',
    statuses: [
      'BOOKED',
      'FIRST_MILE_IN_PROGRESS',
      'FIRST_MILE_COMPLETED',
      'METRO_IN_PROGRESS',
      'METRO_COMPLETED',
      'LAST_MILE_IN_PROGRESS',
      'COMPLETED',
    ],
  },
  {
    key: 'first_mile',
    label: '1st Mile',
    statuses: [
      'FIRST_MILE_IN_PROGRESS',
      'FIRST_MILE_COMPLETED',
      'METRO_IN_PROGRESS',
      'METRO_COMPLETED',
      'LAST_MILE_IN_PROGRESS',
      'COMPLETED',
    ],
  },
  {
    key: 'metro',
    label: 'Metro',
    statuses: [
      'METRO_IN_PROGRESS',
      'METRO_COMPLETED',
      'LAST_MILE_IN_PROGRESS',
      'COMPLETED',
    ],
  },
  {
    key: 'last_mile',
    label: 'Last Mile',
    statuses: ['LAST_MILE_IN_PROGRESS', 'COMPLETED'],
  },
  {
    key: 'done',
    label: 'Settled',
    statuses: ['COMPLETED'],
  },
];

export const DigitalPassView: React.FC = () => {
  const {
    state,
    setActiveTab,
    addToGoogleWallet,
    startFirstMile,
    completeAutoTrip,
    enterMetro,
    exitMetro,
    startLastMile,
    completeJourney,
  } = useApp();

  const journey = state.activeJourney;

  if (!journey) {
    return (
      <div className="space-y-4 pb-6">
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <QrCode className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No Active Digital One Pass
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Plan a journey from Wakad to Shivajinagar and click{' '}
            <span className="font-semibold text-slate-700">Book Journey</span> to
            generate your unified QR pass and Google Wallet ticket.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('commuter')}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#1A73E8] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            Go to Journey Planner
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const completedStepsCount = PROGRESS_STEPS.filter((s) =>
    s.statuses.includes(journey.status)
  ).length;
  const progressPct = Math.round((completedStepsCount / PROGRESS_STEPS.length) * 100);

  const nextActionKey = (() => {
    switch (journey.status) {
      case 'BOOKED':
        return 'start_first';
      case 'FIRST_MILE_IN_PROGRESS':
        return 'complete_auto';
      case 'FIRST_MILE_COMPLETED':
        return 'enter_metro';
      case 'METRO_IN_PROGRESS':
        return 'exit_metro';
      case 'METRO_COMPLETED':
        return 'start_last';
      case 'LAST_MILE_IN_PROGRESS':
        return 'complete_journey';
      default:
        return 'none';
    }
  })();

  return (
    <div className="space-y-4 pb-6">
      {/* Google Wallet Style Pass Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">
        {/* Top Brand Header */}
        <div className="bg-gradient-to-r from-[#1A73E8] via-[#1558B0] to-[#1E8E3E] px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide uppercase">
                  One Pass Pune • Google Wallet
                </p>
                <p className="text-[11px] text-blue-100">
                  {journey.routeName} • {journey.bookedAt}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900">
              SIMULATED PASS
            </span>
          </div>

          {/* Route Summary */}
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
            <div>
              <p className="text-[10px] font-medium text-blue-100 uppercase">From</p>
              <p className="text-sm font-bold">{journey.source.split(',')[0]}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-emerald-200" />
            <div className="text-right">
              <p className="text-[10px] font-medium text-blue-100 uppercase">To</p>
              <p className="text-sm font-bold">{journey.destination.split(',')[0]}</p>
            </div>
          </div>
        </div>

        {/* QR Code + Journey ID */}
        <div className="p-4">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center">
            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <QRCodeSVG
                value={journey.qrPayload}
                size={152}
                level="M"
                includeMargin={false}
              />
            </div>

            <div className="mt-3">
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Unique Journey Identifier
              </p>
              <p className="mt-0.5 font-mono text-base font-extrabold tracking-wide text-slate-900">
                {journey.journeyId}
              </p>
            </div>

            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              QR encodes Journey ID only — zero payment credentials
            </div>

            {/* Add to Google Wallet button */}
            <button
              type="button"
              onClick={addToGoogleWallet}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                journey.addedToGoogleWallet
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <CreditCard className="h-4 w-4" />
              {journey.addedToGoogleWallet
                ? 'Saved to Google Wallet (Simulated)'
                : 'Add to Google Wallet (Simulated)'}
            </button>
          </div>

          {/* Escrow & Fare Summary */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-center">
              <p className="text-[10px] font-semibold text-slate-500">Total Fare</p>
              <p className="mt-0.5 text-base font-extrabold text-slate-900">
                ₹{journey.totalFare}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-2.5 text-center">
              <p className="text-[10px] font-semibold text-amber-800">Escrow Locked</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-base font-extrabold text-amber-900">
                <Lock className="h-3 w-3" />₹{journey.lockedEscrow}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-center">
              <p className="text-[10px] font-semibold text-emerald-800">Settled</p>
              <p className="mt-0.5 text-base font-extrabold text-emerald-900">
                ₹{journey.settledAmount}
              </p>
            </div>
          </div>

          {/* Trip Progress Bar */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Trip Progress</span>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                {journey.status.replace(/_/g, ' ')} • {progressPct}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#1A73E8] to-[#1E8E3E] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-1">
              {PROGRESS_STEPS.map((step) => {
                const active = step.statuses.includes(journey.status);
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`mx-auto h-2 w-2 rounded-full ${
                        active ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                    />
                    <p
                      className={`mt-1 text-[10px] font-semibold ${
                        active ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Transport Legs Breakdown */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Multimodal Journey Legs ({journey.legs.length})
          </h3>
          <span className="text-[10px] font-semibold text-slate-500">
            Driver QR Validated: {journey.qrValidated ? 'Yes ✓' : 'Pending'}
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {journey.legs.map((leg, idx) => (
            <div
              key={leg.id}
              className={`rounded-2xl border p-3 transition ${
                leg.status === 'COMPLETED'
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : leg.status === 'IN_PROGRESS'
                  ? 'border-blue-300 bg-blue-50/60 ring-2 ring-blue-100'
                  : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      leg.mode === 'METRO'
                        ? 'bg-blue-100 text-blue-700'
                        : leg.mode === 'PMPML'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {leg.mode === 'METRO' ? (
                      <TrainFront className="h-4 w-4" />
                    ) : leg.mode === 'PMPML' ? (
                      <Bus className="h-4 w-4" />
                    ) : (
                      <CarFront className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Leg {idx + 1}: {leg.title}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {leg.from} → {leg.to}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {leg.operatorName} • {leg.vehicleCode} • ~{leg.durationMins} min
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900">₹{leg.fare}</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                      leg.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : leg.status === 'IN_PROGRESS'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {leg.status.replace('_', ' ')}
                  </span>
                  <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
                    {leg.settled ? 'Settled ✓' : 'In Escrow'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Journey Simulator Controls */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Interactive Journey Controls
            </h3>
            <p className="text-[11px] text-slate-500">
              Simulate commuter checkpoints or coordinate with Driver Mode
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('driver')}
            className="rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
          >
            Open Driver Mode →
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <ActionButton
            label="Start First Mile"
            highlighted={nextActionKey === 'start_first'}
            completed={
              journey.status !== 'BOOKED'
            }
            onClick={startFirstMile}
          />
          <ActionButton
            label="Complete Auto Trip"
            highlighted={nextActionKey === 'complete_auto'}
            completed={
              ['FIRST_MILE_COMPLETED', 'METRO_IN_PROGRESS', 'METRO_COMPLETED', 'LAST_MILE_IN_PROGRESS', 'COMPLETED'].includes(
                journey.status
              )
            }
            onClick={completeAutoTrip}
          />
          <ActionButton
            label="Enter Metro"
            highlighted={nextActionKey === 'enter_metro'}
            completed={
              ['METRO_IN_PROGRESS', 'METRO_COMPLETED', 'LAST_MILE_IN_PROGRESS', 'COMPLETED'].includes(
                journey.status
              )
            }
            onClick={enterMetro}
          />
          <ActionButton
            label="Exit Metro"
            highlighted={nextActionKey === 'exit_metro'}
            completed={
              ['METRO_COMPLETED', 'LAST_MILE_IN_PROGRESS', 'COMPLETED'].includes(
                journey.status
              )
            }
            onClick={exitMetro}
          />
          <ActionButton
            label="Start Last Mile"
            highlighted={nextActionKey === 'start_last'}
            completed={
              ['LAST_MILE_IN_PROGRESS', 'COMPLETED'].includes(journey.status)
            }
            onClick={startLastMile}
          />
          <ActionButton
            label="Complete Journey"
            highlighted={nextActionKey === 'complete_journey'}
            completed={journey.status === 'COMPLETED'}
            onClick={completeJourney}
          />
        </div>

        {journey.status === 'COMPLETED' && (
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-emerald-900">
                  Journey Completed! ₹{journey.totalFare} Settled
                </p>
                <p className="text-[11px] text-emerald-700">
                  Inspect final settlements in Admin Dashboard.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="rounded-xl bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-800"
            >
              Admin →
            </button>
          </div>
        )}
      </div>

      {/* Simulated Disclaimer */}
      <p className="text-center text-[11px] text-slate-400">
        <Sparkles className="mr-1 inline h-3 w-3" />
        Prototype simulation: All fares, escrow locks, and passes are simulated demo data.
      </p>
    </div>
  );
};

interface ActionButtonProps {
  label: string;
  highlighted: boolean;
  completed: boolean;
  onClick: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  highlighted,
  completed,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs font-bold transition active:scale-[0.98] ${
        completed
          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
          : highlighted
          ? 'bg-[#1A73E8] text-white shadow-sm ring-2 ring-blue-200 hover:bg-blue-700'
          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
      }`}
    >
      <span>{label}</span>
      {completed ? (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
      ) : highlighted ? (
        <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px] uppercase">
          Next
        </span>
      ) : null}
    </button>
  );
};
