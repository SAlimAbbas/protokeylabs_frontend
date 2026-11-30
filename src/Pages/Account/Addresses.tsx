import React, { useState } from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input, Select } from '@/Components/Input'
import { Modal } from '@/Components/Modal'
import { Badge } from '@/Components/Badge'
import { useUIStore } from '@/stores/ui'
import { Address, User } from '@/types'
import { MapPin, Plus, Trash2, Edit2, Check } from 'lucide-react'

export interface AddressesPageProps {
  addresses?: Address[];
  user?: User | null;
}

export const AddressesPage: React.FC<AddressesPageProps> = ({
  addresses = [],
  user = null,
}) => {
  const safeUser: User = user || { id: 1, name: 'Collector', email: 'collector@example.com' };
  const [addressList, setAddressList] = useState<Address[]>(
    addresses.length > 0
      ? addresses
      : [
          {
            id: 1,
            label: 'Home',
            name: safeUser.name,
            phone: '+91 98765 43210',
            address_line1: '123 Collectors Ave',
            address_line2: 'Apt 4B',
            city: 'Kanpur',
            state: 'Uttar Pradesh',
            pincode: '208001',
            country: 'India',
            is_default: true,
          },
        ]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [label, setLabel] = useState('Home');
  const [name, setName] = useState(safeUser.name);
  const [phone, setPhone] = useState('+91 98765 43210');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('India');

  const { addToast } = useUIStore();

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const newAddr: Address = {
      id: Date.now(),
      label,
      name,
      phone,
      address_line1: line1,
      address_line2: line2,
      city,
      state,
      pincode,
      country,
      is_default: addressList.length === 0,
    };
    setAddressList([...addressList, newAddr]);
    setModalOpen(false);
    addToast({
      type: 'success',
      title: 'Address Added',
      message: 'New shipping address added to your address book.',
    });
  };

  const handleSetDefault = (id: number) => {
    setAddressList(addressList.map((a) => ({ ...a, is_default: a.id === id })));
    addToast({
      type: 'info',
      title: 'Default Updated',
      message: 'Default shipping destination updated.',
    });
  };

  const handleDelete = (id: number) => {
    setAddressList(addressList.filter((a) => a.id !== id));
    addToast({
      type: 'info',
      title: 'Address Removed',
      message: 'Address deleted from address book.',
    });
  };

  return (
    <AccountLayout user={safeUser} currentTab="addresses">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              ADDRESS BOOK
            </h1>
            <p className="text-xs text-[#8A8794]">Manage shipping destinations for fast checkout.</p>
          </div>

          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Add Address
          </Button>
        </div>

        {/* Addresses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addressList.map((addr) => (
            <div
              key={addr.id}
              className={`bg-[#16161C] border rounded-2xl p-6 relative flex flex-col justify-between transition-colors ${
                addr.is_default ? 'border-[#E8A03A]' : 'border-[#2A2A34]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#E8A03A]">
                    {addr.label}
                  </span>
                  {addr.is_default && (
                    <span className="bg-[#E8A03A]/20 text-[#E8A03A] font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#E8A03A]/40">
                      DEFAULT
                    </span>
                  )}
                </div>

                <h4 className="font-semibold text-sm text-[#F4F2EE]">{addr.name}</h4>
                <p className="text-xs text-[#8A8794] leading-relaxed">
                  {addr.address_line1}
                  {addr.address_line2 && `, ${addr.address_line2}`}
                  <br />
                  {addr.city}, {addr.state} {addr.pincode}
                  <br />
                  {addr.country}
                </p>
                <p className="text-[11px] font-mono text-[#5C5A66] pt-1">Phone: {addr.phone}</p>
              </div>

              {/* Action links */}
              <div className="pt-4 mt-4 border-t border-[#2A2A34] flex items-center justify-between text-xs">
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
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Add New Card Button */}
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

        {/* Add Address Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="ADD NEW ADDRESS"
          description="Enter recipient and delivery location details."
        >
          <form onSubmit={handleAddAddress} className="space-y-4 mt-4">
            <Select
              label="Address Type"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            >
              <option value="Home">Home</option>
              <option value="Studio / Office">Studio / Office</option>
              <option value="Other">Other</option>
            </Select>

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
            />

            <Input
              label="Street Address"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="123 Figure Blvd"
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
              <Button type="submit" variant="primary">
                Save Address
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AccountLayout>
  );
};
