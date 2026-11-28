/** Live data from Open-Meteo (free, no API key needed). */
import { formatName } from "./aqi.js";

const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const CURRENT = "us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide";

/** One request for all regions keeps network use low. */
export function buildUrl(regions) {
  const lat = regions.map((r) => r.lat).join(",");
  const lon = regions.map((r) => r.lon).join(",");
  return `${AIR_URL}?latitude=${lat}&longitude=${lon}&current=${CURRENT}&timezone=auto`;
}

/** Open-Meteo returns an object for one place and an array for many. */
export function parseResponse(data, regions) {
  const list = Array.isArray(data) ? data : [data];
  return regions.map((region, i) => {
    const current = list[i]?.current ?? {};
    return {
      name: formatName(region.name),
      lat: region.lat,
      lon: region.lon,
      aqi: Number.isFinite(current.us_aqi) ? current.us_aqi : null,
      time: current.time ?? null,
      pollutants: {
        "PM2.5": current.pm2_5,
        PM10: current.pm10,
        CO: current.carbon_monoxide,
        NO2: current.nitrogen_dioxide,
        O3: current.ozone,
        SO2: current.sulphur_dioxide,
      },
    };
  });
}

async function getJson(url, fetchFn) {
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export async function fetchRegions(regions, fetchFn = fetch) {
  return parseResponse(await getJson(buildUrl(regions), fetchFn), regions);
}

/** Find a place by name; returns a region object or null. */
export async function searchRegion(query, fetchFn = fetch) {
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=1&language=en`;
  const hit = (await getJson(url, fetchFn)).results?.[0];
  return hit ? { name: formatName(hit.name), lat: hit.latitude, lon: hit.longitude } : null;
}
