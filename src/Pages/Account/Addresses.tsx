import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input, Select } from '@/Components/Input'
import { Modal } from '@/Components/Modal'
import { Badge } from '@/Components/Badge'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { Address, User } from '@/types'
import { Plus, Trash2, Check } from 'lucide-react'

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
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('India');

  const { addToast } = useUIStore();

  if (customerAuthStatus === 'unauthenticated' && !activeUser) {
    return <Navigate to="/login" replace />;
  }

  const safeUser: User = activeUser || { id: 0, name: 'Collector', email: '' };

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
        pincode: pincode.trim(),
        country,
        is_default: addressList.length === 0,
      });

      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      setModalOpen(false);
      setLine1('');
      setLine2('');
      setCity('');
      setState('');
      setPincode('');
      addToast({
        type: 'success',
        title: 'Address Added',
        message: res.message || 'Shipping address saved to your address book.',
      });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: apiMsg || 'Unable to save address. Check your fields and try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await customerApi.setDefaultAddress(id);
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      addToast({
        type: 'info',
        title: 'Default Updated',
        message: 'Default shipping destination updated.',
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: 'Could not update default address.',
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await customerApi.deleteAddress(id);
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      addToast({
        type: 'info',
        title: 'Address Removed',
        message: 'Address deleted from address book.',
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: 'Could not delete address.',
      });
    }
  };

  return (
    <AccountLayout user={safeUser} currentTab="addresses">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              ADDRESS BOOK
            </h1>
            <p className="text-xs text-[#8A8794]">Manage shipping destinations for checkout.</p>
          </div>

          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Add Address
          </Button>
        </div>

        {isLoading ? (
          <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-8 text-sm text-[#8A8794]">
            Loading saved addresses...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addressList.map((addr) => (
              <div
                key={addr.id}
                className={`bg-[#16161C] border rounded-2xl p-6 relative flex flex-col justify-between transition-colors ${
                  addr.is_default ? 'border-[#E8A03A]' : 'border-[#2A2A34]'
                }`}
              >
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#F4F2EE]">{addr.name}</span>
                    {addr.is_default && (
                      <Badge variant="default" className="text-[10px] border-[#E8A03A] text-[#E8A03A]">
                        Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#8A8794] leading-relaxed">
                    {addr.address_line1}
                    {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                    <br />
                    {addr.city}, {addr.state} {addr.pincode}
                    <br />
                    {addr.country}
                  </p>
                  <p className="text-xs font-mono text-[#A09FA8]">{addr.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#2A2A34] text-xs font-semibold">
                  {!addr.is_default ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[#E8A03A] hover:underline cursor-pointer"
                    >
                      Set as Default
                    </button>
                  ) : (
                    <span className="text-[#4CAF7D] text-[11px] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Primary Destination
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="text-[#8A8794] hover:text-[#FF7A7A] cursor-pointer p-1"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="border-2 border-dashed border-[#2A2A34] hover:border-[#E8A03A] bg-[#16161C]/50 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 text-[#8A8794] hover:text-[#E8A03A] transition-colors cursor-pointer min-h-[180px]"
            >
              <Plus className="w-8 h-8" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Add New Address
              </span>
            </button>
          </div>
        )}

        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="ADD NEW ADDRESS"
          description="Enter recipient and delivery location details."
        >
          <form onSubmit={handleAddAddress} className="space-y-4 mt-4">
            <Input
              label="Full Recipient Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              label="Phone Number"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
              placeholder="+91 98765 43210"
            />

            <Input
              label="Street Address"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="123 Station Road"
            />

            <Input
              label="Apartment / Suite (Optional)"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="City"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <Input
                label="State"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Pincode"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9A-Za-z\s\-]/g, ''))}
              />
              <Select
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Germany">Germany</option>
                <option value="Canada">Canada</option>
              </Select>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSaving}>
                Save Address
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AccountLayout>
  );
};
