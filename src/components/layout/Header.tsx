import React, { useState } from 'react';
import {
  ChevronRight,
  Building2,
  ChevronDown,
  Plus,
  Shield,
  Eye,
  Lock,
  CheckCircle2,
  KeyRound,
  X
} from 'lucide-react';
import { CURRENT_PROJECT } from '../../data/mockData';
import { TabId, UserAccount } from '../../types';
import { cn } from '../../lib/utils';

export interface HeaderProps {
  activeTab: TabId;
  currentUser: UserAccount;
  accounts: UserAccount[];
  onSwitchAccount: (accountId: string) => void;
  onLoginWithCredentials: (
    username: string,
    password: string
  ) => { ok: boolean; error?: string };
  onCreateNewEstimate: () => void;
}

const TAB_TITLES: Record<TabId, string> = {
  'trang-chu': 'Trang chủ Điều hành QS',
  'ngan-hang-gia': 'Ngân hàng Giá Xây dựng',
  'phan-mem-du-toan': 'Phần mềm Dự toán BOQ',
  'phan-tich-va-rui-ro': 'Phân tích & Rủi ro Định mức',
  'trung-tam-du-lieu': 'Trung tâm Dữ liệu & Cloud Sync',
  'quan-ly-va-cai-dat': 'Quản lý & Cài đặt'
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  currentUser,
  accounts,
  onSwitchAccount,
  onLoginWithCredentials,
  onCreateNewEstimate
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const canModify = currentUser.role === 'Admin' || currentUser.role === 'Editor';

  const roleBadgeClass =
    currentUser.role === 'Admin'
      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
      : currentUser.role === 'Editor'
      ? 'bg-emerald-50 text-[#059669] border-emerald-200'
      : 'bg-amber-50 text-[#D97706] border-amber-200';

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLoginWithCredentials(usernameInput.trim(), passwordInput);
    if (!res.ok) {
      setLoginError(res.error ?? 'Đăng nhập thất bại.');
      return;
    }
    setLoginError(null);
    setUsernameInput('');
    setPasswordInput('');
    setLoginModalOpen(false);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 left-64 right-0 h-16 bg-white z-40 border-b border-slate-200/80 shadow-sm flex items-center justify-between px-6">
        {/* Left Project Context Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="font-bold text-[#0F172A]">BLUEMARQ</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#0F172A] font-semibold">
              {TAB_TITLES[activeTab]}
            </span>
          </div>

          <div className="hidden xl:block h-4 w-px bg-slate-200" />

          <div className="hidden xl:flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-lg">
            <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-xs font-semibold text-[#0F172A] truncate max-w-[260px]">
              {CURRENT_PROJECT.name}
            </span>
          </div>

          {currentUser.role === 'Viewer' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[#D97706] text-[11px] font-bold">
              <Eye className="w-3.5 h-3.5" />
              <span>Chế độ Chỉ xem (Safe Mode)</span>
            </span>
          )}
        </div>

        {/* Right Actions & RBAC Account Switcher */}
        <div className="flex items-center gap-3">
          {canModify && (
            <button
              type="button"
              onClick={onCreateNewEstimate}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Tạo Dự toán Mới</span>
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 shadow-sm transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1E1B4B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </div>
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#0F172A] leading-tight">
                    {currentUser.fullName}
                  </span>
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded-md text-[10px] font-bold border leading-none',
                      roleBadgeClass
                    )}
                  >
                    {currentUser.role}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 leading-tight mt-0.5">
                  {currentUser.title}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200/80 shadow-lg z-50 overflow-hidden">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-bold text-[#0F172A]">
                        Chuyển nhanh Vai trò RBAC
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setLoginModalOpen(true);
                      }}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span>Đăng nhập</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {accounts.map((acc) => {
                      const isCurrent = acc.id === currentUser.id;
                      const isLocked = acc.status === 'Locked';
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          disabled={isLocked}
                          onClick={() => {
                            onSwitchAccount(acc.id);
                            setMenuOpen(false);
                          }}
                          className={cn(
                            'w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors',
                            isLocked
                              ? 'opacity-50 cursor-not-allowed bg-slate-50/70'
                              : isCurrent
                              ? 'bg-indigo-50/60'
                              : 'hover:bg-slate-50 cursor-pointer'
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-[#1E1B4B] text-xs font-bold flex items-center justify-center shrink-0">
                              {acc.avatar}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-[#0F172A] truncate">
                                {acc.fullName}
                              </span>
                              <span className="text-[11px] text-slate-500 truncate">
                                @{acc.username} • {acc.role}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-[#E11D48] border border-rose-200 text-[10px] font-bold">
                                <Lock className="w-3 h-3" />
                                Locked
                              </span>
                            ) : isCurrent ? (
                              <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                            ) : (
                              <span className="text-[11px] font-semibold text-indigo-600">
                                Chọn
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Credentials Login Modal */}
      {loginModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Đăng nhập Tài khoản Ngân Hàng Giá (RBAC)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoginModalOpen(false);
                  setLoginError(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-5 flex flex-col gap-4">
              {loginError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-[#E11D48]">
                  {loginError}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Tên đăng nhập (Username)
                </label>
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="VD: admin.qs, mai.qs.editor, bod.viewer"
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Mật khẩu (Password)
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Xác nhận Đăng nhập
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
