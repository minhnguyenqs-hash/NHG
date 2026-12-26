import React, { useEffect, useMemo, useState } from 'react';
import {
  BoqChapter,
  BoqSubItem,
  NormDiscrepancyItem,
  SyncLogItem,
  TabId,
  UnitRateItem,
  UserAccount,
  UserRole
} from './types';
import {
  DEFAULT_USER_ACCOUNTS,
  INITIAL_BOQ_CHAPTERS,
  INITIAL_SYNC_LOGS,
  NORM_DISCREPANCY_DATA,
  UNIT_RATES
} from './data/mockData';
import {
  STORAGE_KEYS,
  clearAllAppStorage,
  loadFromStorage,
  saveToStorage
} from './lib/storage';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './components/views/DashboardView';
import { DatabaseView } from './components/views/DatabaseView';
import { EstimatorView } from './components/views/EstimatorView';
import { RiskView } from './components/views/RiskView';
import { DataCenterView } from './components/views/DataCenterView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('trang-chu');

  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    loadFromStorage<UserAccount[]>(STORAGE_KEYS.ACCOUNTS, DEFAULT_USER_ACCOUNTS)
  );
  const [currentUserId, setCurrentUserId] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.CURRENT_USER_ID, DEFAULT_USER_ACCOUNTS[0].id)
  );
  const [unitRates, setUnitRates] = useState<UnitRateItem[]>(() =>
    loadFromStorage<UnitRateItem[]>(STORAGE_KEYS.UNIT_RATES, UNIT_RATES)
  );
  const [boqChapters, setBoqChapters] = useState<BoqChapter[]>(() =>
    loadFromStorage<BoqChapter[]>(STORAGE_KEYS.BOQ_CHAPTERS, INITIAL_BOQ_CHAPTERS)
  );
  const [discrepancies, setDiscrepancies] = useState<NormDiscrepancyItem[]>(() =>
    loadFromStorage<NormDiscrepancyItem[]>(
      STORAGE_KEYS.NORM_DISCREPANCIES,
      NORM_DISCREPANCY_DATA
    )
  );
  const [syncLogs, setSyncLogs] = useState<SyncLogItem[]>(() =>
    loadFromStorage<SyncLogItem[]>(STORAGE_KEYS.SYNC_LOGS, INITIAL_SYNC_LOGS)
  );

  // Persist to localStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts), [accounts]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CURRENT_USER_ID, currentUserId), [currentUserId]);
  useEffect(() => saveToStorage(STORAGE_KEYS.UNIT_RATES, unitRates), [unitRates]);
  useEffect(() => saveToStorage(STORAGE_KEYS.BOQ_CHAPTERS, boqChapters), [boqChapters]);
  useEffect(
    () => saveToStorage(STORAGE_KEYS.NORM_DISCREPANCIES, discrepancies),
    [discrepancies]
  );
  useEffect(() => saveToStorage(STORAGE_KEYS.SYNC_LOGS, syncLogs), [syncLogs]);

  const currentUser = useMemo(() => {
    const found = accounts.find((a) => a.id === currentUserId && a.status === 'Active');
    return (
      found ??
      accounts.find((a) => a.status === 'Active') ??
      DEFAULT_USER_ACCOUNTS[0]
    );
  }, [accounts, currentUserId]);

  useEffect(() => {
    if (activeTab === 'quan-ly-va-cai-dat' && currentUser.role !== 'Admin') {
      setActiveTab('trang-chu');
    }
  }, [activeTab, currentUser.role]);

  const riskAlertCount = useMemo(
    () => discrepancies.filter((d) => d.riskStatus === 'red' || d.riskStatus === 'amber').length,
    [discrepancies]
  );

  const boqItemsCount = useMemo(
    () => boqChapters.reduce((sum, ch) => sum + ch.items.length, 0),
    [boqChapters]
  );

  // RBAC handlers
  const handleSwitchAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target || target.status === 'Locked') return;
    setCurrentUserId(target.id);
    if (target.role !== 'Admin' && activeTab === 'quan-ly-va-cai-dat') {
      setActiveTab('trang-chu');
    }
  };

  const handleLoginWithCredentials = (
    username: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const match = accounts.find(
      (a) => a.username.toLowerCase() === username.toLowerCase()
    );
    if (!match || match.password !== password) {
      return { ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' };
    }
    if (match.status === 'Locked') {
      return {
        ok: false,
        error: 'Tài khoản này đang bị khóa (Locked). Liên hệ Admin để mở khóa.'
      };
    }
    const now = new Date();
    const loginTs = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === match.id ? { ...acc, lastLogin: loginTs } : acc))
    );
    setCurrentUserId(match.id);
    if (match.role !== 'Admin' && activeTab === 'quan-ly-va-cai-dat') {
      setActiveTab('trang-chu');
    }
    return { ok: true };
  };

  const handleToggleLockAccount = (accountId: string) => {
    if (accountId === currentUser.id) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? { ...acc, status: acc.status === 'Active' ? 'Locked' : 'Active' }
          : acc
      )
    );
  };

  const handleUpdateAccountRole = (accountId: string, role: UserRole) => {
    if (accountId === currentUser.id) return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, role } : acc))
    );
  };

  const handleAddAccount = (account: Omit<UserAccount, 'id' | 'lastLogin'>) => {
    const created: UserAccount = {
      ...account,
      id: `usr-${Date.now()}`,
      lastLogin: 'Chưa đăng nhập'
    };
    setAccounts((prev) => [created, ...prev]);
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accountId === currentUser.id) return;
    setAccounts((prev) => prev.filter((acc) => acc.id !== accountId));
  };

  // Unit Rate Database handlers
  const handleAddUnitRate = (item: Omit<UnitRateItem, 'id' | 'stt'>) => {
    const nextStt = String(unitRates.length + 1).padStart(2, '0');
    const created: UnitRateItem = {
      ...item,
      id: `rate-${Date.now()}`,
      stt: nextStt
    };
    setUnitRates((prev) => [created, ...prev]);
  };

  const handleBulkImportUnitRates = (
    incoming: Omit<UnitRateItem, 'id' | 'stt'>[],
    sourceFileName: string,
    skipLog = false
  ): { added: number; updated: number } => {
    let added = 0;
    let updated = 0;

    const next = [...unitRates];
    const byCode = new Map<string, number>();
    next.forEach((r, idx) => byCode.set(r.code.toLowerCase(), idx));

    for (const item of incoming) {
      const key = item.code.toLowerCase();
      const existingIdx = byCode.get(key);
      if (existingIdx !== undefined) {
        const existing = next[existingIdx];
        next[existingIdx] = {
          ...existing,
          ...item,
          id: existing.id,
          stt: existing.stt
        };
        updated += 1;
      } else {
        const newItem: UnitRateItem = {
          ...item,
          id: `rate-imp-${Date.now()}-${added}`,
          stt: String(next.length + 1).padStart(2, '0')
        };
        next.unshift(newItem);
        byCode.clear();
        next.forEach((r, idx) => byCode.set(r.code.toLowerCase(), idx));
        added += 1;
      }
    }

    const reindexed = next.map((r, idx) => ({
      ...r,
      stt: String(idx + 1).padStart(2, '0')
    }));
    setUnitRates(reindexed);

    if (!skipLog) {
      const now = new Date();
      const ts = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      setSyncLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          timestamp: ts,
          source: 'Excel Import (SheetJS)',
          sourceType: 'excel',
          dataType: sourceFileName,
          recordsCount: incoming.length,
          fileSize: 'XLSX',
          operator: `${currentUser.fullName} (${currentUser.role})`,
          status: 'Thành công',
          statusType: 'success',
          actionNote: `Nhập Ngân hàng Giá: +${added} mới, cập nhật ${updated} mã`
        },
        ...prev
      ]);
    }

    return { added, updated };
  };

  const handleImportBoqItems = (items: BoqSubItem[], fileName: string) => {
    const directAmount = items.reduce((s, i) => s + i.directAmount, 0);
    const indirectAmount = items.reduce((s, i) => s + i.indirectAmount, 0);
    const totalAmount = items.reduce((s, i) => s + i.totalAmount, 0);

    setBoqChapters((prev) => {
      const chapterNum = prev.length + 1;
      const newChapter: BoqChapter = {
        id: `ch-imp-${Date.now()}`,
        code: `CH-${String(chapterNum).padStart(2, '0')}`,
        title: `PHÂN ĐOẠN NHẬP TỪ EXCEL (${fileName})`,
        directAmount,
        indirectAmount,
        totalAmount,
        items
      };
      return [...prev, newChapter];
    });

    const now = new Date();
    const ts = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setSyncLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: ts,
        source: 'BOQ Excel Import (SheetJS)',
        sourceType: 'excel',
        dataType: fileName,
        recordsCount: items.length,
        fileSize: 'XLSX',
        operator: `${currentUser.fullName} (${currentUser.role})`,
        status: 'Thành công',
        statusType: 'success',
        actionNote: `Đã nạp ${items.length} công tác vào Phần mềm Dự toán BOQ`
      },
      ...prev
    ]);
  };

  const handleUpdateUnitRate = (updated: UnitRateItem) => {
    setUnitRates((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleDeleteUnitRate = (id: string) => {
    setUnitRates((prev) => prev.filter((r) => r.id !== id));
  };

  // Apply unit rate from Ngân hàng Giá directly into BOQ Estimator
  const handleApplyToBoq = (rate: UnitRateItem) => {
    setBoqChapters((prev) => {
      const targetIndex =
        rate.category === 'mep'
          ? 3
          : rate.category === 'hoanthien' || rate.category === 'xayto'
          ? 2
          : 1;
      return prev.map((ch, idx) => {
        if (idx !== targetIndex && !(targetIndex >= prev.length && idx === 0)) {
          return ch;
        }
        const qty = 100;
        const directAmount = qty * rate.totalPrice;
        const indirectAmount = Math.round(directAmount * 0.178);
        const totalAmount = directAmount + indirectAmount;
        const newItem = {
          id: `boq-${Date.now()}`,
          code: rate.code,
          name: rate.name,
          specs: rate.specs,
          unit: rate.unit,
          quantity: qty,
          directRate: rate.totalPrice,
          directAmount,
          indirectAmount,
          totalAmount
        };
        const nextItems = [...ch.items, newItem];
        return {
          ...ch,
          items: nextItems,
          directAmount: nextItems.reduce((s, i) => s + i.directAmount, 0),
          indirectAmount: nextItems.reduce((s, i) => s + i.indirectAmount, 0),
          totalAmount: nextItems.reduce((s, i) => s + i.totalAmount, 0)
        };
      });
    });
  };

  const handleToggleChapter = (chapterId: string) => {
    setBoqChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId ? { ...ch, collapsed: !ch.collapsed } : ch
      )
    );
  };

  const handleDeleteBoqItem = (chapterId: string, itemId: string) => {
    setBoqChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const nextItems = ch.items.filter((i) => i.id !== itemId);
        return {
          ...ch,
          items: nextItems,
          directAmount: nextItems.reduce((s, i) => s + i.directAmount, 0),
          indirectAmount: nextItems.reduce((s, i) => s + i.indirectAmount, 0),
          totalAmount: nextItems.reduce((s, i) => s + i.totalAmount, 0)
        };
      })
    );
  };

  const handleUpdateBoqItem = (
    chapterId: string,
    itemId: string,
    patch: Partial<Pick<BoqSubItem, 'quantity' | 'directRate' | 'name' | 'unit'>>,
    indirectRatio = 0.17
  ) => {
    setBoqChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const nextItems = ch.items.map((item) => {
          if (item.id !== itemId) return item;
          const quantity =
            patch.quantity !== undefined ? Math.max(0, patch.quantity) : item.quantity;
          const directRate =
            patch.directRate !== undefined ? Math.max(0, patch.directRate) : item.directRate;
          const directAmount = Math.round(quantity * directRate);
          const indirectAmount = Math.round(directAmount * indirectRatio);
          return {
            ...item,
            ...patch,
            quantity,
            directRate,
            directAmount,
            indirectAmount,
            totalAmount: directAmount + indirectAmount
          };
        });
        return {
          ...ch,
          items: nextItems,
          directAmount: nextItems.reduce((s, i) => s + i.directAmount, 0),
          indirectAmount: nextItems.reduce((s, i) => s + i.indirectAmount, 0),
          totalAmount: nextItems.reduce((s, i) => s + i.totalAmount, 0)
        };
      })
    );
  };

  const handleAddBoqItem = (
    chapterId: string,
    input: {
      code: string;
      name: string;
      specs: string;
      unit: string;
      quantity: number;
      directRate: number;
    },
    indirectRatio = 0.17
  ) => {
    setBoqChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const directAmount = Math.round(input.quantity * input.directRate);
        const indirectAmount = Math.round(directAmount * indirectRatio);
        const created: BoqSubItem = {
          id: `boq-custom-${Date.now()}`,
          code: input.code.trim() || `${ch.items.length + 1}`,
          name: input.name.trim(),
          specs: input.specs.trim() || 'Hạng mục dự toán bổ sung',
          unit: input.unit.trim() || 'm²',
          quantity: input.quantity,
          directRate: input.directRate,
          directAmount,
          indirectAmount,
          totalAmount: directAmount + indirectAmount
        };
        const nextItems = [...ch.items, created];
        return {
          ...ch,
          collapsed: false,
          items: nextItems,
          directAmount: nextItems.reduce((s, i) => s + i.directAmount, 0),
          indirectAmount: nextItems.reduce((s, i) => s + i.indirectAmount, 0),
          totalAmount: nextItems.reduce((s, i) => s + i.totalAmount, 0)
        };
      })
    );
  };

  const handleResolveDiscrepancy = (id: string) => {
    setDiscrepancies((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              riskStatus: 'green',
              riskLabel: 'Đã chốt phương án'
            }
          : d
      )
    );
  };

  const handleAddSyncLog = (log: Omit<SyncLogItem, 'id'>) => {
    setSyncLogs((prev) => [{ ...log, id: `log-${Date.now()}` }, ...prev]);
  };

  const handleExportSnapshotJson = (): Record<string, unknown> => ({
    exportedAt: new Date().toISOString(),
    exportedBy: currentUser.username,
    unitRates,
    boqChapters,
    discrepancies
  });

  const handleSystemRestore = () => {
    clearAllAppStorage();
    setAccounts(DEFAULT_USER_ACCOUNTS);
    setCurrentUserId(DEFAULT_USER_ACCOUNTS[0].id);
    setUnitRates(UNIT_RATES);
    setBoqChapters(INITIAL_BOQ_CHAPTERS);
    setDiscrepancies(NORM_DISCREPANCY_DATA);
    setSyncLogs(INITIAL_SYNC_LOGS);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex font-sans antialiased">
      {/* Always-Expanded 256px Deep Navy Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        riskAlertCount={riskAlertCount}
        userRole={currentUser.role}
      />

      {/* Main Content Area offset by 256px */}
      <div className="flex-1 flex flex-col min-h-screen pl-64 bg-[#F8FAFC] min-w-0">
        <Header
          activeTab={activeTab}
          currentUser={currentUser}
          accounts={accounts}
          onSwitchAccount={handleSwitchAccount}
          onLoginWithCredentials={handleLoginWithCredentials}
          onCreateNewEstimate={() => setActiveTab('phan-mem-du-toan')}
        />

        {/* Workspace Canvas (Strict Light Slate #F8FAFC) */}
        <main className="flex-1 w-full pt-16 bg-[#F8FAFC]">
          {activeTab === 'trang-chu' && (
            <DashboardView
              unitRatesCount={unitRates.length}
              riskAlertCount={riskAlertCount}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'ngan-hang-gia' && (
            <DatabaseView
              unitRates={unitRates}
              userRole={currentUser.role}
              onAddUnitRate={handleAddUnitRate}
              onBulkImportUnitRates={handleBulkImportUnitRates}
              onUpdateUnitRate={handleUpdateUnitRate}
              onDeleteUnitRate={handleDeleteUnitRate}
              onApplyToBoq={handleApplyToBoq}
            />
          )}

          {activeTab === 'phan-mem-du-toan' && (
            <EstimatorView
              chapters={boqChapters}
              userRole={currentUser.role}
              onToggleChapter={handleToggleChapter}
              onUpdateBoqItem={handleUpdateBoqItem}
              onAddBoqItem={handleAddBoqItem}
              onDeleteBoqItem={handleDeleteBoqItem}
              onImportBoqItems={handleImportBoqItems}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'phan-tich-va-rui-ro' && (
            <RiskView
              discrepancies={discrepancies}
              userRole={currentUser.role}
              onResolveDiscrepancy={handleResolveDiscrepancy}
            />
          )}

          {activeTab === 'trung-tam-du-lieu' && (
            <DataCenterView
              logs={syncLogs}
              currentUser={currentUser}
              unitRatesCount={unitRates.length}
              boqItemsCount={boqItemsCount}
              onAddSyncLog={handleAddSyncLog}
              onBulkImportUnitRates={handleBulkImportUnitRates}
              onExportSnapshotJson={handleExportSnapshotJson}
            />
          )}

          {activeTab === 'quan-ly-va-cai-dat' && currentUser.role === 'Admin' && (
            <SettingsView
              accounts={accounts}
              currentUserId={currentUser.id}
              onToggleLockAccount={handleToggleLockAccount}
              onUpdateAccountRole={handleUpdateAccountRole}
              onAddAccount={handleAddAccount}
              onDeleteAccount={handleDeleteAccount}
              onSystemRestore={handleSystemRestore}
            />
          )}
        </main>
      </div>
    </div>
  );
}
