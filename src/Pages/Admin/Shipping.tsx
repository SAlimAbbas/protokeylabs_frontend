import React, { useEffect, useMemo, useState } from 'react'
import { adminApi, storefrontApi } from '@/services/api'
import { formatConvertedAmount } from '@/lib/money'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface GeoCountryItem {
  iso2: string
  name: string
  phone_code?: string
  currency?: string
}

interface ZoneCountryRecord {
  id?: number
  zone_id?: number
  country_iso2: string
  country_name: string
}

interface ShippingZoneRecord {
  id: number
  name: string
  standard_rate_usd: number | string
  express_rate_usd?: number | string | null
  free_shipping_threshold_usd?: number | string | null
  estimated_days_min: number
  estimated_days_max: number
  estimated_weeks_min?: number | null
  estimated_weeks_max?: number | null
  cod_allowed: boolean
  is_active: boolean
  sort_order: number
  countries: ZoneCountryRecord[]
}

interface ZoneFormState {
  name: string
  standard_rate_inr: string
  express_rate_inr: string
  free_shipping_threshold_inr: string
  estimated_weeks_min: string
  estimated_weeks_max: string
  cod_allowed: boolean
  is_active: boolean
  countries: Array<{ iso2: string; name: string }>
  move_existing_countries: boolean
}

const emptyForm = (): ZoneFormState => ({
  name: '',
  standard_rate_inr: '1200',
  express_rate_inr: '',
  free_shipping_threshold_inr: '',
  estimated_weeks_min: '4',
  estimated_weeks_max: '8',
  cod_allowed: false,
  is_active: true,
  countries: [],
  move_existing_countries: false,
})

function extractValidationErrors(err: unknown): {
  message: string
  fields: Record<string, string>
} {
  const axiosErr = err as {
    response?: {
      data?: {
        message?: string
        errors?: Record<string, string[] | string>
      }
    }
  }
  const fields: Record<string, string> = {}
  const rawErrors = axiosErr?.response?.data?.errors
  if (rawErrors && typeof rawErrors === 'object') {
    for (const [k, val] of Object.entries(rawErrors)) {
      if (Array.isArray(val) && val.length > 0) {
        fields[k] = String(val[0])
      } else if (typeof val === 'string') {
        fields[k] = val
      }
    }
  }
  const message =
    axiosErr?.response?.data?.message ||
    Object.values(fields)[0] ||
    'Unable to save shipping configuration.'
  return { message, fields }
}

