import React, { useMemo, useState } from 'react';
import {
  Sliders,
  Percent,
  Database,
  RefreshCw,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
  Send,
  Building2,
  CheckCircle2,
  Sparkles,
  BarChart2,
  ShieldCheck,
  Upload,
  FileSpreadsheet,
  PencilLine,
  X
} from 'lucide-react';
import { CURRENT_PROJECT } from '../../data/mockData';
import { BoqChapter, BoqSubItem, TabId, UserRole } from '../../types';
import { exportBoqToExcel, parseBoqItemsFromBuffer } from '../../lib/excel';
import { cn } from '../../lib/utils';

export interface EstimatorViewProps {
  chapters: BoqChapter[];
  userRole: UserRole;
  onToggleChapter: (chapterId: string) => void;
  onUpdateBoqItem: (
    chapterId: string,
    itemId: string,
    patch: Partial<Pick<BoqSubItem, 'quantity' | 'directRate' | 'name' | 'unit'>>,
    indirectRatio?: number
  ) => void;
  onAddBoqItem: (
    chapterId: string,
    input: {
      code: string;
      name: string;
      specs: string;
      unit: string;
      quantity: number;
      directRate: number;
    },
    indirectRatio?: number
  ) => void;
  onDeleteBoqItem: (chapterId: string, itemId: string) => void;
  onImportBoqItems: (items: BoqSubItem[], fileName: string) => void;
  onNavigateTab: (tab: TabId) => void;
}

const STAGES = [
  { id: 1, title: 'Khái toán Sơ khởi', sub: 'Concept Stage (±15%)' },
  { id: 2, title: 'Khái toán Cơ sở', sub: 'Schematic Design (±5%)' },
  { id: 3, title: 'Khái toán Chi tiết', sub: 'Detailed Design (±3%)' },
  { id: 4, title: 'Dự toán Thi công', sub: 'CD / Tender BoQ (±0.5%)' }
];

