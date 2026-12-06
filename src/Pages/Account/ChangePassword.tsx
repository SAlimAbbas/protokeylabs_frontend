import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { EyeIcon, EyeOffIcon } from '@/components/icons'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { customerApi } from '@/services/api'
import { User } from '@/types'

export const ChangePassword: React.FC<{ user?: User | null }> = ({ user: propUser = null }) => {
  const storeUser = useAuthStore((s) => s.user);
  const customerAuthStatus = useAuthStore((s) => s.customerAuthStatus);
  const activeUser = propUser || storeUser;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const { addToast } = useUIStore();

  if (customerAuthStatus === 'unauthenticated' && !activeUser) {
    return <Navigate to="/login" replace />;
  }

  const safeUser: User = activeUser || { id: 0, name: 'Account', email: '' };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast({
        type: 'error',
        title: 'Password mismatch',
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
        title: 'Password updated',
        message: res.message || 'Your password has been updated.',
      });
      setTimeout(() => setIsUpdated(false), 2500);
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Update failed',
        message: apiMsg || 'Unable to change password.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccountLayout user={safeUser} currentTab="password">
      <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 max-w-xl space-y-6">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
            Change password
          </h1>
          <p className="text-base text-[#A09FA8]">
            Use a strong password of at least 8 characters.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <Input
            label="Current password"
            type={showCurrent ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            rightIcon={
              <button
                type="button"
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                onClick={() => setShowCurrent(!showCurrent)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                {showCurrent ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            }
          />

          <Input
            label="New password"
            type={showNew ? 'text' : 'password'}
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            rightIcon={
              <button
                type="button"
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                onClick={() => setShowNew(!showNew)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                {showNew ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            }
          />

          <Input
            label="Confirm new password"
            type={showConfirm ? 'text' : 'password'}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            rightIcon={
              <button
                type="button"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirm(!showConfirm)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                {showConfirm ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            }
          />

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
              {isUpdated ? 'Password updated' : 'Update password'}
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
};
