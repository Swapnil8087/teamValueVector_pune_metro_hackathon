let mapsScriptPromise: Promise<boolean> | null = null;

declare global {
  interface Window {
    google?: {
      maps?: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown;
        Marker: new (opts: Record<string, unknown>) => unknown;
        Polyline: new (opts: Record<string, unknown>) => unknown;
        DirectionsService?: unknown;
        SymbolPath?: { CIRCLE: unknown };
      };
    };
  }
}

export function getEffectiveMapsKey(runtimeKey?: string): string {
  return (runtimeKey || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
}

export function loadGoogleMapsScript(runtimeKey?: string): Promise<boolean> {
  const apiKey = getEffectiveMapsKey(runtimeKey);
  if (!apiKey) {
    return Promise.resolve(false);
  }
  if (window.google?.maps) {
    return Promise.resolve(true);
  }
  if (mapsScriptPromise) {
    return mapsScriptPromise;
  }

  mapsScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.maps));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return mapsScriptPromise;
}
