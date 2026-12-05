import React, { useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ApiKeysModalProps {
  open: boolean;
  onClose: () => void;
}

export const ApiKeysModal: React.FC<ApiKeysModalProps> = ({ open, onClose }) => {
  const { runtimeKeys, setRuntimeKeys, notify } = useApp();
  const [gemini, setGemini] = useState(runtimeKeys.geminiApiKey);
  const [maps, setMaps] = useState(runtimeKeys.googleMapsApiKey);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setRuntimeKeys({
      geminiApiKey: gemini.trim(),
      googleMapsApiKey: maps.trim(),
    });
    notify(
      'API Configuration Saved',
      'Optional Gemini & Google Maps keys updated in browser storage.',
      'info'
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Optional Live API Keys
              </h3>
              <p className="text-[11px] text-slate-500">
                Works out-of-the-box with built-in fallbacks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Gemini API Key (Optional)
            </label>
            <input
              type="password"
              value={gemini}
              onChange={(e) => setGemini(e.target.value)}
              placeholder="AIza... (leave blank for demo AI fallback)"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Google Maps JavaScript API Key (Optional)
            </label>
            <input
              type="password"
              value={maps}
              onChange={(e) => setMaps(e.target.value)}
              placeholder="AIza... (leave blank for interactive Pune corridor map)"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1A73E8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Save Keys
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
