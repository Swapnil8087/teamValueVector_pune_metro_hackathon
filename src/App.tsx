import React, { useState } from 'react';
import {
  BarChart3,
  CarFront,
  Compass,
  KeyRound,
  QrCode,
  RotateCcw,
  TrainFront,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { CommuterView } from './components/CommuterView';
import { DigitalPassView } from './components/DigitalPassView';
import { DriverView } from './components/DriverView';
import { AdminView } from './components/AdminView';
import { ToastStack } from './components/ToastStack';
import { ApiKeysModal } from './components/ApiKeysModal';
import { AppTab } from './types';

const AppShell: React.FC = () => {
  const { state, setActiveTab, resetDemo } = useApp();
  const [keysModalOpen, setKeysModalOpen] = useState(false);

  const hasActivePass =
    Boolean(state.activeJourney) && state.activeJourney!.status !== 'COMPLETED';
  const hasDriverRequest =
    Boolean(state.activeJourney) &&
    Boolean(
      state.activeJourney!.legs.find(
        (l) => (l.role === 'first_mile' || l.role === 'direct') && !l.settled
      )
    );

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: boolean;
  }[] = [
    {
      id: 'commuter',
      label: 'Commuter',
      icon: <Compass className="h-4 w-4" />,
    },
    {
      id: 'pass',
      label: 'One Pass',
      icon: <QrCode className="h-4 w-4" />,
      badge: hasActivePass,
    },
    {
      id: 'driver',
      label: 'Driver',
      icon: <CarFront className="h-4 w-4" />,
      badge: hasDriverRequest,
    },
    {
      id: 'admin',
      label: 'Admin',
      icon: <BarChart3 className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100/80">
      <ToastStack />
      <ApiKeysModal open={keysModalOpen} onClose={() => setKeysModalOpen(false)} />

      {/* Mobile-first App Frame */}
      <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-slate-50 shadow-xl ring-1 ring-slate-200/80">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1A73E8] to-[#1E8E3E] text-white shadow-sm">
                <TrainFront className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-extrabold tracking-tight text-slate-900">
                    One Pass Pune
                  </h1>
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-extrabold text-blue-700 ring-1 ring-blue-200">
                    OPP
                  </span>
                </div>
                <p className="text-[10px] font-medium text-slate-500">
                  One Pass. Every Ride. One Seamless Journey.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setKeysModalOpen(true)}
                title="Optional Gemini / Maps API Keys"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Demo
              </button>
            </div>
          </div>

          {/* Transparent Simulation Notice */}
          <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-100/90 px-2.5 py-1 text-[10px] font-medium text-slate-600">
            <span>Hackathon Prototype • All bookings &amp; wallet settlements are simulated</span>
            <span className="font-bold text-emerald-700">Saved locally</span>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 px-3.5 pt-3.5 pb-20">
          {state.activeTab === 'commuter' && <CommuterView />}
          {state.activeTab === 'pass' && <DigitalPassView />}
          {state.activeTab === 'driver' && <DriverView />}
          {state.activeTab === 'admin' && <AdminView />}
        </main>

        {/* Sticky Bottom Tab Navigation */}
        <nav
          aria-label="Primary mode navigation"
          className="sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur-md"
        >
          <div className="grid grid-cols-4 gap-1">
            {navItems.map((item) => {
              const active = state.activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold transition ${
                    active
                      ? 'bg-blue-50 text-[#1A73E8]'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="relative">
                    {item.icon}
                    {item.badge && (
                      <span className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                    )}
                  </div>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
};

export default App;
