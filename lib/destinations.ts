export type Destination = {
  name: string;
  /** shown under the name, e.g. "Portugal" */
  country?: string;
  /** ISO 3166-1 alpha-2, used for the flag */
  cc?: string;
  lat: number | null;
  lng: number | null;
};

/** 🇵🇹 from "PT". Renders as letters on some desktop systems, which is fine. */
export function flag(cc?: string) {
  if (!cc || cc.length !== 2) return "📍";
  return String.fromCodePoint(
    ...[...cc.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
  );
}

export const POPULAR: Destination[] = [
  { name: "Paris", country: "France", cc: "FR", lat: 48.8566, lng: 2.3522 },
  { name: "Lisbon", country: "Portugal", cc: "PT", lat: 38.7223, lng: -9.1393 },
  { name: "Rome", country: "Italy", cc: "IT", lat: 41.9028, lng: 12.4964 },
  { name: "Florence", country: "Italy", cc: "IT", lat: 43.7696, lng: 11.2558 },
  { name: "Barcelona", country: "Spain", cc: "ES", lat: 41.3874, lng: 2.1686 },
  { name: "Madrid", country: "Spain", cc: "ES", lat: 40.4168, lng: -3.7038 },
  {
    name: "London",
    country: "United Kingdom",
    cc: "GB",
    lat: 51.5074,
    lng: -0.1278,
  },
  {
    name: "Amsterdam",
    country: "Netherlands",
    cc: "NL",
    lat: 52.3676,
    lng: 4.9041,
  },
  {
    name: "Copenhagen",
    country: "Denmark",
    cc: "DK",
    lat: 55.6761,
    lng: 12.5683,
  },
  { name: "Athens", country: "Greece", cc: "GR", lat: 37.9838, lng: 23.7275 },
  {
    name: "Istanbul",
    country: "Türkiye",
    cc: "TR",
    lat: 41.0082,
    lng: 28.9784,
  },
  {
    name: "Marrakech",
    country: "Morocco",
    cc: "MA",
    lat: 31.6295,
    lng: -7.9811,
  },
  {
    name: "Cape Town",
    country: "South Africa",
    cc: "ZA",
    lat: -33.9249,
    lng: 18.4241,
  },
  {
    name: "Dubai",
    country: "United Arab Emirates",
    cc: "AE",
    lat: 25.2048,
    lng: 55.2708,
  },
  { name: "Tokyo", country: "Japan", cc: "JP", lat: 35.6762, lng: 139.6503 },
  { name: "Kyoto", country: "Japan", cc: "JP", lat: 35.0116, lng: 135.7681 },
  {
    name: "Seoul",
    country: "South Korea",
    cc: "KR",
    lat: 37.5665,
    lng: 126.978,
  },
  {
    name: "Bangkok",
    country: "Thailand",
    cc: "TH",
    lat: 13.7563,
    lng: 100.5018,
  },
  {
    name: "Singapore",
    country: "Singapore",
    cc: "SG",
    lat: 1.3521,
    lng: 103.8198,
  },
  {
    name: "Sydney",
    country: "Australia",
    cc: "AU",
    lat: -33.8688,
    lng: 151.2093,
  },
  {
    name: "New York",
    country: "United States",
    cc: "US",
    lat: 40.7128,
    lng: -74.006,
  },
  {
    name: "Los Angeles",
    country: "United States",
    cc: "US",
    lat: 34.0522,
    lng: -118.2437,
  },
  {
    name: "San Francisco",
    country: "United States",
    cc: "US",
    lat: 37.7749,
    lng: -122.4194,
  },
  {
    name: "Mexico City",
    country: "Mexico",
    cc: "MX",
    lat: 19.4326,
    lng: -99.1332,
  },
  {
    name: "Buenos Aires",
    country: "Argentina",
    cc: "AR",
    lat: -34.6037,
    lng: -58.3816,
  },
];

type GeoResult = {
  name: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude: number;
  longitude: number;
};

/** City/town search via Open-Meteo's free geocoder. Returns [] on any failure. */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<Destination[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`,
      { signal },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: GeoResult[] };
    const seen = new Set<string>();
    const out: Destination[] = [];
    for (const r of data.results ?? []) {
      const key = `${r.name}|${r.admin1 ?? ""}|${r.country_code ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name: r.name,
        country: [r.admin1, r.country].filter(Boolean).join(", ") || undefined,
        cc: r.country_code,
        lat: r.latitude,
        lng: r.longitude,
      });
    }
    return out;
  } catch {
    return [];
  }
}
