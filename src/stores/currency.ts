import { create } from 'zustand'
import { storefrontApi } from '@/services/api'

const CURRENCY_STORAGE_KEY = 'pkl_currency'
const FX_CACHE_STORAGE_KEY = 'pkl_fx_cache'

const LOCALE_CURRENCY_FALLBACK: Record<string, string> = {
  in: 'INR',
  us: 'USD',
  gb: 'GBP',
  uk: 'GBP',
  ca: 'CAD',
  au: 'AUD',
  jp: 'JPY',
  fr: 'EUR',
  de: 'EUR',
  es: 'EUR',
  it: 'EUR',
  nl: 'EUR',
  be: 'EUR',
  at: 'EUR',
  pt: 'EUR',
  ie: 'EUR',
  sg: 'SGD',
  ae: 'AED',
}

function readStoredCurrency(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const val = window.localStorage.getItem(CURRENCY_STORAGE_KEY)
    return val ? val.toUpperCase() : null
  } catch {
    return null
  }
}

function writeStoredCurrency(code: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, code.toUpperCase())
  } catch {
    // ignore private-mode storage errors
  }
}

function readCachedFx(): { rates: Record<string, number>; fetchedAt: string | null; gatewayCurrency: string } {
  if (typeof window === 'undefined') return { rates: { USD: 1 }, fetchedAt: null, gatewayCurrency: 'USD' }
  try {
    const raw = window.localStorage.getItem(FX_CACHE_STORAGE_KEY)
    if (!raw) return { rates: { USD: 1 }, fetchedAt: null, gatewayCurrency: 'USD' }
    const parsed = JSON.parse(raw) as { rates?: Record<string, number>; fetchedAt?: string | null; gatewayCurrency?: string; ts?: number }
    if (parsed?.rates && typeof parsed.rates === 'object' && (!parsed.ts || Date.now() - parsed.ts < 86_400_000)) {
      return {
        rates: { USD: 1, ...parsed.rates },
        fetchedAt: parsed.fetchedAt || null,
        gatewayCurrency: parsed.gatewayCurrency ? String(parsed.gatewayCurrency).toUpperCase() : 'USD',
      }
    }
  } catch {
    // ignore malformed storage
  }
  return { rates: { USD: 1 }, fetchedAt: null, gatewayCurrency: 'USD' }
}

function writeCachedFx(rates: Record<string, number>, fetchedAt: string | null, gatewayCurrency: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      FX_CACHE_STORAGE_KEY,
      JSON.stringify({ rates, fetchedAt, gatewayCurrency: gatewayCurrency.toUpperCase(), ts: Date.now() })
    )
  } catch {
    // ignore private-mode storage errors
  }
}

function inferCurrencyFromLocale(rates: Record<string, number>): string | null {
  if (typeof navigator === 'undefined') return null
  const locales = [navigator.language, ...(navigator.languages || [])].filter(Boolean)
  for (const loc of locales) {
    const parts = loc.toLowerCase().split(/[-_]/)
    const region = parts[1] || parts[0]
    const candidate = LOCALE_CURRENCY_FALLBACK[region]
    if (candidate && rates[candidate] > 0) {
      return candidate
    }
  }
  return null
}

const initialFx = readCachedFx()
const initialStored = readStoredCurrency()
const initialCurrency = initialStored && initialFx.rates[initialStored] > 0 ? initialStored : 'USD'
const initialSupported = Object.keys(initialFx.rates)
  .filter((k) => initialFx.rates[k] > 0)
  .sort((a, b) => (a === 'USD' ? -1 : b === 'USD' ? 1 : a.localeCompare(b)))

interface CurrencyState {
  currency: string;
  gatewayCurrency: string;
  rates: Record<string, number>;
  fetchedAt: string | null;
  detectedCountry: string | null;
  supportedCurrencies: string[];
  initialized: boolean;
  initCurrency: () => Promise<void>;
  setCurrency: (code: string) => void;
}

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currency: initialCurrency,
  gatewayCurrency: initialFx.gatewayCurrency,
  rates: initialFx.rates,
  fetchedAt: initialFx.fetchedAt,
  detectedCountry: null,
  supportedCurrencies: initialSupported.length > 0 ? initialSupported : ['USD'],
  initialized: false,

  initCurrency: async () => {
    if (get().initialized) return
    set({ initialized: true })

    try {
      const stored = readStoredCurrency()
      const ratesRes = await storefrontApi.getCurrencyRates().catch(() => null)
      const cachedFx = readCachedFx()

      const rawRates: Record<string, number> =
        ratesRes?.rates && Object.keys(ratesRes.rates).length > 0
          ? { USD: 1, ...ratesRes.rates }
          : cachedFx.rates

      const fetchedAt: string | null = ratesRes?.fetched_at || cachedFx.fetchedAt || null
      const gatewayCurrency: string = String(ratesRes?.gateway_currency || cachedFx.gatewayCurrency || 'USD').toUpperCase()

      if (ratesRes?.rates && Object.keys(ratesRes.rates).length > 0) {
        writeCachedFx(rawRates, fetchedAt, gatewayCurrency)
      }

      const supportedCurrencies = Object.keys(rawRates)
        .filter((k) => rawRates[k] > 0)
        .sort((a, b) => (a === 'USD' ? -1 : b === 'USD' ? 1 : a.localeCompare(b)))

      if (stored && rawRates[stored] > 0) {
        set({
          currency: stored,
          gatewayCurrency,
          rates: rawRates,
          fetchedAt,
          supportedCurrencies: supportedCurrencies.length > 0 ? supportedCurrencies : ['USD'],
        })
        return
      }

      const [countriesRes, detectRes] = await Promise.allSettled([
        storefrontApi.getGeoCountries(),
        storefrontApi.detectGeoCountry(),
      ])

      const countryCurrencyMap: Record<string, string> = {}
      if (countriesRes.status === 'fulfilled' && Array.isArray(countriesRes.value?.countries)) {
        for (const c of countriesRes.value.countries) {
          if (c?.iso2 && c?.currency) {
            countryCurrencyMap[String(c.iso2).toUpperCase()] = String(c.currency).toUpperCase()
          }
        }
      }

      const detectedCountry: string | null =
        detectRes.status === 'fulfilled' && detectRes.value?.country
          ? String(detectRes.value.country).toUpperCase()
          : null

      let chosen = 'USD'
      if (detectedCountry && countryCurrencyMap[detectedCountry]) {
        const mapped = countryCurrencyMap[detectedCountry]
        if (rawRates[mapped] > 0) {
          chosen = mapped
        }
      } else {
        const localeGuess = inferCurrencyFromLocale(rawRates)
        if (localeGuess) {
          chosen = localeGuess
        }
      }

      set({
        currency: chosen,
        gatewayCurrency,
        rates: rawRates,
        fetchedAt,
        detectedCountry,
        supportedCurrencies: supportedCurrencies.length > 0 ? supportedCurrencies : ['USD'],
      })
    } catch {
      // Keep cached or clean USD fallback
    }
  },

  setCurrency: (code: string) => {
    const upper = code.toUpperCase()
    const { rates } = get()
    const next = upper === 'USD' || rates[upper] > 0 ? upper : 'USD'
    writeStoredCurrency(next)
    set({ currency: next })
  },
}))
