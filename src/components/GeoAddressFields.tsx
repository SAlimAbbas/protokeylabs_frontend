import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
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

  const [query, setQuery] = useState(() =>
    country && countryCode ? `${country} (${countryCode})` : country || ''
  )
  const [comboOpen, setComboOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const comboRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()

  const [states, setStates] = useState<GeoStateOption[]>([])
  const [statesLoading, setStatesLoading] = useState(false)
  const [statesError, setStatesError] = useState('')
  const [legacyNotice, setLegacyNotice] = useState('')

  const selectedMeta = useMemo(
    () => countries.find((c) => c.iso2 === countryCode) || null,
    [countries, countryCode]
  )

  useEffect(() => {
    if (selectedMeta) {
      setQuery(`${selectedMeta.name} (${selectedMeta.iso2})`)
    } else if (!country && !countryCode) {
      setQuery('')
    }
  }, [selectedMeta, country, countryCode])

  const loadCountries = () => {
    setCountriesLoading(true)
    setCountriesError('')
    storefrontApi
      .getShippingCountries()
      .then((res) => {
        const list: GeoCountryOption[] = res?.countries || []
        setCountries(list)

        if (!countryCode && country) {
          const match = list.find(
            (c) => c.iso2.toUpperCase() === country.toUpperCase() || c.name.toLowerCase() === country.trim().toLowerCase()
          )
          if (match) {
            onCountryChange(match.name, match.iso2, match.phone_code)
            setQuery(`${match.name} (${match.iso2})`)
            setLegacyNotice('')
          } else if (list.length > 0) {
            setLegacyNotice(`Please confirm your shipping country ("${country}" is unavailable or not matched).`)
          }
        }
      })
      .catch(() => {
        setCountriesError('Unable to load shipping countries. Please retry.')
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

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (comboRef.current && !comboRef.current.contains(ev.target as Node)) {
        setComboOpen(false)
        if (selectedMeta) {
          setQuery(`${selectedMeta.name} (${selectedMeta.iso2})`)
        } else {
          setQuery('')
        }
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [selectedMeta])

  const filteredCountries = useMemo(() => {
    const raw = query.trim().toLowerCase()
    if (!raw) return countries
    if (selectedMeta && raw === `${selectedMeta.name} (${selectedMeta.iso2})`.toLowerCase()) {
      return countries
    }
    return countries.filter(
      (c) => c.name.toLowerCase().includes(raw) || c.iso2.toLowerCase().includes(raw)
    )
  }, [countries, query, selectedMeta])

  const selectCountryOption = (match: GeoCountryOption) => {
    setLegacyNotice('')
    setQuery(`${match.name} (${match.iso2})`)
    setComboOpen(false)
    if (match.iso2 !== countryCode) {
      onCountryChange(match.name, match.iso2, match.phone_code)
      onStateChange('', '')
    }
  }

  const handleComboKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setComboOpen(true)
      setActiveIndex((prev) =>
        filteredCountries.length === 0 ? 0 : Math.min(filteredCountries.length - 1, prev + 1)
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setComboOpen(true)
      setActiveIndex((prev) => Math.max(0, prev - 1))
    } else if (e.key === 'Enter' && comboOpen) {
      e.preventDefault()
      const picked = filteredCountries[activeIndex] || filteredCountries[0]
      if (picked) {
        selectCountryOption(picked)
      }
    } else if (e.key === 'Escape') {
      setComboOpen(false)
      if (selectedMeta) {
        setQuery(`${selectedMeta.name} (${selectedMeta.iso2})`)
      } else {
        setQuery('')
      }
    }
  }

  const postalLabel = countryCode === 'US' ? 'ZIP code' : countryCode === 'IN' ? 'PIN code' : 'Postal / ZIP code'
  const activeOption = comboOpen && filteredCountries[activeIndex] ? filteredCountries[activeIndex] : null

  return (
    <div className="space-y-4">
      <div className="space-y-1.5" ref={comboRef}>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="geo-country-combobox" className="block text-sm font-medium text-[#A09FA8]">
            Country / Destination
          </label>
          {selectedMeta?.phone_code && (
            <span className="text-xs font-mono text-[#A09FA8]">
              Dialing prefix: {selectedMeta.phone_code}
            </span>
          )}
        </div>

        {countriesLoading ? (
          <div className="h-[42px] rounded-[6px] bg-[#181818] border border-[#262626] animate-pulse" />
        ) : countriesError ? (
          <div className="min-h-[42px] rounded-[6px] bg-[#181818] border border-[#E5605A] p-3 flex items-center justify-between gap-3">
            <span className="text-sm text-[#E5605A]">{countriesError}</span>
            <button
              type="button"
              onClick={loadCountries}
              className="px-3 py-1.5 rounded-[6px] border border-[#262626] bg-[#121212] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        ) : countries.length === 0 ? (
          <div className="min-h-[42px] rounded-[6px] bg-[#181818] border border-[#E5605A] p-3 text-sm text-[#E5605A]">
            No shipping destinations are currently active. Please contact support.
          </div>
        ) : (
          <div className="relative">
            <input
              id="geo-country-combobox"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={comboOpen}
              aria-controls={listboxId}
              aria-activedescendant={activeOption ? `${listboxId}-opt-${activeOption.iso2}` : undefined}
              aria-label="Country"
              required
              value={query}
              placeholder="Search and select shipping country..."
              onFocus={() => {
                setComboOpen(true)
                setActiveIndex(0)
              }}
              onChange={(e) => {
                const val = e.target.value
                setQuery(val)
                setComboOpen(true)
                setActiveIndex(0)
                if (val.trim() === '' && (countryCode || country)) {
                  onCountryChange('', '', '')
                  onStateChange('', '')
                }
              }}
              onKeyDown={handleComboKeyDown}
              className="w-full h-[42px] bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 pr-16 outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear country"
                onClick={() => {
                  setQuery('')
                  setComboOpen(true)
                  setActiveIndex(0)
                  onCountryChange('', '', '')
                  onStateChange('', '')
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-mono text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                Clear
              </button>
            )}

            {comboOpen && (
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Available shipping countries"
                className="absolute z-40 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-[6px] bg-[#121212] border border-[#262626] divide-y divide-[#262626]"
              >
                {filteredCountries.length === 0 ? (
                  <li className="px-3.5 py-2.5 text-sm text-[#A09FA8]">
                    No matching destinations
                  </li>
                ) : (
                  filteredCountries.map((c, idx) => {
                    const isSelected = c.iso2 === countryCode
                    const isActive = idx === activeIndex
                    return (
                      <li
                        key={c.iso2}
                        id={`${listboxId}-opt-${c.iso2}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseDown={(e) => {
                          e.preventDefault()
                          selectCountryOption(c)
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`px-3.5 py-2.5 text-sm flex items-center justify-between cursor-pointer ${
                          isActive
                            ? 'bg-[#181818] text-[#E8A03A]'
                            : isSelected
                              ? 'bg-[#181818] text-[#F4F2EE]'
                              : 'text-[#F4F2EE] hover:bg-[#181818]'
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="font-mono text-xs text-[#A09FA8]">{c.iso2}</span>
                      </li>
                    )
                  })
                )}
              </ul>
            )}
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
