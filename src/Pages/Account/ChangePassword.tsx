import React, { useState } from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'
import { Lock, Check } from 'lucide-react'

export const ChangePassword: React.FC<{ user?: User | null }> = ({
  user = null,
}) => {
  const safeUser: User = user || { id: 1, name: 'Collector', email: 'collector@example.com' };
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdated, setIsUpdated] = useState(false);
  const { addToast } = useUIStore();

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return;

    setIsUpdated(true);
    addToast({
      type: 'success',
      title: 'Password Updated',
      message: 'Your account password has been updated securely.',
    });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setIsUpdated(false), 2500);
  };

  return (
    <AccountLayout user={safeUser} currentTab="password">
      <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-10 max-w-xl space-y-6">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
            SECURITY & PASSWORD
          </h1>
          <p className="text-xs text-[#8A8794]">
            Ensure your account is using a secure and uncompromised password.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <Input
            label="New Password (min 8 chars)"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <Input
            label="Confirm New Password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <div className="pt-4 flex justify-end">
            <Button type="submit" variant="primary" size="md">
              {isUpdated ? (
                <>
                  <Check className="w-4 h-4" /> Password Updated!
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