export const EstimatorView: React.FC<EstimatorViewProps> = ({
  chapters,
  userRole,
  onToggleChapter,
  onUpdateBoqItem,
  onAddBoqItem,
  onDeleteBoqItem,
  onImportBoqItems,
  onNavigateTab
}) => {
  const canModify = userRole === 'Admin' || userRole === 'Editor';

  const [currentStage, setCurrentStage] = useState<number>(2);
  const [gfa, setGfa] = useState<number>(CURRENT_PROJECT.gfa);
  const [cfa, setCfa] = useState<number>(CURRENT_PROJECT.cfa);
  const [grade, setGrade] = useState<string>(CURRENT_PROJECT.grade);
  const [stories, setStories] = useState<string>(CURRENT_PROJECT.stories);

  const [overheadPercent, setOverheadPercent] = useState<number>(6.5);
  const [marginPercent, setMarginPercent] = useState<number>(5.5);
  const [contingencyPercent, setContingencyPercent] = useState<number>(5.0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add custom BOQ item modal
  const [addModalChapterId, setAddModalChapterId] = useState<string | null>(null);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newSpecs, setNewSpecs] = useState('');
  const [newUnit, setNewUnit] = useState('m²');
  const [newQty, setNewQty] = useState<number>(500);
  const [newRate, setNewRate] = useState<number>(1250000);

  const indirectRatio = useMemo(
    () => (overheadPercent + marginPercent + contingencyPercent) / 100,
    [overheadPercent, marginPercent, contingencyPercent]
  );

  const kTotal = useMemo(
    () => Number((1 + indirectRatio).toFixed(3)),
    [indirectRatio]
  );

  // Dynamically recompute every chapter & sub-item with live indirectRatio
  const liveChapters = useMemo(() => {
    return chapters.map((ch) => {
      const items = ch.items.map((item) => {
        const directAmount = Math.round(item.quantity * item.directRate);
        const indirectAmount = Math.round(directAmount * indirectRatio);
        return {
          ...item,
          directAmount,
          indirectAmount,
          totalAmount: directAmount + indirectAmount
        };
      });
      return {
        ...ch,
        items,
        directAmount: items.reduce((s, i) => s + i.directAmount, 0),
        indirectAmount: items.reduce((s, i) => s + i.indirectAmount, 0),
        totalAmount: items.reduce((s, i) => s + i.totalAmount, 0)
      };
    });
  }, [chapters, indirectRatio]);

  const totalDirectCost = useMemo(
    () => liveChapters.reduce((acc, ch) => acc + ch.directAmount, 0),
    [liveChapters]
  );

  const totalIndirectCost = useMemo(
    () => Math.round(totalDirectCost * ((overheadPercent + marginPercent) / 100)),
    [totalDirectCost, overheadPercent, marginPercent]
  );

  const totalContingencyCost = useMemo(
    () => Math.round(totalDirectCost * (contingencyPercent / 100)),
    [totalDirectCost, contingencyPercent]
  );

  const grandTotal = totalDirectCost + totalIndirectCost + totalContingencyCost;
  const costPerGfa = gfa > 0 ? Math.round(grandTotal / gfa) : 0;

  const totalItemsCount = useMemo(
    () => liveChapters.reduce((sum, ch) => sum + ch.items.length, 0),
    [liveChapters]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportBoqExcel = () => {
    const filename = exportBoqToExcel(liveChapters, {
      projectName: CURRENT_PROJECT.name,
      projectCode: CURRENT_PROJECT.code,
      gfa,
      cfa,
      grade,
      stories,
      overheadPercent,
      marginPercent,
      contingencyPercent,
      kTotal,
      totalDirectCost,
      totalIndirectCost,
      totalContingencyCost,
      grandTotal,
      costPerGfa
    });
    showToast(`Đã xuất file Dự toán 2 sheet (Tổng hợp + BOQ Chi tiết) [${filename}]!`);
  };

  const handleImportBoqFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseBoqItemsFromBuffer(buffer, indirectRatio);
      if (parsed.items.length === 0) {
        showToast(
          `Không tìm thấy dòng khối lượng BOQ hợp lệ trong sheet [${parsed.sheetName}] của tệp [${file.name}].`
        );
      } else {
        onImportBoqItems(parsed.items, file.name);
        showToast(
          `Đã nhập thành công ${parsed.items.length} hạng mục BOQ từ tệp [${file.name}]!`
        );
      }
    } catch {
      showToast(`Không thể đọc tệp [${file.name}]. Vui lòng chọn file .xlsx / .xls / .csv hợp lệ.`);
    } finally {
      e.target.value = '';
    }
  };

  const openAddItemModal = (chapterId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = liveChapters.find((c) => c.id === chapterId);
    const nextCode = target ? `${liveChapters.indexOf(target) + 1}.${target.items.length + 1}` : '1.1';
    setNewCode(nextCode);
    setNewName('');
    setNewSpecs('');
    setNewUnit('m²');
    setNewQty(500);
    setNewRate(1250000);
    setAddModalChapterId(chapterId);
  };

  const handleSubmitNewBoqItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModalChapterId || !newName.trim()) return;
    onAddBoqItem(
      addModalChapterId,
      {
        code: newCode,
        name: newName,
        specs: newSpecs,
        unit: newUnit,
        quantity: newQty,
        directRate: newRate
      },
      indirectRatio
    );
    setAddModalChapterId(null);
    showToast(`Đã thêm công tác [${newCode}] ${newName} vào bảng BOQ!`);
  };

  return (
    <div className="flex flex-col w-full pb-28">
      <div className="p-6 flex flex-col gap-6 max-w-[1680px] mx-auto w-full">
        {/* Top Context & 4-Stage Light Stepper */}
        <section className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold uppercase tracking-wider">
                  Phần mềm Dự toán QS
                </span>
                <span className="text-slate-500 text-xs">
                  • Mã dự toán: <strong className="text-[#0F172A]">{CURRENT_PROJECT.code}</strong>
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                {CURRENT_PROJECT.name} ({stories})
              </h1>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleExportBoqExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#059669]" />
                <span>Xuất BOQ (.XLSX)</span>
              </button>

              {canModify && (
                <>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold shadow-sm cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Nhập BOQ (.XLSX)</span>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={(e) => void handleImportBoqFile(e)}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('ngan-hang-gia')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <Database className="w-4 h-4 text-indigo-600" />
                    <span>Chọn từ Ngân hàng Giá</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        `Đã đồng bộ bảng BOQ với hệ số tích hợp K_total = ${kTotal}!`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Tính toán lại BOQ</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 4-Stage Stepper (Strict Light Theme) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
            {STAGES.map((stage) => {
              const isActive = currentStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setCurrentStage(stage.id)}
                  className={cn(
                    'flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer',
                    isActive
                      ? 'bg-indigo-50/80 border-indigo-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {stage.id}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-[#0F172A] truncate">
                      {stage.title}
                    </span>
                    <span className="text-[11px] text-slate-500">{stage.sub}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {toastMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#059669] text-xs rounded-xl flex items-center justify-between font-semibold shadow-sm">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="hover:underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Section A & Section B */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Section A (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Section A: Thông số Đầu vào Dự án (Key Geometry)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Quy chuẩn dữ liệu hình học và kết cấu nền móng cơ sở
                  </p>
                </div>
              </div>
              {canModify && (
                <button
                  type="button"
                  onClick={() => {
                    setGfa(68500);
                    setCfa(54200);
                    setStories('32 Nổi / 03 Hầm');
                    showToast('Đã khôi phục thông số mẫu The Diamond Bay Suites.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Thông số chuẩn</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-500 uppercase">
                  Tổng sàn GFA (m²)
                </label>
                <input
                  type="number"
                  disabled={!canModify}
                  value={gfa}
                  onChange={(e) => setGfa(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-[#1E1B4B] disabled:opacity-75"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-500 uppercase">
                  Diện tích CFA (m²)
                </label>
                <input
                  type="number"
                  disabled={!canModify}
                  value={cfa}
                  onChange={(e) => setCfa(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-[#1E1B4B] disabled:opacity-75"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-500 uppercase">
                  Cấp công trình
                </label>
                <select
                  disabled={!canModify}
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0F172A] disabled:opacity-75"
                >
                  <option value="Cấp 1 - Nhà cao tầng">Cấp 1 - Nhà cao tầng</option>
                  <option value="Cấp đặc biệt - Siêu cao">Cấp đặc biệt - Siêu cao</option>
                  <option value="Cấp 2 - Khối trung tầng">Cấp 2 - Khối trung tầng</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-500 uppercase">
                  Số tầng (Nổi/Hầm)
                </label>
                <input
                  type="text"
                  disabled={!canModify}
                  value={stories}
                  onChange={(e) => setStories(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-[#1E1B4B] disabled:opacity-75"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="font-semibold text-[#0F172A]">
                  {CURRENT_PROJECT.foundationMethod}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#1E1B4B] font-mono font-bold">
                Đơn giá móng TB: 703.650 đ/m²
              </span>
            </div>
          </div>

          {/* Section B (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Section B: Chi phí Gián tiếp
                </h2>
                <p className="text-xs text-slate-500">P&M, Margin & Dự phòng rủi ro</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {[
                {
                  label: 'Chi phí Chung & Quản lý (P&M)',
                  val: overheadPercent,
                  set: setOverheadPercent,
                  bar: 'bg-[#1E1B4B]'
                },
                {
                  label: 'Lợi nhuận Định mức (Margin)',
                  val: marginPercent,
                  set: setMarginPercent,
                  bar: 'bg-indigo-600'
                },
                {
                  label: 'Dự phòng Trượt giá & Phát sinh',
                  val: contingencyPercent,
                  set: setContingencyPercent,
                  bar: 'bg-[#059669]'
                }
              ].map((row) => (
                <div key={row.label} className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-700 font-medium">{row.label}</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canModify}
                        value={row.val}
                        onChange={(e) => row.set(Number(e.target.value))}
                        className="w-16 text-right font-mono font-bold text-[#1E1B4B] bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-xs disabled:opacity-75"
                      />
                      <span className="font-bold text-slate-700">%</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', row.bar)}
                      style={{ width: `${Math.min(100, row.val * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Hệ số tích hợp (K_total)</span>
              <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-base font-extrabold text-[#1E1B4B] font-mono">
                {kTotal}
              </span>
            </div>
          </div>
        </div>

        {/* Section C: Interactive Inline-Editable BOQ Matrix */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-base font-bold text-[#0F172A]">
                Section C: Bảng Bóc tách Dự toán Chi tiết (BOQ Matrix)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {liveChapters.length} Phân đoạn • {totalItemsCount} Công tác
              </span>
              {canModify && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-semibold">
                  <PencilLine className="w-3 h-3" />
                  Cho phép sửa trực tiếp Khối lượng & Đơn giá
                </span>
              )}
            </div>
            {canModify && (
              <button
                type="button"
                onClick={() => onNavigateTab('ngan-hang-gia')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Chèn hạng mục từ Ngân hàng Giá</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80 h-11">
                  <th className="px-4 py-2 text-center w-16">Mã</th>
                  <th className="px-4 py-2 min-w-[260px]">Tên Hạng mục & Mô tả Kỹ thuật</th>
                  <th className="px-3 py-2 text-center w-16">ĐVT</th>
                  <th className="px-3 py-2 text-right w-32">Khối lượng</th>
                  <th className="px-3 py-2 text-right w-40">Đơn giá TT (VNĐ)</th>
                  <th className="px-4 py-2 text-right">Thành tiền TT</th>
                  <th className="px-4 py-2 text-right">
                    Tổng (×{kTotal})
                  </th>
                  <th className="px-3 py-2 text-center w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {liveChapters.map((chapter) => (
                  <React.Fragment key={chapter.id}>
                    <tr
                      onClick={() => onToggleChapter(chapter.id)}
                      className="bg-slate-100/80 hover:bg-slate-100 font-bold text-[#0F172A] cursor-pointer"
                    >
                      <td className="px-4 py-2.5 text-center font-mono text-xs">
                        {chapter.code}
                      </td>
                      <td className="px-4 py-2.5 text-xs" colSpan={4}>
                        <div className="flex items-center justify-between gap-2">
                          <span>{chapter.title}</span>
                          {canModify && (
                            <button
                              type="button"
                              onClick={(e) => openAddItemModal(chapter.id, e)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 text-[11px] font-bold shadow-xs cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Thêm dòng</span>
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-700">
                        {chapter.directAmount.toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs font-extrabold text-[#1E1B4B]">
                        {chapter.totalAmount.toLocaleString('vi-VN')}
                      </td>
                      <td className="text-center px-2">
                        {chapter.collapsed ? (
                          <ChevronDown className="w-4 h-4 text-slate-500 inline" />
                        ) : (
                          <ChevronUp className="w-4 h-4 text-slate-500 inline" />
                        )}
                      </td>
                    </tr>

                    {!chapter.collapsed &&
                      chapter.items.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-500">
                            {sub.code}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-[#0F172A] text-xs">
                                {sub.name}
                              </span>
                              <span className="text-[11px] text-slate-500">{sub.specs}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-center text-xs text-slate-600">
                            {sub.unit}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {canModify ? (
                              <input
                                type="number"
                                min={0}
                                step="any"
                                aria-label={`Khối lượng ${sub.code}`}
                                value={sub.quantity}
                                onChange={(e) =>
                                  onUpdateBoqItem(
                                    chapter.id,
                                    sub.id,
                                    { quantity: Number(e.target.value) || 0 },
                                    indirectRatio
                                  )
                                }
                                className="w-28 px-2 py-1 text-right rounded-lg bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 focus:outline-none font-mono text-xs font-bold text-[#1E1B4B]"
                              />
                            ) : (
                              <span className="font-mono text-xs text-slate-700">
                                {sub.quantity.toLocaleString('vi-VN')}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {canModify ? (
                              <input
                                type="number"
                                min={0}
                                step={1000}
                                aria-label={`Đơn giá trực tiếp ${sub.code}`}
                                value={sub.directRate}
                                onChange={(e) =>
                                  onUpdateBoqItem(
                                    chapter.id,
                                    sub.id,
                                    { directRate: Number(e.target.value) || 0 },
                                    indirectRatio
                                  )
                                }
                                className="w-36 px-2 py-1 text-right rounded-lg bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 focus:outline-none font-mono text-xs font-bold text-[#1E1B4B]"
                              />
                            ) : (
                              <span className="font-mono text-xs text-slate-700">
                                {sub.directRate.toLocaleString('vi-VN')}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-800">
                            {sub.directAmount.toLocaleString('vi-VN')}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-xs font-bold text-[#1E1B4B]">
                            {sub.totalAmount.toLocaleString('vi-VN')}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            {canModify && (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBoqItem(chapter.id, sub.id);
                                  showToast(`Đã xóa hạng mục [${sub.code}] khỏi BOQ.`);
                                }}
                                className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-[#E11D48] cursor-pointer"
                                title="Xóa hạng mục BOQ"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Benchmark Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Suất vốn đầu tư (Per GFA)
              </span>
              <span className="text-xl font-extrabold text-[#1E1B4B] font-mono mt-1">
                {costPerGfa.toLocaleString('vi-VN')}{' '}
                <span className="text-xs font-normal text-slate-500 font-sans">đ/m²</span>
              </span>
              <span className="text-xs font-bold text-[#059669] mt-1">
                Tự động cập nhật theo bảng BOQ
              </span>
            </div>
            <BarChart2 className="w-7 h-7 text-indigo-600" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Trọng số Kết cấu / MEP
              </span>
              <span className="text-xl font-extrabold text-[#1E1B4B] font-mono mt-1">
                31.8% / 16.8%
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Đạt chuẩn dự án cao cấp Hạng A
              </span>
            </div>
            <Percent className="w-7 h-7 text-indigo-600" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Độ tin cậy giá (Confidence)
              </span>
              <span className="text-xl font-extrabold text-[#059669] font-mono mt-1">
                94.2%
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Dựa trên 18 gói thầu DXG tương đồng
              </span>
            </div>
            <ShieldCheck className="w-7 h-7 text-[#059669]" />
          </div>
        </div>
      </div>

      {/* Sticky Light Executive Summary Footer Bar */}
      <aside className="fixed bottom-0 left-64 right-0 z-40 bg-white border-t border-slate-200/80 shadow-lg px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">
              Chi phí Trực tiếp
            </span>
            <span className="font-mono text-sm font-bold text-[#0F172A]">
              {totalDirectCost.toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">
              Gián tiếp & Dự phòng
            </span>
            <span className="font-mono text-sm font-bold text-[#0F172A]">
              {(totalIndirectCost + totalContingencyCost).toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="flex flex-col bg-indigo-50/70 border border-indigo-200 px-3.5 py-1 rounded-xl">
            <span className="text-[10px] text-indigo-700 uppercase font-bold">
              TỔNG DỰ TOÁN DUYỆT (Gross)
            </span>
            <span className="text-lg font-extrabold text-[#1E1B4B] font-mono">
              {grandTotal.toLocaleString('vi-VN')} VNĐ
            </span>
          </div>
        </div>

        {canModify && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => showToast('Đã lưu bản nháp dự toán v2.4 vào hệ thống!')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu Bản nháp</span>
            </button>
            <button
              type="button"
              onClick={() =>
                showToast('Đã gửi hồ sơ dự toán sang Trưởng phòng QS thẩm định!')
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Trình Thẩm định QS</span>
            </button>
          </div>
        )}
      </aside>

      {/* Add Custom BOQ Item Modal */}
      {addModalChapterId && canModify && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl w-full max-w-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Thêm Hạng mục Công tác vào Bảng BOQ
              </h3>
              <button
                type="button"
                onClick={() => setAddModalChapterId(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSubmitNewBoqItem}
              className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Mã Công tác</label>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Đơn vị tính (ĐVT)</label>
                <input
                  type="text"
                  required
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Tên Hạng mục</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="VD: Chống thấm sàn mái & khu vệ sinh 2 lớp Sika..."
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Quy cách Kỹ thuật</label>
                <input
                  type="text"
                  value={newSpecs}
                  onChange={(e) => setNewSpecs(e.target.value)}
                  placeholder="Mô tả vật liệu, biện pháp thi công..."
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Khối lượng</label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={newQty}
                  onChange={(e) => setNewQty(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#1E1B4B]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Đơn giá Trực tiếp (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={newRate}
                  onChange={(e) => setNewRate(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#1E1B4B]"
                />
              </div>
              <div className="md:col-span-2 p-3 rounded-lg bg-indigo-50/70 border border-indigo-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-indigo-800">
                  Dự kiến Thành tiền (đã nhân K_total = {kTotal}):
                </span>
                <span className="font-mono font-extrabold text-[#1E1B4B]">
                  {Math.round(newQty * newRate * kTotal).toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalChapterId(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Thêm vào BOQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
