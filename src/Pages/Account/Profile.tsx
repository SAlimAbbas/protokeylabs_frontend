import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { User } from '@/types'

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

  const safeUser: User = activeUser || { id: 0, name: name || 'Account', email };
  const emailChanged =
    activeUser && email.trim().toLowerCase() !== (activeUser.email || '').trim().toLowerCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (emailChanged && !currentPassword) {
      addToast({
        type: 'error',
        title: 'Password required',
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
        title: 'Profile updated',
        message: res.message || 'Your account settings have been saved.',
      });
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Update failed',
        message: apiMsg || 'Unable to update your profile.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AccountLayout user={safeUser} currentTab="profile">
      <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
            Profile settings
          </h1>
          <p className="text-base text-[#A09FA8]">Update your personal details and contact information.</p>
        </div>

        <div className="pb-4 border-b border-[#262626]">
          <p className="text-base font-medium text-[#F4F2EE]">{name || 'Account'}</p>
          <p className="text-sm font-mono text-[#A09FA8]">Account #{safeUser.id}</p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {emailChanged && (
            <Input
              label="Current password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Required to confirm email change"
            />
          )}
          <Input
            label="Phone number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
            placeholder="+91 98765 43210"
          />

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="md" isLoading={isSaving}>
              {isSaved ? 'Saved' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
};
