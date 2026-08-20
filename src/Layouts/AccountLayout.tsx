import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Package, Heart, User, MapPin, Key, LogOut } from 'lucide-react'
import { User as UserType } from '@/types'

export interface AccountLayoutProps {
  user: UserType;
  currentTab?: 'orders' | 'wishlist' | 'profile' | 'addresses' | 'password';
  children: React.ReactNode;
}

export const AccountLayout: React.FC<AccountLayoutProps> = ({
  user,
  currentTab = 'orders',
  children,
}) => {
  const tabs = [
    { id: 'orders', label: 'My Orders', icon: Package, href: '/account/orders' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, href: '/account/wishlist' },
    { id: 'profile', label: 'Profile', icon: User, href: '/account/profile' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, href: '/account/addresses' },
    { id: 'password', label: 'Password', icon: Key, href: '/account/change-password' },
  ];

  return (
    <AppLayout user={user}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Mobile Horizontal Tabs */}
        <div className="md:hidden flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-[#2A2A34]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#E8A03A] text-[#0E0E12]'
                    : 'bg-[#16161C] border border-[#2A2A34] text-[#8A8794]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </a>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Desktop Left Sidebar (240px / 3 cols) */}
          <aside className="hidden md:block md:col-span-4 lg:col-span-3">
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sticky top-24 space-y-6">
              {/* User Card */}
              <div className="flex items-center gap-3.5 pb-6 border-b border-[#2A2A34]">
                <div className="w-12 h-12 rounded-full bg-[#E8A03A] text-[#0E0E12] font-display text-2xl flex items-center justify-center shadow-[0_0_15px_rgba(232,160,58,0.4)]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-[#F4F2EE] truncate">{user.name}</h3>
                  <p className="text-xs text-[#8A8794] truncate">{user.email}</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1.5">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = currentTab === tab.id;
                  return (
                    <a
                      key={tab.id}
                      href={tab.href}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all ${
                        isActive
                          ? 'bg-[#E8A03A] text-[#0E0E12] shadow-[0_0_12px_rgba(232,160,58,0.3)]'
                          : 'text-[#8A8794] hover:text-[#F4F2EE] hover:bg-[#1E1E28]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#0E0E12]' : 'text-[#E8A03A]'}`} />
                      {tab.label}
                    </a>
                  );
                })}
              </nav>

              {/* Sign Out */}
              <div className="pt-4 border-t border-[#2A2A34]">
                <a
                  href="/logout"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold text-[#FF7A7A] hover:bg-[#C94040]/15 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </a>
              </div>
            </div>
          </aside>

          {/* Main Account Content Area (9 cols) */}
          <section className="md:col-span-8 lg:col-span-9 min-w-0">{children}</section>
        </div>
      </div>
    </AppLayout>
  );
};
