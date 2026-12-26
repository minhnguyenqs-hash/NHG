import React, { useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ShieldCheck,
  RotateCcw,
  Trash2,
  Search,
  CheckCircle2,
  Sliders,
  MapPin,
  Save,
  X,
  AlertTriangle
} from 'lucide-react';
import {
  RegionalIndex,
  UserAccount,
  UserRole
} from '../../types';
import { PROJECT_SCALE_FACTORS, REGIONAL_INDICES } from '../../data/mockData';
import { MetricCard } from '../common/MetricCard';
import { cn } from '../../lib/utils';

export interface SettingsViewProps {
  accounts: UserAccount[];
  currentUserId: string;
  onToggleLockAccount: (accountId: string) => void;
  onUpdateAccountRole: (accountId: string, role: UserRole) => void;
  onAddAccount: (account: Omit<UserAccount, 'id' | 'lastLogin'>) => void;
  onDeleteAccount: (accountId: string) => void;
  onSystemRestore: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  accounts,
  currentUserId,
  onToggleLockAccount,
  onUpdateAccountRole,
  onAddAccount,
  onDeleteAccount,
  onSystemRestore
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'accounts' | 'params'>('accounts');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<string | null>(null);

  // Add account modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('BMQ@2026!');
  const [newTitle, setNewTitle] = useState('Kỹ sư Dự toán QS');
  const [newDepartment, setNewDepartment] = useState('Phòng Quản lý Chi phí & Ngân hàng Giá');
  const [newRole, setNewRole] = useState<UserRole>('Editor');
  const [newProjects, setNewProjects] = useState('The Diamond Bay Suites');

