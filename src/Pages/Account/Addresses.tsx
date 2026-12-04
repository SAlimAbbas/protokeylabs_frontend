import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { GeoAddressFields } from '@/components/GeoAddressFields'
import { Modal } from '@/components/Modal'
import { Badge } from '@/components/Badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { Address, User } from '@/types'

export interface AddressesPageProps {
  addresses?: Address[];
  user?: User | null;
}

export const AddressesPage: React.FC<AddressesPageProps> = ({
  addresses: initialAddresses,
  user: propUser = null,
}) => {
  const storeUser = useAuthStore((s) => s.user);
  const customerAuthStatus = useAuthStore((s) => s.customerAuthStatus);
  const activeUser = propUser || storeUser;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['account-addresses'],
    queryFn: () => customerApi.getAddresses(),
    enabled: Boolean(activeUser),
  });

  const addressList: Address[] = data?.addresses || initialAddresses || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(activeUser?.name || '');
  const [phone, setPhone] = useState(activeUser?.phone || '');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');

  const { addToast } = useUIStore();

  if (customerAuthStatus === 'unauthenticated' && !activeUser) {
    return <Navigate to="/login" replace />;
  }

  const safeUser: User = activeUser || { id: 0, name: 'Account', email: '' };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await customerApi.storeAddress({
        name: name.trim(),
        phone: phone.trim(),
        address_line1: line1.trim(),
        address_line2: line2.trim() || undefined,
        city: city.trim(),
        state: state.trim(),
        state_code: stateCode || undefined,
        pincode: pincode.trim(),
        country: country.trim(),
        country_code: countryCode || undefined,
        is_default: addressList.length === 0,
      });

      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      setModalOpen(false);
      setLine1('');
      setLine2('');
      setCity('');
      setState('');
      setStateCode('');
      setPincode('');
      addToast({
        type: 'success',
        title: 'Address saved',
        message: res.message || 'Shipping address added.',
      });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Save failed',
        message: apiMsg || 'Unable to save address.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await customerApi.setDefaultAddress(id);
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      addToast({ type: 'info', title: 'Default updated', message: 'Default shipping address updated.' });
    } catch {
      addToast({ type: 'error', title: 'Update failed', message: 'Could not update default address.' });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await customerApi.deleteAddress(id);
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      addToast({ type: 'info', title: 'Address removed', message: 'Address deleted.' });
    } catch {
      addToast({ type: 'error', title: 'Delete failed', message: 'Could not delete address.' });
    }
  };

  return (
    <AccountLayout user={safeUser} currentTab="addresses">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
              Saved addresses
            </h1>
            <p className="text-base text-[#A09FA8]">Manage delivery addresses for checkout.</p>
          </div>

          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            Add address
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-44 w-full rounded-[10px]" />
            <Skeleton className="h-44 w-full rounded-[10px]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addressList.map((addr) => (
              <div
                key={addr.id}
                className={`bg-[#121212] border rounded-[10px] p-6 flex flex-col justify-between ${
                  addr.is_default ? 'border-[#E8A03A]' : 'border-[#262626]'
                }`}
              >
                <div className="space-y-2 mb-5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-base text-[#F4F2EE]">{addr.name}</span>
                    {addr.is_default && <Badge variant="status" status="active">Default</Badge>}
                  </div>
                  <p className="text-sm text-[#A09FA8] leading-relaxed">
                    {addr.address_line1}
                    {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                    <br />
                    {addr.city}, {addr.state} {addr.pincode}
                    <br />
                    {addr.country}
                  </p>
                  <p className="text-sm font-mono text-[#A09FA8]">{addr.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#262626] text-sm">
                  {!addr.is_default ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[#E8A03A] hover:underline cursor-pointer"
                    >
                      Set default
                    </button>
                  ) : (
                    <span className="text-[#4CAF7D]">Default address</span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="text-[#E5605A] hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="border border-dashed border-[#262626] hover:border-[#E8A03A] bg-[#121212] rounded-[10px] p-8 flex items-center justify-center text-base text-[#A09FA8] hover:text-[#E8A03A] cursor-pointer min-h-[160px]"
            >
              Add new address
            </button>
          </div>
        )}

        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add address"
          description="Enter delivery recipient and street details."
        >
          <form onSubmit={handleAddAddress} className="space-y-4">
            <Input label="Recipient name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Phone number"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
              placeholder="+91 98765 43210"
            />
            <Input label="Street address" required value={line1} onChange={(e) => setLine1(e.target.value)} />
            <Input label="Apartment or suite (optional)" value={line2} onChange={(e) => setLine2(e.target.value)} />
            <Input label="City" required value={city} onChange={(e) => setCity(e.target.value)} />

            <GeoAddressFields
              country={country}
              countryCode={countryCode}
              stateValue={state}
              stateCode={stateCode}
              postalCode={pincode}
              onCountryChange={(nameVal, iso2, phonePrefix) => {
                setCountry(nameVal)
                setCountryCode(iso2)
                if (!phone.trim() && phonePrefix) {
                  setPhone(`${phonePrefix} `)
                }
              }}
              onStateChange={(nameVal, codeVal) => {
                setState(nameVal)
                setStateCode(codeVal)
              }}
              onPostalCodeChange={setPincode}
            />

            <div className="pt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSaving}>
                Save
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AccountLayout>
  );
};
