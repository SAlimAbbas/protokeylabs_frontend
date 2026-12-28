import { useCurrencyStore } from '@/stores/currency'

const formatterCache = new Map<string, Intl.NumberFormat>()

function getFormatter(currency: string): Intl.NumberFormat {
  const code = currency.toUpperCase()
  const cached = formatterCache.get(code)
  if (cached) return cached

  try {
    const fmt = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
    })
    formatterCache.set(code, fmt)
    return fmt
  } catch {
    const usd = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    })
    return usd
  }
}

export function formatUsd(usdAmount: number | string): string {
  const num = Number(usdAmount) || 0
  return getFormatter('USD').format(num)
}

export function formatUsdNumber(usdAmount: number | string): string {
  const num = Number(usdAmount) || 0
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

export function formatFxRate(rate: number | string): string {
  const num = Number(rate) || 1
  return Number(num.toFixed(4)).toString()
}

export function formatConvertedAmount(amount: number | string, currency: string): string {
  const num = Number(amount) || 0
  return getFormatter(currency || 'USD').format(num)
}

export function formatPrice(
  usdAmount: number | string,
  options?: { currency?: string; rate?: number }
): string {
  const num = Number(usdAmount) || 0
  const state = useCurrencyStore.getState()
  const code = (options?.currency || state.currency || 'USD').toUpperCase()
  const rate = options?.rate ?? (code === 'USD' ? 1 : state.rates[code])

  if (!rate || rate <= 0 || code === 'USD') {
    return getFormatter('USD').format(num)
  }

  return getFormatter(code).format(num * rate)
}

export function useMoney() {
  const currency = useCurrencyStore((s) => s.currency)
  const rates = useCurrencyStore((s) => s.rates)
  const fetchedAt = useCurrencyStore((s) => s.fetchedAt)
  const rate = currency === 'USD' ? 1 : rates[currency] || 1
  const activeCurrency = currency !== 'USD' && rates[currency] > 0 ? currency : 'USD'

  const format = (usdAmount: number | string, inrAmount?: number | string | null): string => {
    if (
      activeCurrency === 'INR' &&
      inrAmount !== undefined &&
      inrAmount !== null &&
      inrAmount !== '' &&
      Number.isFinite(Number(inrAmount))
    ) {
      return getFormatter('INR').format(Number(inrAmount))
    }
    const num = Number(usdAmount) || 0
    return getFormatter(activeCurrency).format(num * (activeCurrency === 'USD' ? 1 : rate))
  }

  const convert = (usdAmount: number | string, inrAmount?: number | string | null): number => {
    if (
      activeCurrency === 'INR' &&
      inrAmount !== undefined &&
      inrAmount !== null &&
      inrAmount !== '' &&
      Number.isFinite(Number(inrAmount))
    ) {
      return Number(inrAmount)
    }
    const num = Number(usdAmount) || 0
    return num * (activeCurrency === 'USD' ? 1 : rate)
  }

  const rateTitle =
    activeCurrency === 'USD'
      ? 'Base currency: USD'
      : fetchedAt
        ? `Approx. ${activeCurrency} at ${rate.toFixed(4)} per USD (rate updated ${new Date(fetchedAt).toLocaleDateString()})`
        : `Approx. ${activeCurrency} conversion from USD`

  return {
    currency: activeCurrency,
    rate,
    fetchedAt,
    rateTitle,
    format,
    formatUsd,
    convert,
  }
}
