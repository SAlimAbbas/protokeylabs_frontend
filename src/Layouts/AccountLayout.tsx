import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { User as UserType } from '@/types'

export interface AccountLayoutProps {
  user: UserType;
  currentTab?: 'orders' | 'notifications' | 'wishlist' | 'profile' | 'addresses' | 'password';
  children: React.ReactNode;
}

export const AccountLayout: React.FC<AccountLayoutProps> = ({
  user,
  currentTab = 'orders',
  children,
}) => {
  const tabs = [
    { id: 'orders', label: 'Order history', href: '/account/orders' },
    { id: 'notifications', label: 'Notifications', href: '/account/notifications' },
    { id: 'wishlist', label: 'Saved items', href: '/account/wishlist' },
    { id: 'profile', label: 'Profile', href: '/account/profile' },
    { id: 'addresses', label: 'Addresses', href: '/account/addresses' },
    { id: 'password', label: 'Password', href: '/account/change-password' },
  ];

  return (
    <AppLayout user={user}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="md:hidden flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#262626]">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                className={`px-3.5 py-2 rounded-[6px] text-sm font-medium shrink-0 border ${
                  isActive
                    ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
                    : 'bg-[#121212] border-[#262626] text-[#A09FA8]'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <aside className="hidden md:block md:col-span-4 lg:col-span-3">
            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-5 sticky top-24 space-y-5">
              <div className="pb-4 border-b border-[#262626]">
                <h3 className="font-semibold text-base text-[#F4F2EE] truncate">{user.name || 'Account'}</h3>
                <p className="text-sm text-[#A09FA8] truncate">{user.email}</p>
              </div>

              <nav className="space-y-1.5">
                {tabs.map((tab) => {
                  const isActive = currentTab === tab.id;
                  return (
                    <a
                      key={tab.id}
                      href={tab.href}
                      className={`block px-3.5 py-2 rounded-[6px] text-base ${
                        isActive
                          ? 'bg-[#E8A03A] text-[#0A0A0A] font-semibold'
                          : 'text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818]'
                      }`}
                    >
                      {tab.label}
                    </a>
                  );
                })}
              </nav>

              <div className="pt-4 border-t border-[#262626]">
                <a
                  href="/logout"
                  className="block px-3.5 py-2 rounded-[6px] text-base text-[#E5605A] hover:bg-[#181818]"
                >
                  Sign out
                </a>
              </div>
            </div>
          </aside>

          <section className="md:col-span-8 lg:col-span-9 min-w-0">{children}</section>
        </div>
      </div>
    </AppLayout>
  );
};