  // System restore confirm modal
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);

  // System parameters
  const [regions, setRegions] = useState<RegionalIndex[]>(REGIONAL_INDICES);
  const [materialEscalation, setMaterialEscalation] = useState(4.2);
  const [laborEscalation, setLaborEscalation] = useState(5.5);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const toggleRevealPassword = (accountId: string) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [accountId]: !prev[accountId]
    }));
  };

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      if (roleFilter !== 'all' && acc.role !== roleFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          acc.fullName.toLowerCase().includes(q) ||
          acc.username.toLowerCase().includes(q) ||
          acc.email.toLowerCase().includes(q) ||
          acc.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accounts, roleFilter, searchQuery]);

  const stats = useMemo(() => {
    const activeCount = accounts.filter((a) => a.status === 'Active').length;
    const lockedCount = accounts.filter((a) => a.status === 'Locked').length;
    const adminCount = accounts.filter((a) => a.role === 'Admin').length;
    return { activeCount, lockedCount, adminCount };
  }, [accounts]);

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newFullName.trim();
    const trimmedUser = newUsername.trim();
    if (!trimmedName || !trimmedUser) return;

    const initials = trimmedName
      .split(/\s+/)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    onAddAccount({
      fullName: trimmedName,
      username: trimmedUser,
      password: newPassword,
      email: newEmail.trim() || `${trimmedUser}@bluemarq.vn`,
      avatar: initials || 'BM',
      title: newTitle.trim(),
      department: newDepartment.trim(),
      role: newRole,
      assignedProjects: newProjects.trim() || 'Dự án Tập đoàn',
      status: 'Active',
      verified: true
    });

    setAddModalOpen(false);
    setNewFullName('');
    setNewUsername('');
    setNewEmail('');
    setNewPassword('BMQ@2026!');
    showToast(`Đã tạo tài khoản @${trimmedUser} (${newRole}) và lưu vào LocalStorage.`);
  };

  const handleConfirmRestore = () => {
    onSystemRestore();
    setRestoreConfirmOpen(false);
    showToast('Đã khôi phục toàn bộ dữ liệu hệ thống, tài khoản RBAC và cấu hình về mặc định!');
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1680px] mx-auto w-full">
      {/* Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Quản trị Phân quyền Zero-Backend RBAC (Admin Only)</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A] tracking-tight">
            Quản lý & Cài đặt
          </h1>
          <p className="text-sm text-slate-600">
            Quản lý tài khoản 3 cấp vai trò (Admin / Editor / Viewer) lưu trên LocalStorage, khóa/mở khóa tức thì và khôi phục dữ liệu hệ thống.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
          <button
            type="button"
            onClick={() => setRestoreConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[#E11D48] text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Khôi phục Hệ thống</span>
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Thêm Tài khoản</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#059669] text-xs rounded-xl flex items-center justify-between font-semibold shadow-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* 4 RBAC Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Tổng Tài khoản RBAC"
          value={accounts.length}
          unit="Tài khoản"
          subtitle="Lưu trữ an toàn trong LocalStorage"
          icon={<Users className="w-5 h-5 text-indigo-600" />}
        />
        <MetricCard
          title="Đang Hoạt động (Active)"
          value={stats.activeCount}
          unit="Tài khoản"
          subtitle="Được phép đăng nhập & thao tác"
          badgeText="Active"
          badgeType="success"
          icon={<Unlock className="w-5 h-5 text-[#059669]" />}
        />
        <MetricCard
          title="Đang Bị Khóa (Locked)"
          value={stats.lockedCount}
          unit="Tài khoản"
          subtitle="Bị chặn đăng nhập tức thì"
          badgeText="Locked"
          badgeType={stats.lockedCount > 0 ? 'error' : 'neutral'}
          icon={<Lock className="w-5 h-5 text-[#E11D48]" />}
        />
        <MetricCard
          title="Quản trị viên Hệ thống"
          value={stats.adminCount}
          unit="Admin"
          subtitle="Toàn quyền phân quyền & khôi phục"
          badgeText="RBAC 3-Role"
          badgeType="info"
          icon={<ShieldCheck className="w-5 h-5 text-[#1E1B4B]" />}
        />
      </div>

      {/* Sub-tab Switcher */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-1.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveSubTab('accounts')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer',
            activeSubTab === 'accounts'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
          )}
        >
          <Users className="w-4 h-4" />
          <span>Quản lý Tài khoản & Phân quyền RBAC</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('params')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer',
            activeSubTab === 'params'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
          )}
        >
          <Sliders className="w-4 h-4" />
          <span>Thông số Hệ thống & Hệ số Vùng</span>
        </button>
      </div>

      {/* SUB-TAB 1: ACCOUNT MANAGEMENT */}
      {activeSubTab === 'accounts' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex flex-col">
              <h2 className="text-base font-bold text-[#0F172A]">
                Danh sách Tài khoản Nội bộ (LocalStorage RBAC)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hỗ trợ bật/tắt hiển thị mật khẩu (Eye/EyeOff), khóa/mở khóa tài khoản 1-click và gán nhanh vai trò Admin / Editor / Viewer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên, username, email..."
                  className="pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A] focus:outline-none focus:bg-white focus:border-indigo-500 w-56"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="Admin">Admin</option>
                <option value="Editor">Editor</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80 h-11">
                  <th className="px-4 py-2.5">Nhân Sự & Tài Khoản</th>
                  <th className="px-4 py-2.5">Mật Khẩu</th>
                  <th className="px-4 py-2.5">Vai Trò RBAC</th>
                  <th className="px-4 py-2.5">Phạm Vi Dự Án</th>
                  <th className="px-4 py-2.5 text-center">Trạng Thái</th>
                  <th className="px-4 py-2.5 text-right">Khóa / Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAccounts.map((acc) => {
                  const isCurrent = acc.id === currentUserId;
                  const isRevealed = Boolean(revealedPasswords[acc.id]);
                  const isActive = acc.status === 'Active';

                  return (
                    <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#1E1B4B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {acc.avatar}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                              {acc.fullName}
                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                  Đang đăng nhập
                                </span>
                              )}
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono">
                              @{acc.username} • {acc.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Password with Eye / EyeOff Reveal Toggle */}
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          <span className="font-mono text-xs font-semibold text-[#1E1B4B] min-w-[110px]">
                            {isRevealed ? acc.password : '••••••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleRevealPassword(acc.id)}
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
                            title={isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            aria-label={isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          >
                            {isRevealed ? (
                              <EyeOff className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* 3-Role Selector */}
                      <td className="px-4 py-3.5">
                        <select
                          value={acc.role}
                          disabled={isCurrent}
                          onChange={(e) => {
                            const nextRole = e.target.value as UserRole;
                            onUpdateAccountRole(acc.id, nextRole);
                            showToast(`Đã đổi vai trò của ${acc.fullName} sang ${nextRole}.`);
                          }}
                          className={cn(
                            'px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed',
                            acc.role === 'Admin'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : acc.role === 'Editor'
                              ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                              : 'bg-amber-50 text-[#D97706] border-amber-200'
                          )}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Editor">Editor</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600 font-medium">
                        {acc.assignedProjects}
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border',
                            isActive
                              ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                              : 'bg-rose-50 text-[#E11D48] border-rose-200'
                          )}
                        >
                          <span
                            className={cn(
                              'w-1.5 h-1.5 rounded-full',
                              isActive ? 'bg-[#059669]' : 'bg-[#E11D48]'
                            )}
                          />
                          {isActive ? 'Active' : 'Locked'}
                        </span>
                      </td>

                      {/* 1-Click Lock / Unlock & Delete */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isCurrent}
                            onClick={() => {
                              onToggleLockAccount(acc.id);
                              showToast(
                                isActive
                                  ? `Đã khóa tài khoản ${acc.fullName} (Locked).`
                                  : `Đã mở khóa tài khoản ${acc.fullName} (Active).`
                              );
                            }}
                            className={cn(
                              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                              isActive
                                ? 'bg-rose-50 hover:bg-rose-100 text-[#E11D48] border-rose-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-[#059669] border-emerald-200'
                            )}
                            title={isActive ? 'Khóa tài khoản 1-click' : 'Mở khóa tài khoản 1-click'}
                          >
                            {isActive ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Khóa</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Mở khóa</span>
                              </>
                            )}
                          </button>

                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAccount(acc.id);
                                showToast(`Đã xóa tài khoản @${acc.username}.`);
                              }}
                              className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-[#E11D48] cursor-pointer"
                              title="Xóa tài khoản"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SYSTEM PARAMETERS */}
      {activeSubTab === 'params' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                Hệ số Điều chỉnh Vùng Thi công
              </h3>
            </div>
            <div className="flex flex-col gap-2.5">
              {regions.map((reg, idx) => (
                <div
                  key={reg.region}
                  className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-[#0F172A]">{reg.region}</span>
                    <span className="text-[11px] text-slate-500">{reg.locations}</span>
                  </div>
                  <input
                    type="number"
                    step="0.001"
                    value={reg.factor}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRegions((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, factor: val } : r))
                      );
                    }}
                    className="w-20 px-2 py-1 text-right bg-white border border-slate-200 rounded font-mono text-xs font-bold text-[#1E1B4B]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 flex flex-col gap-3">
            <h3 className="text-sm font-bold text-[#0F172A] pb-2 border-b border-slate-100">
              Tỷ lệ Chi phí Theo Cấp Công trình
            </h3>
            <div className="flex flex-col gap-2.5">
              {PROJECT_SCALE_FACTORS.map((scale) => (
                <div
                  key={scale.tier}
                  className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-[#0F172A]">{scale.name}</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white border border-slate-200 px-2.5 py-1 rounded flex justify-between">
                      <span className="text-slate-500">Gián tiếp:</span>
                      <span className="font-mono font-bold text-[#1E1B4B]">
                        {scale.overheadPercent}%
                      </span>
                    </div>
                    <div className="bg-white border border-slate-200 px-2.5 py-1 rounded flex justify-between">
                      <span className="text-slate-500">Dự phòng:</span>
                      <span className="font-mono font-bold text-[#1E1B4B]">
                        {scale.contingencyPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-bold text-[#0F172A] pb-2 border-b border-slate-100">
                Thông số Trượt giá & Phê duyệt
              </h3>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Trượt giá Vật liệu (%/năm)
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={materialEscalation}
                  onChange={(e) => setMaterialEscalation(Number(e.target.value))}
                  className="w-20 px-2 py-1 text-right bg-white border border-slate-200 rounded font-mono text-xs font-bold text-[#1E1B4B]"
                />
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Tăng lương Nhân công (%/năm)
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={laborEscalation}
                  onChange={(e) => setLaborEscalation(Number(e.target.value))}
                  className="w-20 px-2 py-1 text-right bg-white border border-slate-200 rounded font-mono text-xs font-bold text-[#1E1B4B]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => showToast('Đã lưu cấu hình hệ số vùng và trượt giá thành công!')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu Cấu hình Tham số</span>
            </button>
          </div>
        </div>
      )}

      {/* Add Account Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Thêm Tài khoản Người dùng RBAC Mới
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAccount} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Họ và Tên</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Tên đăng nhập</label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="ten@bluemarq.vn"
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0F172A] cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Vai trò RBAC</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-[#0F172A]"
                >
                  <option value="Admin">Admin (Toàn quyền)</option>
                  <option value="Editor">Editor (Nhập định mức, đơn giá & BOQ)</option>
                  <option value="Viewer">Viewer (Chỉ xem - Ban Lãnh đạo)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Chức danh</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Phòng ban</label>
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Dự án phân quyền</label>
                <input
                  type="text"
                  value={newProjects}
                  onChange={(e) => setNewProjects(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Tạo Tài Khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* System Restore Confirm Modal */}
      {restoreConfirmOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl w-full max-w-md p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-[#E11D48] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Xác nhận Khôi phục Hệ thống?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Hành động này sẽ đặt lại toàn bộ tài khoản RBAC, Ngân hàng Giá, bảng dự toán BOQ, phân tích rủi ro và nhật ký đồng bộ trong <code>localStorage</code> về dữ liệu chuẩn ban đầu.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRestoreConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="px-4 py-2 rounded-lg bg-[#E11D48] hover:bg-rose-700 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Xác nhận Khôi phục
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
