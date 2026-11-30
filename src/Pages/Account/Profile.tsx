import React, { useState } from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'
import { Camera, Check } from 'lucide-react'

export const Profile: React.FC<{ user?: User | null }> = ({
  user = null,
}) => {
  const safeUser: User = user || { id: 1, name: 'Collector', email: 'collector@example.com', phone: '+91 98765 43210' };
  const [name, setName] = useState(safeUser.name);
  const [email, setEmail] = useState(safeUser.email);
  const [phone, setPhone] = useState(safeUser.phone || '');
  const [isSaved, setIsSaved] = useState(false);
  const { addToast } = useUIStore();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    addToast({
      type: 'success',
      title: 'Profile Updated',
      message: 'Your account settings have been saved successfully.',
    });
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <AccountLayout user={safeUser} currentTab="profile">
      <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-10 max-w-2xl space-y-8">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
            PROFILE SETTINGS
          </h1>
          <p className="text-xs text-[#8A8794]">Update your personal details and contact info.</p>
        </div>

        {/* Avatar Upload Preview */}
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="w-20 h-20 rounded-full bg-[#E8A03A] text-[#0E0E12] font-display text-4xl flex items-center justify-center shadow-[0_0_20px_rgba(232,160,58,0.4)]">
              {name.charAt(0).toUpperCase()}
            </div>
            <button
              type="button"
              className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-[#F4F2EE]">{name}</h4>
            <p className="text-xs text-[#8A8794]">Collector ID: #PKL-U0{safeUser.id}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
            placeholder="+91 98765 43210"
          />

          <div className="pt-4 flex justify-end">
            <Button type="submit" variant="primary" size="md">
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" /> Saved!
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
};
