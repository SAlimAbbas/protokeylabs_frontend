import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { User } from '@/types'
import { Lock, Check } from 'lucide-react'

export const ChangePassword: React.FC<{ user?: User | null }> = ({ user: propUser = null }) => {
  const storeUser = useAuthStore((s) => s.user);
  const customerAuthStatus = useAuthStore((s) => s.customerAuthStatus);
  const activeUser = propUser || storeUser;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const { addToast } = useUIStore();

  if (customerAuthStatus === 'unauthenticated' && !activeUser) {
    return <Navigate to="/login" replace />;
  }

  const safeUser: User = activeUser || { id: 0, name: 'Collector', email: '' };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast({
        type: 'error',
        title: 'Password Mismatch',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await customerApi.changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });

      setIsUpdated(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast({
        type: 'success',
        title: 'Password Updated',
        message: res.message || 'Your account password has been updated securely.',
      });
      setTimeout(() => setIsUpdated(false), 2500);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: apiMsg || 'Unable to change password. Verify your current password.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccountLayout user={safeUser} currentTab="password">
      <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-10 max-w-xl space-y-6">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
            SECURITY & PASSWORD
          </h1>
          <p className="text-xs text-[#8A8794]">
            Ensure your account is using a secure password of at least 8 characters.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <Input
            label="New Password (min 8 chars)"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <Input
            label="Confirm New Password"
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <div className="pt-4 flex justify-end">
            <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
              {isUpdated ? (
                <>
                  <Check className="w-4 h-4" /> Password Updated
                </>
              ) : (
                'Update Password'
              )}
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
};
