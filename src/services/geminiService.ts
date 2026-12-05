import { GeminiRecommendation, RouteOption } from '../types';

const GEMINI_API_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export function buildFallbackRecommendation(
  source: string,
  destination: string,
  routes: RouteOption[]
): GeminiRecommendation {
  const optA = routes.find((r) => r.id === 'A') ?? routes[0];
  const optC = routes.find((r) => r.id === 'C') ?? routes[routes.length - 1];
  const timeSaved = Math.max(10, optC.totalDurationMins - optA.totalDurationMins);
  const moneySaved = Math.max(50, optC.totalFare - optA.totalFare);

  return {
    recommendedRouteId: 'A',
    headline: `Option A (Auto + Metro + Auto) is optimal for ${source.split(',')[0]} → ${destination.split(',')[0]}`,
    explanation: `Saves ${timeSaved} mins and ₹${moneySaved} compared to a Direct Auto while avoiding Baner Phata and University Circle peak congestion. Your first-mile HOP auto connects directly to Wakad Metro Nodal Point with zero Metro queue via a single QR pass.`,
    highlights: [
      `${timeSaved} mins faster than Direct Auto`,
      `₹${moneySaved} cheaper (₹${optA.totalFare} total locked fare)`,
      'Guaranteed HOP auto at both Metro endpoints',
    ],
    source: 'fallback',
    generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export async function getGeminiRouteRecommendation(
  source: string,
  destination: string,
  routes: RouteOption[],
  runtimeApiKey?: string
): Promise<GeminiRecommendation> {
  const apiKey = (runtimeApiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return buildFallbackRecommendation(source, destination, routes);
  }

  const routeSummary = routes
    .map(
      (r) =>
        `Option ${r.id} (${r.name}): ${r.totalDurationMins} mins, ₹${r.totalFare}, ${r.transfers} transfers. ${r.trafficNote}`
    )
    .join('\n');

  const prompt = `You are the AI Urban Mobility Assistant for "One Pass Pune (OPP)".
A commuter is traveling from "${source}" to "${destination}".
Evaluate these 3 multimodal options:
${routeSummary}

Return ONLY valid JSON with this exact shape (no markdown fences):
{
  "recommendedRouteId": "A" | "B" | "C",
  "headline": "concise 10-14 word recommendation headline",
  "explanation": "2 concise sentences explaining why this option wins on time, cost, and Pune traffic.",
  "highlights": ["3 short bullet strings under 45 chars each"]
}`;

  try {
    const response = await fetch(`${GEMINI_API_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 320,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    const recId = parsed.recommendedRouteId;
    if (recId !== 'A' && recId !== 'B' && recId !== 'C') {
      throw new Error('Invalid route id from Gemini');
    }

    return {
      recommendedRouteId: recId,
      headline: String(parsed.headline || 'Option A Recommended by Gemini AI'),
      explanation: String(
        parsed.explanation ||
          buildFallbackRecommendation(source, destination, routes).explanation
      ),
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights.slice(0, 3).map(String)
        : buildFallbackRecommendation(source, destination, routes).highlights,
      source: 'gemini',
      generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch {
    return buildFallbackRecommendation(source, destination, routes);
  }
}