export const AdminShipping: React.FC = () => {
  const [zones, setZones] = useState<ShippingZoneRecord[]>([])
  const [allCountries, setAllCountries] = useState<GeoCountryItem[]>([])
  const [shipToUnlisted, setShipToUnlisted] = useState(false)
  const [fxInfo, setFxInfo] = useState<{
    fetched_at?: string | null
    rates?: Record<string, number>
  }>({})
  const [inrRate, setInrRate] = useState<number>(85)
  const [loading, setLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)
  const [refreshingRates, setRefreshingRates] = useState(false)
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingZoneId, setEditingZoneId] = useState<number | null>(null)
  const [form, setForm] = useState<ZoneFormState>(emptyForm)
  const [countrySearch, setCountrySearch] = useState('')
  const [savingZone, setSavingZone] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [formGeneralError, setFormGeneralError] = useState('')

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text })
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev))
    }, 5000)
  }

  const loadData = async () => {
    try {
      setLoading(true)
      const [zonesRes, geoRes] = await Promise.all([
        adminApi.getShippingZones(),
        storefrontApi.getGeoCountries(),
      ])
      if (zonesRes?.success) {
        setZones(zonesRes.zones || [])
        setShipToUnlisted(Boolean(zonesRes.ship_to_unlisted_countries))
        setFxInfo(zonesRes.currency_rates || {})
        const rate = Number(zonesRes.inr_rate || zonesRes.currency_rates?.rates?.INR || 85)
        if (rate > 0) setInrRate(rate)
      }
      if (geoRes?.success && Array.isArray(geoRes.countries)) {
        setAllCountries(geoRes.countries)
      }
    } catch {
      showNotice('err', 'Could not load shipping zones or country catalog.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  // Map country ISO2 -> owning zone info (excluding currently edited zone)
  const countryOwnerByIso = useMemo(() => {
    const map = new Map<string, { zoneId: number; zoneName: string }>()
    for (const z of zones) {
      for (const c of z.countries || []) {
        map.set(c.country_iso2.toUpperCase(), {
          zoneId: z.id,
          zoneName: z.name,
        })
      }
    }
    return map
  }, [zones])

  const openCreateModal = () => {
    setEditingZoneId(null)
    setForm(emptyForm())
    setCountrySearch('')
    setFormErrors({})
    setFormGeneralError('')
    setModalOpen(true)
  }

  const zoneWeeksMin = (zone: ShippingZoneRecord) =>
    zone.estimated_weeks_min ?? Math.max(1, Math.ceil((zone.estimated_days_min ?? 28) / 7))

  const zoneWeeksMax = (zone: ShippingZoneRecord) =>
    zone.estimated_weeks_max ?? Math.max(zoneWeeksMin(zone), Math.ceil((zone.estimated_days_max ?? 56) / 7))

  const openEditModal = (zone: ShippingZoneRecord) => {
    setEditingZoneId(zone.id)
    setForm({
      name: zone.name,
      standard_rate_inr: String(Math.round(Number(zone.standard_rate_usd ?? 0) * inrRate)),
      express_rate_inr:
        zone.express_rate_usd !== null && zone.express_rate_usd !== undefined
          ? String(Math.round(Number(zone.express_rate_usd) * inrRate))
          : '',
      free_shipping_threshold_inr:
        zone.free_shipping_threshold_usd !== null && zone.free_shipping_threshold_usd !== undefined
          ? String(Math.round(Number(zone.free_shipping_threshold_usd) * inrRate))
          : '',
      estimated_weeks_min: String(zoneWeeksMin(zone)),
      estimated_weeks_max: String(zoneWeeksMax(zone)),
      cod_allowed: Boolean(zone.cod_allowed),
      is_active: Boolean(zone.is_active),
      countries: (zone.countries || []).map((c) => ({
        iso2: c.country_iso2.toUpperCase(),
        name: c.country_name,
      })),
      move_existing_countries: false,
    })
    setCountrySearch('')
    setFormErrors({})
    setFormGeneralError('')
    setModalOpen(true)
  }

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase()
    const base = allCountries.length > 0
      ? allCountries
      : Array.from(
          new Map(
            zones.flatMap((z) => z.countries || []).map((c) => [
              c.country_iso2.toUpperCase(),
              { iso2: c.country_iso2.toUpperCase(), name: c.country_name },
            ])
          ).values()
        )
    if (!q) {
      return base
    }
    return base.filter(
      (c) => c.name.toLowerCase().includes(q) || c.iso2.toLowerCase().includes(q)
    )
  }, [allCountries, countrySearch, zones])

  const selectedIsoSet = useMemo(
    () => new Set(form.countries.map((c) => c.iso2.toUpperCase())),
    [form.countries]
  )

  const conflictingSelected = useMemo(() => {
    return form.countries.filter((c) => {
      const owner = countryOwnerByIso.get(c.iso2.toUpperCase())
      return owner && owner.zoneId !== editingZoneId
    })
  }, [form.countries, countryOwnerByIso, editingZoneId])

  const toggleCountry = (country: GeoCountryItem) => {
    const iso2 = country.iso2.toUpperCase()
    setForm((prev) => {
      const exists = prev.countries.some((c) => c.iso2 === iso2)
      if (exists) {
        return {
          ...prev,
          countries: prev.countries.filter((c) => c.iso2 !== iso2),
        }
      }
      return {
        ...prev,
        countries: [...prev.countries, { iso2, name: country.name }],
      }
    })
  }

  const handleTogglePolicy = async () => {
    const nextValue = !shipToUnlisted
    setSavingSettings(true)
    try {
      const res = await adminApi.updateShippingSettings({
        ship_to_unlisted_countries: nextValue,
      })
      if (res?.success) {
        setShipToUnlisted(Boolean(res.ship_to_unlisted_countries))
        showNotice(
          'ok',
          nextValue
            ? 'Unlisted countries allowed using default fallback rates.'
            : 'Checkout restricted strictly to countries in active shipping zones.'
        )
      }
    } catch {
      showNotice('err', 'Failed to update shipping policy setting.')
    } finally {
      setSavingSettings(false)
    }
  }

  const handleRefreshRates = async () => {
    setRefreshingRates(true)
    try {
      const res = await adminApi.refreshCurrencyRates()
      if (res?.currency_rates) {
        setFxInfo(res.currency_rates)
      }
      showNotice('ok', 'Exchange rates refreshed from upstream USD base.')
    } catch (err) {
      const parsed = extractValidationErrors(err)
      showNotice('err', parsed.message)
    } finally {
      setRefreshingRates(false)
    }
  }

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingZone(true)
    setFormErrors({})
    setFormGeneralError('')

    const stdInr = Number(form.standard_rate_inr)
    const expInr = form.express_rate_inr.trim() === '' ? null : Number(form.express_rate_inr)
    const freeInr =
      form.free_shipping_threshold_inr.trim() === ''
        ? null
        : Number(form.free_shipping_threshold_inr)

    const payload = {
      name: form.name.trim(),
      standard_rate_inr: stdInr,
      express_rate_inr: expInr,
      free_shipping_threshold_inr: freeInr,
      standard_rate_usd: Number((stdInr / inrRate).toFixed(2)),
      express_rate_usd: expInr !== null ? Number((expInr / inrRate).toFixed(2)) : null,
      free_shipping_threshold_usd: freeInr !== null ? Number((freeInr / inrRate).toFixed(2)) : null,
      estimated_weeks_min: Number(form.estimated_weeks_min),
      estimated_weeks_max: Number(form.estimated_weeks_max),
      cod_allowed: form.cod_allowed,
      is_active: form.is_active,
      move_existing_countries: form.move_existing_countries,
      countries: form.countries,
    }

    try {
      if (editingZoneId !== null) {
        await adminApi.updateShippingZone(editingZoneId, payload)
        showNotice('ok', 'Shipping zone updated.')
      } else {
        await adminApi.createShippingZone(payload)
        showNotice('ok', 'Shipping zone created.')
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      const { message, fields } = extractValidationErrors(err)
      setFormErrors(fields)
      setFormGeneralError(message)
    } finally {
      setSavingZone(false)
    }
  }

  const handleDeleteZone = async (zone: ShippingZoneRecord) => {
    if (!window.confirm(`Delete shipping zone "${zone.name}"?`)) {
      return
    }
    try {
      await adminApi.deleteShippingZone(zone.id)
      setZones((prev) => prev.filter((z) => z.id !== zone.id))
      showNotice('ok', `Deleted shipping zone "${zone.name}".`)
    } catch {
      showNotice('err', 'Failed to delete shipping zone.')
    }
  }

  const rateEntries = Object.entries(fxInfo.rates || {})

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
            Shipping &amp; Currency
          </h1>
          <p className="text-sm text-[#A09FA8] mt-1">
            Configure country shipping zones, delivery estimates, COD eligibility, and USD exchange rates.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          New shipping zone
        </button>
      </div>

      <div className="p-4 rounded-[8px] bg-[#121212] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm text-[#F4F2EE]">
          <span className="font-semibold text-[#E8A03A]">Base currency notice:</span> All shipping fees, free-shipping thresholds, and checkout charges are stored and processed in <span className="font-mono font-semibold">USD</span>. Customer storefronts convert from USD for display only.
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`p-3.5 rounded-[6px] bg-[#181818] border text-sm ${
            notice.type === 'ok'
              ? 'border-[#4CAF7D] text-[#4CAF7D]'
              : 'border-[#E5605A] text-[#E5605A]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Storefront policy + FX rates summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#F4F2EE]">Unlisted Country Policy</h2>
              <p className="text-sm text-[#A09FA8] mt-1">
                When off, checkout is blocked for any country not assigned to an active shipping zone.
              </p>
            </div>
            <button
              type="button"
              disabled={savingSettings}
              onClick={handleTogglePolicy}
              className={`px-3.5 py-2 rounded-[6px] text-xs font-semibold border cursor-pointer shrink-0 ${
                shipToUnlisted
                  ? 'bg-[#181818] border-[#E8A03A] text-[#E8A03A]'
                  : 'bg-[#181818] border-[#262626] text-[#F4F2EE]'
              }`}
            >
              {savingSettings
                ? 'Saving...'
                : shipToUnlisted
                  ? 'Unlisted: Allowed'
                  : 'Unlisted: Blocked'}
            </button>
          </div>
          <div className="text-xs font-mono text-[#A09FA8]">
            Status:{' '}
            {shipToUnlisted
              ? 'Countries outside active zones fall back to studio settings shipping rules (USD).'
              : 'Only countries listed in an active zone below can complete checkout.'}
          </div>
        </div>

        <div className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#F4F2EE]">FX Exchange Rates (USD Base)</h2>
              <p className="text-sm text-[#A09FA8] mt-1">
                Cached display conversion rates ({rateEntries.length} currencies loaded).
              </p>
            </div>
            <button
              type="button"
              disabled={refreshingRates}
              onClick={handleRefreshRates}
              className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-xs font-semibold text-[#F4F2EE] cursor-pointer shrink-0 disabled:opacity-50"
            >
              {refreshingRates ? 'Refreshing...' : 'Refresh FX rates'}
            </button>
          </div>
          <div className="text-xs font-mono text-[#A09FA8] flex flex-wrap gap-x-4 gap-y-1">
            <span>
              Last updated:{' '}
              {fxInfo.fetched_at ? new Date(fxInfo.fetched_at).toLocaleString() : 'Not fetched yet'}
            </span>
            {['INR', 'EUR', 'GBP', 'JPY'].map((code) =>
              fxInfo.rates && fxInfo.rates[code] !== undefined ? (
                <span key={code}>
                  1 USD = {fxInfo.rates[code]} {code}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {/* Zones list */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-[10px]" />
          <Skeleton className="h-32 w-full rounded-[10px]" />
        </div>
      ) : zones.length === 0 ? (
        <div className="p-8 rounded-[10px] bg-[#121212] border border-[#262626] text-center space-y-3">
          <p className="text-base text-[#F4F2EE] font-medium">No shipping zones configured yet</p>
          <p className="text-sm text-[#A09FA8] max-w-lg mx-auto">
            With unlisted countries blocked, customers cannot complete checkout until you create at least one shipping zone and assign countries to it.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer"
          >
            Create first shipping zone
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-semibold text-[#F4F2EE]">{zone.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-xs font-mono border ${
                        zone.is_active
                          ? 'border-[#4CAF7D] text-[#4CAF7D] bg-[#181818]'
                          : 'border-[#262626] text-[#A09FA8] bg-[#181818]'
                      }`}
                    >
                      {zone.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-xs font-mono border ${
                        zone.cod_allowed
                          ? 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                          : 'border-[#262626] text-[#A09FA8] bg-[#181818]'
                      }`}
                    >
                      {zone.cod_allowed ? 'COD allowed' : 'Prepaid only'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-mono text-[#A09FA8]">
                    <span>
                      Standard: {formatConvertedAmount(Number(zone.standard_rate_usd) * inrRate, 'INR')} ($
                      {Number(zone.standard_rate_usd).toFixed(2)})
                    </span>
                    <span>
                      Express:{' '}
                      {zone.express_rate_usd !== null && zone.express_rate_usd !== undefined
                        ? `${formatConvertedAmount(Number(zone.express_rate_usd) * inrRate, 'INR')} ($${Number(zone.express_rate_usd).toFixed(2)})`
                        : 'Unavailable'}
                    </span>
                    <span>
                      Free shipping:{' '}
                      {zone.free_shipping_threshold_usd !== null &&
                      zone.free_shipping_threshold_usd !== undefined
                        ? `Over ${formatConvertedAmount(Number(zone.free_shipping_threshold_usd) * inrRate, 'INR')}`
                        : 'None'}
                    </span>
                    <span>
                      ETA: {zoneWeeksMin(zone)}-{zoneWeeksMax(zone)} weeks
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(zone)}
                    className="px-3.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-sm text-[#F4F2EE] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteZone(zone)}
                    className="px-3.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E5605A] text-sm text-[#E5605A] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[#262626]">
                <div className="text-xs text-[#A09FA8] mb-2">
                  Assigned countries ({zone.countries?.length || 0})
                </div>
                {zone.countries && zone.countries.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {zone.countries.map((c) => (
                      <span
                        key={c.country_iso2}
                        className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#F4F2EE]"
                      >
                        {c.country_name} ({c.country_iso2})
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-[#A09FA8]">
                    No countries assigned to this zone yet.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Zone Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingZoneId ? 'Edit shipping zone' : 'New shipping zone'}
          className="fixed inset-0 z-50 bg-[#0A0A0A]/85 flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveZone}
            className="w-full max-w-2xl bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-5 my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <div>
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                  {editingZoneId ? 'Edit Shipping Zone' : 'New Shipping Zone'}
                </h2>
                <p className="text-xs text-[#A09FA8]">
                  All monetary fields below are in USD.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {formGeneralError && (
              <div
                role="alert"
                className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A]"
              >
                {formGeneralError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="zone-name" className="block text-sm text-[#F4F2EE]">
                Zone name
              </label>
              <input
                id="zone-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Domestic India, Europe, North America"
                className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
              />
              {formErrors.name && (
                <p className="text-xs text-[#E5605A]">{formErrors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="zone-standard-rate" className="block text-sm text-[#F4F2EE]">
                  Standard rate (₹ INR)
                </label>
                <input
                  id="zone-standard-rate"
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={form.standard_rate_inr}
                  onChange={(e) => setForm({ ...form, standard_rate_inr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
                <p className="text-[11px] font-mono text-[#A09FA8]">
                  ≈ ${((Number(form.standard_rate_inr) || 0) / inrRate).toFixed(2)} USD
                </p>
                {(formErrors.standard_rate_inr || formErrors.standard_rate_usd) && (
                  <p className="text-xs text-[#E5605A]">
                    {formErrors.standard_rate_inr || formErrors.standard_rate_usd}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="zone-express-rate" className="block text-sm text-[#F4F2EE]">
                  Express rate (₹ INR)
                </label>
                <input
                  id="zone-express-rate"
                  type="number"
                  step="1"
                  min="0"
                  value={form.express_rate_inr}
                  onChange={(e) => setForm({ ...form, express_rate_inr: e.target.value })}
                  placeholder="Blank = unavailable"
                  className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
                {form.express_rate_inr.trim() !== '' && (
                  <p className="text-[11px] font-mono text-[#A09FA8]">
                    ≈ ${((Number(form.express_rate_inr) || 0) / inrRate).toFixed(2)} USD
                  </p>
                )}
                {(formErrors.express_rate_inr || formErrors.express_rate_usd) && (
                  <p className="text-xs text-[#E5605A]">
                    {formErrors.express_rate_inr || formErrors.express_rate_usd}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="zone-free-threshold" className="block text-sm text-[#F4F2EE]">
                  Free shipping over (₹ INR)
                </label>
                <input
                  id="zone-free-threshold"
                  type="number"
                  step="1"
                  min="0"
                  value={form.free_shipping_threshold_inr}
                  onChange={(e) =>
                    setForm({ ...form, free_shipping_threshold_inr: e.target.value })
                  }
                  placeholder="Blank = none"
                  className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
                {form.free_shipping_threshold_inr.trim() !== '' && (
                  <p className="text-[11px] font-mono text-[#A09FA8]">
                    ≈ ${((Number(form.free_shipping_threshold_inr) || 0) / inrRate).toFixed(2)} USD
                  </p>
                )}
                {(formErrors.free_shipping_threshold_inr || formErrors.free_shipping_threshold_usd) && (
                  <p className="text-xs text-[#E5605A]">
                    {formErrors.free_shipping_threshold_inr || formErrors.free_shipping_threshold_usd}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="zone-weeks-min" className="block text-sm text-[#F4F2EE]">
                  Estimated delivery min (weeks)
                </label>
                <input
                  id="zone-weeks-min"
                  type="number"
                  min="1"
                  max="52"
                  required
                  value={form.estimated_weeks_min}
                  onChange={(e) => setForm({ ...form, estimated_weeks_min: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
                {formErrors.estimated_weeks_min && (
                  <p className="text-xs text-[#E5605A]">{formErrors.estimated_weeks_min}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="zone-weeks-max" className="block text-sm text-[#F4F2EE]">
                  Estimated delivery max (weeks)
                </label>
                <input
                  id="zone-weeks-max"
                  type="number"
                  min="1"
                  max="52"
                  required
                  value={form.estimated_weeks_max}
                  onChange={(e) => setForm({ ...form, estimated_weeks_max: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
                {formErrors.estimated_weeks_max && (
                  <p className="text-xs text-[#E5605A]">{formErrors.estimated_weeks_max}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-[#F4F2EE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.cod_allowed}
                  onChange={(e) => setForm({ ...form, cod_allowed: e.target.checked })}
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>Allow Cash on Delivery (COD) for this zone</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-[#F4F2EE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>Zone active</span>
              </label>
            </div>

            {/* Searchable country multi-select */}
            <div className="space-y-2 border-t border-[#262626] pt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="zone-country-search" className="text-sm font-medium text-[#F4F2EE]">
                  Countries in this zone ({form.countries.length} selected)
                </label>
                {form.countries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, countries: [] }))}
                    className="text-xs text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              {form.countries.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.countries.map((c) => {
                    const owner = countryOwnerByIso.get(c.iso2)
                    const conflict = owner && owner.zoneId !== editingZoneId
                    return (
                      <button
                        key={c.iso2}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            countries: prev.countries.filter((x) => x.iso2 !== c.iso2),
                          }))
                        }
                        className={`px-2 py-1 rounded-[4px] text-xs font-mono border cursor-pointer ${
                          conflict
                            ? 'bg-[#181818] border-[#E8A03A] text-[#E8A03A]'
                            : 'bg-[#181818] border-[#262626] text-[#F4F2EE]'
                        }`}
                      >
                        {c.name} ({c.iso2}) - Remove
                      </button>
                    )
                  })}
                </div>
              )}

              <input
                id="zone-country-search"
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search country name or ISO2 code..."
                className="w-full px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
              />

              <div className="max-h-56 overflow-y-auto rounded-[6px] bg-[#0A0A0A] border border-[#262626] divide-y divide-[#262626]">
                {filteredCountries.length === 0 ? (
                  <div className="p-3 text-xs text-[#A09FA8]">No matching countries found.</div>
                ) : (
                  filteredCountries.map((country) => {
                    const iso2 = country.iso2.toUpperCase()
                    const checked = selectedIsoSet.has(iso2)
                    const owner = countryOwnerByIso.get(iso2)
                    const inOtherZone = owner && owner.zoneId !== editingZoneId
                    return (
                      <label
                        key={iso2}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-[#181818] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCountry(country)}
                            className="w-4 h-4 accent-[#E8A03A] shrink-0"
                          />
                          <span className="text-[#F4F2EE] truncate">{country.name}</span>
                          <span className="text-xs font-mono text-[#A09FA8] shrink-0">
                            {iso2}
                          </span>
                        </span>
                        {inOtherZone && (
                          <span className="text-xs font-mono text-[#E8A03A] shrink-0">
                            In {owner.zoneName}
                          </span>
                        )}
                      </label>
                    )
                  })
                )}
              </div>

              {(conflictingSelected.length > 0 || formErrors.countries) && (
                <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E8A03A] space-y-2">
                  {conflictingSelected.length > 0 && (
                    <div className="text-xs text-[#E8A03A]">
                      {conflictingSelected.length} selected{' '}
                      {conflictingSelected.length === 1 ? 'country belongs' : 'countries belong'} to another zone.
                    </div>
                  )}
                  {formErrors.countries && (
                    <div className="text-xs text-[#E5605A]">{formErrors.countries}</div>
                  )}
                  <label className="inline-flex items-center gap-2 text-xs text-[#F4F2EE] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.move_existing_countries}
                      onChange={(e) =>
                        setForm({ ...form, move_existing_countries: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#E8A03A]"
                    />
                    <span>Move conflicting countries out of their existing zones into this zone</span>
                  </label>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingZone}
                className="px-5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer disabled:opacity-50"
              >
                {savingZone ? 'Saving...' : editingZoneId ? 'Save zone' : 'Create zone'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
