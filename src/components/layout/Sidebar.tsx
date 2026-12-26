import React from 'react';
import {
  LayoutDashboard,
  Database,
  Calculator,
  TrendingUp,
  Webhook,
  Settings,
  ShieldCheck
} from 'lucide-react';
import { TabId, UserRole } from '../../types';
import { cn } from '../../lib/utils';

export interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  riskAlertCount: number;
  userRole: UserRole;
}

interface NavItemConfig {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
  adminOnly?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  riskAlertCount,
  userRole
}) => {
  const navItems: NavItemConfig[] = [
    {
      id: 'trang-chu',
      label: 'Trang chủ',
      icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />
    },
    {
      id: 'ngan-hang-gia',
      label: 'Ngân hàng Giá',
      icon: <Database className="w-[18px] h-[18px] shrink-0" />
    },
    {
      id: 'phan-mem-du-toan',
      label: 'Phần mềm Dự toán',
      icon: <Calculator className="w-[18px] h-[18px] shrink-0" />
    },
    {
      id: 'phan-tich-va-rui-ro',
      label: 'Phân tích & Rủi ro',
      icon: <TrendingUp className="w-[18px] h-[18px] shrink-0" />,
      badgeCount: riskAlertCount
    },
    {
      id: 'trung-tam-du-lieu',
      label: 'Trung tâm Dữ liệu',
      icon: <Webhook className="w-[18px] h-[18px] shrink-0" />
    },
    {
      id: 'quan-ly-va-cai-dat',
      label: 'Quản lý & Cài đặt',
      icon: <Settings className="w-[18px] h-[18px] shrink-0" />,
      adminOnly: true
    }
  ];

  const visibleNavItems = navItems.filter(
    (item) => !item.adminOnly || userRole === 'Admin'
  );

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 min-w-64 max-w-64 bg-[#0F172A] z-50 flex flex-col justify-between border-r border-slate-800/90 shadow-xl select-none">
      <div className="flex flex-col overflow-y-auto">
        {/* Brand Header */}
        <div className="px-4 py-5 border-b border-slate-800/80 bg-[#0F172A]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-indigo-500 flex items-center justify-center font-extrabold text-white shadow-md shadow-indigo-600/30 text-sm shrink-0 mt-0.5">
              BM
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[13px] tracking-tight text-white leading-snug">
                BLUEMARQ GROUP - NGÂN HÀNG GIÁ
              </span>
              <span className="text-[11px] text-slate-400 font-medium mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>QS & Cost Intelligence v4.2</span>
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 px-3 py-4" aria-label="Điều hướng chính">
          <span className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Phân hệ Chi phí & Giá
          </span>
          {visibleNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition-all text-left cursor-pointer',
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-md shadow-indigo-600/25'
                    : 'text-slate-300 font-medium hover:bg-slate-800/80 hover:text-white'
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={cn(isActive ? 'text-white' : 'text-slate-400')}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>

                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span
                    className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#E11D48] text-white text-[11px] font-bold inline-flex items-center justify-center shadow-sm shrink-0"
                    title={`${item.badgeCount} hạng mục lệch định mức cần xử lý`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status Footer */}
      <div className="p-3.5 mx-3 mb-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
            Hệ thống DXG • Trực tuyến
          </span>
        </div>
        <p className="text-[11px] font-semibold text-slate-200 leading-relaxed">
          Dữ liệu Hệ thống: 18.420 Định mức • 12 Dự án
        </p>
      </div>
    </aside>
  );
};
