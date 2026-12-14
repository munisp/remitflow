// Reference quotes only. Never use indicative values as a settlement instruction.
type Entry = {rate: number; expires: number};
const cache = new Map<string, Entry>();
export async function getFxRate(source: string, target: string, request = fetch, clock = Date.now) {
  const supported = Intl.supportedValuesOf("currency");
  if (![source, target].every(c => /^[A-Z]{3}$/.test(c) && supported.includes(c))) {
    throw Error("Unsupported currency");
  }
  if (source === target) return 1;
  const key = source + "/" + target;
  const cached = cache.get(key);
  if (cached && cached.expires > clock()) return cached.rate;
  const response = await request("https://api.exchangerate-api.com/v4/latest/" + source,
    { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw Error("FX provider unavailable");
  const data = await response.json() as {base:string; time_last_updated:number; rates:Record<string,number>};
  const rate = data.rates?.[target];
  const asOf = data.time_last_updated * 1000;
  const now = clock();
  const expiry = asOf + 24 * 60 * 60 * 1000;
  if (data.base !== source || !Number.isSafeInteger(data.time_last_updated) ||
      asOf > now || expiry <= now || !Number.isFinite(rate) || rate <= 0) {
    throw Error("Missing, stale or invalid FX rate");
  }
  cache.set(key, {rate, expires: Math.min(now + 30000, expiry)});
  return rate;
}
