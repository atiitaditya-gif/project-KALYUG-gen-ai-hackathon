/**
 * KALYUG decision logic: turns an AQI number into a ZONE with pros and cons.
 * Pure functions only (no DOM, no network) so they are easy to test.
 * Scale: US AQI (0-500).
 */

export const ZONES = Object.freeze([
  {
    max: 50,
    name: "HEALTHY ZONE",
    color: "#2fbf71",
    summary: "Air is clean. Outdoor life is safe for everyone.",
    pros: [
      "Safe for outdoor exercise, children and elderly people",
      "Windows can stay open for fresh air",
      "Best visibility and lowest health risk",
    ],
    cons: ["No meaningful risk; very sensitive people may still notice pollen"],
  },
  {
    max: 100,
    name: "GOOD ZONE",
    color: "#c9d83a",
    summary: "Air is acceptable. Only a few very sensitive people are affected.",
    pros: [
      "Normal outdoor activity is fine for most people",
      "Natural ventilation is generally safe",
    ],
    cons: [
      "Unusually sensitive people may feel mild throat or eye irritation",
      "Long, hard exercise near traffic is best limited",
    ],
  },
  {
    max: 150,
    name: "NORMAL ZONE",
    color: "#f2a93b",
    summary: "Air is neither good nor bad. Sensitive groups should be careful.",
    pros: [
      "Healthy adults can still go about the day normally",
      "Short outdoor trips are fine",
    ],
    cons: [
      "Asthma, heart and lung patients, children and elderly may feel symptoms",
      "Reduce long or intense outdoor exercise",
    ],
  },
  {
    max: 200,
    name: "BAD ZONE",
    color: "#e5603d",
    summary: "Air is unhealthy. Everyone may start to feel effects.",
    pros: [
      "Indoor air with a purifier or closed windows stays fairly safe",
      "A well-fitted mask (N95) gives real protection outside",
    ],
    cons: [
      "Coughing, eye irritation and breathing discomfort are common",
      "Avoid outdoor exercise and keep children indoors",
      "Poor visibility and haze",
    ],
  },
  {
    max: Infinity,
    name: "HELL ZONE",
    color: "#d9486a",
    summary: "Air is hazardous. Stay indoors and protect your lungs.",
    pros: ["Only benefit: a clear warning to take every precaution at once"],
    cons: [
      "Serious risk of breathing problems, heart strain and asthma attacks",
      "Everyone should avoid going outside; use an N95 mask if you must",
      "Keep windows shut and run an air purifier",
      "Schools and outdoor work are often suspended",
    ],
  },
]);

/** Return the zone for an AQI value, or null for invalid input. */
export function classifyAqi(aqi) {
  if (typeof aqi !== "number" || !Number.isFinite(aqi) || aqi < 0) return null;
  const value = Math.round(aqi);
  return ZONES.find((zone) => value <= zone.max) ?? null;
}

/** Names are always shown in CAPITAL LETTERS, with tidy spacing. */
export function formatName(name) {
  return String(name ?? "").trim().replace(/\s+/g, " ").toLocaleUpperCase("en");
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** How the 3D air should look: more AQI = denser, faster, more turbulent. */
export function particleProfile(aqi) {
  const a = clamp(Number.isFinite(aqi) ? aqi : 0, 0, 500);
  return {
    count: Math.round(clamp(250 + a * 6, 250, 3000)),
    speed: 0.0008 + (a / 500) * 0.004,
    jitter: 0.002 + (a / 500) * 0.02,
    opacity: 0.45 + (a / 500) * 0.4,
  };
}
