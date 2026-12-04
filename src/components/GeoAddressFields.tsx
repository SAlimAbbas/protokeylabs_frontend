import React, { useEffect, useMemo, useState } from 'react'
import { storefrontApi } from '@/services/api'

export interface GeoCountryOption {
  iso2: string;
  name: string;
  phone_code: string;
  currency: string;
}

export interface GeoStateOption {
  code: string;
  name: string;
}

interface GeoAddressFieldsProps {
  country: string;
  countryCode: string;
  stateValue: string;
  stateCode: string;
  postalCode: string;
  onCountryChange: (name: string, iso2: string, phoneCode: string) => void;
  onStateChange: (name: string, code: string) => void;
  onPostalCodeChange: (postal: string) => void;
  countryError?: string;
}

export const GeoAddressFields: React.FC<GeoAddressFieldsProps> = ({
  country,
  countryCode,
  stateValue,
  stateCode,
  postalCode,
  onCountryChange,
  onStateChange,
  onPostalCodeChange,
  countryError,
}) => {
  const [countries, setCountries] = useState<GeoCountryOption[]>([])
  const [countriesLoading, setCountriesLoading] = useState(true)
  const [countriesError, setCountriesError] = useState('')
  const [countrySearch, setCountrySearch] = useState('')

  const [states, setStates] = useState<GeoStateOption[]>([])
  const [statesLoading, setStatesLoading] = useState(false)
  const [statesError, setStatesError] = useState('')
  const [legacyNotice, setLegacyNotice] = useState('')

  const loadCountries = () => {
    setCountriesLoading(true)
    setCountriesError('')
    storefrontApi
      .getGeoCountries()
      .then((res) => {
        const list: GeoCountryOption[] = res?.countries || []
        setCountries(list)

        if (!countryCode && country) {
          const match = list.find(
            (c) => c.iso2.toUpperCase() === country.toUpperCase() || c.name.toLowerCase() === country.trim().toLowerCase()
          )
          if (match) {
            onCountryChange(match.name, match.iso2, match.phone_code)
            setLegacyNotice('')
          } else if (list.length > 0) {
            setLegacyNotice(`Please confirm your shipping country ("${country}" could not be matched automatically).`)
          }
        }
      })
      .catch(() => {
        setCountriesError('Unable to load countries list. Please retry.')
      })
      .finally(() => setCountriesLoading(false))
  }

  useEffect(() => {
    loadCountries()
  }, [])

  useEffect(() => {
    if (!countryCode || !/^[A-Za-z]{2}$/.test(countryCode)) {
      setStates([])
      setStatesError('')
      return
    }
    let active = true
    setStatesLoading(true)
    setStatesError('')
    storefrontApi
      .getGeoStates(countryCode)
      .then((res) => {
        if (!active) return
        setStates(res?.states || [])
      })
      .catch(() => {
        if (!active) return
        setStates([])
        setStatesError('Unable to load states for this country; enter your state or region below.')
      })
      .finally(() => {
        if (active) setStatesLoading(false)
      })
    return () => {
      active = false
    }
  }, [countryCode])

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase()
    if (!q) return countries
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.iso2.toLowerCase().includes(q)
    )
  }, [countries, countrySearch])

  const selectedMeta = useMemo(
    () => countries.find((c) => c.iso2 === countryCode) || null,
    [countries, countryCode]
  )

  const postalLabel = countryCode === 'US' ? 'ZIP code' : countryCode === 'IN' ? 'PIN code' : 'Postal / ZIP code'

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="geo-country-select" className="block text-sm font-medium text-[#A09FA8]">
            Country / Destination
          </label>
          {selectedMeta?.phone_code && (
            <span className="text-xs font-mono text-[#A09FA8]">
              Dialing prefix: {selectedMeta.phone_code}
            </span>
          )}
        </div>

        {countriesLoading ? (
          <div className="h-[82px] rounded-[6px] bg-[#181818] border border-[#262626] animate-pulse" />
        ) : countriesError ? (
          <div className="min-h-[82px] rounded-[6px] bg-[#181818] border border-[#E5605A] p-3 flex items-center justify-between gap-3">
            <span className="text-sm text-[#E5605A]">{countriesError}</span>
            <button
              type="button"
              onClick={loadCountries}
              className="px-3 py-1.5 rounded-[6px] border border-[#262626] bg-[#121212] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="Search country by name or ISO code..."
              aria-label="Filter countries"
              className="w-full h-[38px] bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-sm rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3 outline-none"
            />
            <select
              id="geo-country-select"
              required
              aria-label="Country"
              value={countryCode}
              onChange={(e) => {
                const iso = e.target.value
                const match = countries.find((c) => c.iso2 === iso)
                if (match) {
                  setLegacyNotice('')
                  onCountryChange(match.name, match.iso2, match.phone_code)
                  onStateChange('', '')
                } else {
                  onCountryChange('', '', '')
                  onStateChange('', '')
                }
              }}
              className="w-full h-[42px] bg-[#121212] text-[#F4F2EE] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 outline-none"
            >
              <option value="">Select country...</option>
              {filteredCountries.map((c) => (
                <option key={c.iso2} value={c.iso2}>
                  {c.name} ({c.iso2})
                </option>
              ))}
            </select>
          </div>
        )}

        {(legacyNotice || countryError) && (
          <p className="text-xs text-[#E5605A]">{countryError || legacyNotice}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="geo-state-field" className="block text-sm font-medium text-[#A09FA8]">
            State / Region
          </label>
          {statesLoading ? (
            <div className="h-[42px] rounded-[6px] bg-[#181818] border border-[#262626] animate-pulse" />
          ) : states.length > 0 ? (
            <select
              id="geo-state-field"
              required
              aria-label="State or region"
              value={
                states.find(
                  (s) =>
                    (stateCode && s.code === stateCode) ||
                    (stateValue && s.name.toLowerCase() === stateValue.trim().toLowerCase())
                )?.code || ''
              }
              onChange={(e) => {
                const val = e.target.value
                const matched = states.find((s) => s.code === val || s.name === val)
                if (matched) {
                  onStateChange(matched.name, matched.code)
                } else {
                  onStateChange(val, '')
                }
              }}
              className="w-full h-[42px] bg-[#121212] text-[#F4F2EE] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 outline-none"
            >
              <option value="">Select state / region...</option>
              {states.map((st) => (
                <option key={`${st.code}-${st.name}`} value={st.code}>
                  {st.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="geo-state-field"
              type="text"
              required
              value={stateValue}
              onChange={(e) => onStateChange(e.target.value, '')}
              placeholder="State, province, or region"
              className="w-full h-[42px] bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 outline-none"
            />
          )}
          {statesError && <p className="text-xs text-[#A09FA8]">{statesError}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="geo-postal-field" className="block text-sm font-medium text-[#A09FA8]">
            {postalLabel}
          </label>
          <input
            id="geo-postal-field"
            type="text"
            required
            maxLength={20}
            value={postalCode}
            onChange={(e) => onPostalCodeChange(e.target.value.replace(/[^0-9A-Za-z\s\-]/g, ''))}
            placeholder="Postal or ZIP code"
            className="w-full h-[42px] bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 outline-none"
          />
        </div>
      </div>
    </div>
  )
}
