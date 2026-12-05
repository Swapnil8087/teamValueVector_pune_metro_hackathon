import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CarFront,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DriverView: React.FC = () => {
  const {
    state,
    setActiveTab,
    toggleDriverAvailability,
    driverAcceptRide,
    driverValidateQr,
    driverCompleteRide,
  } = useApp();

  const { driver, activeJourney } = state;
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const firstLeg = activeJourney?.legs.find(
    (l) => l.role === 'first_mile' || l.role === 'direct'
  );

  const hasIncomingRequest =
    Boolean(activeJourney) &&
    Boolean(firstLeg) &&
    activeJourney!.status !== 'COMPLETED' &&
    !firstLeg!.settled;

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore stop errors if already stopped
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startCameraScanner = async () => {
    setCameraError(null);
    try {
      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        setCameraError('No camera detected on this device. Use Simulated Scan below.');
        return;
      }

      setCameraActive(true);
      // Wait for DOM mount of reader container
      window.setTimeout(async () => {
        try {
          const qr = new Html5Qrcode('opp-driver-qr-reader');
          scannerRef.current = qr;
          await qr.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 200, height: 200 } },
            (decodedText) => {
              const res = driverValidateQr(decodedText);
              if (res.ok) {
                stopCamera();
              }
            },
            () => {
              // Ignore per-frame decode misses
            }
          );
        } catch {
          setCameraError(
            'Camera permission denied or unavailable. Use Simulated QR Validation below.'
          );
          setCameraActive(false);
        }
      }, 100);
    } catch {
      setCameraError(
        'Camera access unavailable in this browser context. Use Simulated QR Validation below.'
      );
      setCameraActive(false);
    }
  };

  const handleSimulatedScan = () => {
    if (!activeJourney) return;
    driverValidateQr(activeJourney.qrPayload);
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    driverValidateQr(manualInput);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Driver Profile & Availability Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-4 text-white shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-900 shadow-sm">
              <CarFront className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold">{driver.name}</h2>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  <Star className="h-2.5 w-2.5 fill-amber-300" />
                  {driver.rating}
                </span>
              </div>
              <p className="font-mono text-xs font-semibold text-blue-200">
                Auto {driver.vehicleNumber}
              </p>
              <p className="text-[11px] text-slate-300">{driver.nodalHub}</p>
            </div>
          </div>

          {/* Availability Toggle */}
          <button
            type="button"
            onClick={toggleDriverAvailability}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold transition ${
              driver.isAvailable
                ? 'bg-emerald-500 text-white shadow-sm hover:bg-emerald-600'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                driver.isAvailable ? 'bg-white animate-pulse' : 'bg-slate-400'
              }`}
            />
            {driver.isAvailable ? 'Online' : 'Offline'}
          </button>
        </div>

        {/* Driver Earnings Summary */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="flex items-center gap-1 text-[10px] font-medium text-blue-200 uppercase">
              <Wallet className="h-3 w-3" />
              Driver Ledger (Simulated)
            </p>
            <p className="mt-1 flex items-center text-xl font-extrabold">
              <IndianRupee className="h-4 w-4" />
              {driver.walletEarnings}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="flex items-center gap-1 text-[10px] font-medium text-blue-200 uppercase">
              <CheckCircle2 className="h-3 w-3" />
              Today&apos;s HOP Rides
            </p>
            <p className="mt-1 text-xl font-extrabold">{driver.todayTripsCount}</p>
          </div>
        </div>
      </div>

      {/* Incoming HOP Request */}
      {hasIncomingRequest && activeJourney && firstLeg ? (
        <div className="rounded-3xl border-2 border-blue-500 bg-white p-4 shadow-md">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-extrabold text-blue-800">
              <span className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />
              Incoming HOP Request
            </span>
            <span className="font-mono text-xs font-bold text-slate-700">
              {activeJourney.journeyId}
            </span>
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  Pickup: {firstLeg.from}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-blue-600" />
                  Drop: {firstLeg.to}
                </div>
              </div>
              <div className="text-right">
                <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-sm font-extrabold text-emerald-900">
                  ₹{firstLeg.fare}
                </span>
                <p className="mt-1 text-[10px] font-medium text-slate-500">
                  Locked in Escrow
                </p>
              </div>
            </div>
          </div>

          {/* Step 1: Accept Ride */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={driverAcceptRide}
              disabled={activeJourney.driverAccepted}
              className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-xs font-bold transition ${
                activeJourney.driverAccepted
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'bg-[#1A73E8] text-white shadow-sm hover:bg-blue-700'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              {activeJourney.driverAccepted ? 'Ride Accepted ✓' : 'Accept Ride'}
            </button>

            <button
              type="button"
              onClick={driverCompleteRide}
              disabled={!activeJourney.driverAccepted}
              className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-xs font-bold transition ${
                activeJourney.driverAccepted
                  ? 'bg-[#1E8E3E] text-white shadow-sm hover:bg-emerald-700'
                  : 'cursor-not-allowed bg-slate-100 text-slate-400'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              Complete Ride
            </button>
          </div>

          {/* Step 2: Passenger QR Scanner & Validation */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-blue-700" />
                <h3 className="text-xs font-bold text-slate-900">
                  Passenger One Pass QR Scanner
                </h3>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeJourney.qrValidated
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {activeJourney.qrValidated ? 'QR Validated ✓' : 'Awaiting Scan'}
              </span>
            </div>

            {activeJourney.qrValidated ? (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Journey {activeJourney.journeyId} validated at{' '}
                  {activeJourney.qrValidatedAt}. Ready to complete ride!
                </span>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {/* Device Camera Scanner */}
                <div className="flex gap-2">
                  {!cameraActive ? (
                    <button
                      type="button"
                      onClick={startCameraScanner}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                    >
                      <Camera className="h-3.5 w-3.5 text-blue-600" />
                      Scan Camera QR
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                    >
                      <CameraOff className="h-3.5 w-3.5" />
                      Stop Camera
                    </button>
                  )}

                  {/* Simulated Fallback Button */}
                  <button
                    type="button"
                    onClick={handleSimulatedScan}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    Simulate QR Scan
                  </button>
                </div>

                {cameraActive && (
                  <div
                    id="opp-driver-qr-reader"
                    className="overflow-hidden rounded-xl border border-slate-300 bg-black"
                  />
                )}

                {cameraError && (
                  <p className="rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                    {cameraError}
                  </p>
                )}

                {/* Manual Journey ID fallback */}
                <form onSubmit={handleManualVerify} className="flex gap-1.5">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder={`Enter ID (e.g. ${activeJourney.journeyId})`}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-800 outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Verify
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Clock className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            {activeJourney?.status === 'FIRST_MILE_COMPLETED' ||
            activeJourney?.status === 'METRO_IN_PROGRESS' ||
            activeJourney?.status === 'METRO_COMPLETED' ||
            activeJourney?.status === 'LAST_MILE_IN_PROGRESS'
              ? 'First-Mile Auto Trip Completed!'
              : 'No Pending HOP Auto Requests'}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {activeJourney && firstLeg?.settled
              ? `₹${firstLeg.fare} (simulated) credited for ${activeJourney.journeyId}. Commuter is continuing via Pune Metro.`
              : 'Book a journey in Commuter Mode to dispatch a live HOP request to Rajesh.'}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            {activeJourney && firstLeg?.settled ? (
              <button
                type="button"
                onClick={() => setActiveTab('pass')}
                className="rounded-xl bg-[#1A73E8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Continue Metro Leg in Pass →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('commuter')}
                className="rounded-xl bg-[#1A73E8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Plan Commuter Journey →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Driver Trip & Earnings History */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Earnings &amp; Trip History
          </h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
            SIMULATED LEDGER
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {driver.tripHistory.map((trip) => (
            <div
              key={trip.id}
              className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-slate-800">
                    {trip.journeyId}
                  </span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                    SIMULATED
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-700">
                  {trip.routeLabel}
                </p>
                <p className="text-[10px] text-slate-500">
                  {trip.passengerName} • {trip.timestamp}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-emerald-700">
                  +₹{trip.fare}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  {trip.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
