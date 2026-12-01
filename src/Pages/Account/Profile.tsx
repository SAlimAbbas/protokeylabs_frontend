import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { User } from '@/types'
import { Check } from 'lucide-react'

export const Profile: React.FC<{ user?: User | null }> = ({ user: propUser = null }) => {
  const storeUser = useAuthStore((s) => s.user);
  const customerAuthStatus = useAuthStore((s) => s.customerAuthStatus);
  const activeUser = propUser || storeUser;

  const [name, setName] = useState(activeUser?.name || '');
  const [email, setEmail] = useState(activeUser?.email || '');
  const [phone, setPhone] = useState(activeUser?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { addToast } = useUIStore();

  useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || '');
      setEmail(activeUser.email || '');
      setPhone(activeUser.phone || '');
    }
  }, [activeUser?.id, activeUser?.name, activeUser?.email, activeUser?.phone]);

  if (customerAuthStatus === 'unauthenticated' && !activeUser) {
    return <Navigate to="/login" replace />;
  }

  const safeUser: User = activeUser || { id: 0, name: name || 'Collector', email };
  const emailChanged =
    activeUser && email.trim().toLowerCase() !== (activeUser.email || '').trim().toLowerCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (emailChanged && !currentPassword) {
      addToast({
        type: 'error',
        title: 'Password Required',
        message: 'Enter your current password to confirm an email change.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await customerApi.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        ...(emailChanged ? { current_password: currentPassword } : {}),
      });

      if (res.user) {
        useAuthStore.setState({ user: res.user });
      }
      setCurrentPassword('');
      setIsSaved(true);
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: res.message || 'Your account settings have been saved.',
      });
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: apiMsg || 'Unable to update your profile.',
      });
    } finally {
      setIsSaving(false);
    }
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

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#E8A03A] text-[#0E0E12] font-display text-4xl flex items-center justify-center">
            {(name || 'C').charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="font-semibold text-sm text-[#F4F2EE]">{name || 'Collector'}</h4>
            <p className="text-xs text-[#8A8794]">Account ID: #PKL-{safeUser.id}</p>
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

          {emailChanged && (
            <Input
              label="Current Password (Required to Change Email)"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />
          )}

          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
            placeholder="+91 98765 43210"
          />

          <div className="pt-4 flex justify-end">
            <Button type="submit" variant="primary" size="md" isLoading={isSaving}>
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" /> Saved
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
