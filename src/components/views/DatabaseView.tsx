import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Upload,
  SlidersHorizontal,
  RotateCcw,
  ArrowDown,
  ArrowUp,
  BarChart2,
  Plus,
  Edit3,
  Trash2,
  ShieldCheck,
  FileSpreadsheet,
  CheckCircle2,
  X,
  SquarePlus,
  TrendingUp
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { MATERIAL_TRENDS } from '../../data/mockData';
import {
  downloadUnitRateTemplate,
  exportUnitRatesToExcel,
  parseUnitRatesFromBuffer
} from '../../lib/excel';
import {
  UnitRateCategory,
  UnitRateItem,
  UnitRateRegion,
  UnitRateSourceType,
  UserRole
} from '../../types';
import { cn } from '../../lib/utils';

export interface DatabaseViewProps {
  unitRates: UnitRateItem[];
  userRole: UserRole;
  onAddUnitRate: (item: Omit<UnitRateItem, 'id' | 'stt'>) => void;
  onBulkImportUnitRates: (
    items: Omit<UnitRateItem, 'id' | 'stt'>[],
    sourceFileName: string
  ) => { added: number; updated: number };
  onUpdateUnitRate: (item: UnitRateItem) => void;
  onDeleteUnitRate: (id: string) => void;
  onApplyToBoq: (item: UnitRateItem) => void;
}

const EMPTY_RATE: Omit<UnitRateItem, 'id' | 'stt'> = {
  code: '',
  name: '',
  specs: '',
  unit: 'm³',
  materialPrice: 1200000,
  laborPrice: 180000,
  machineryPrice: 80000,
  totalPrice: 1460000,
  source: 'ĐM DXG 2026',
  category: 'betong',
  region: 'hcm',
  type: 'dxg'
};

export const DatabaseView: React.FC<DatabaseViewProps> = ({
  unitRates,
  userRole,
  onAddUnitRate,
  onBulkImportUnitRates,
  onUpdateUnitRate,
  onDeleteUnitRate,
  onApplyToBoq
}) => {
  const canModify = userRole === 'Admin' || userRole === 'Editor';

  const [activeSourceTab, setActiveSourceTab] = useState<'all' | UnitRateSourceType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('hcm');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UnitRateItem | null>(null);
  const [formState, setFormState] = useState<Omit<UnitRateItem, 'id' | 'stt'>>(EMPTY_RATE);
  const [selectedTrendId, setSelectedTrendId] = useState<string>(MATERIAL_TRENDS[0].id);
  const [chartMode, setChartMode] = useState<'single' | 'compare'>('single');

  const MONTH_LABELS = ['T7/26', 'T8/26', 'T9/26', 'T10/26', 'T11/26', 'T12/26'];

  const selectedTrend = useMemo(
    () => MATERIAL_TRENDS.find((t) => t.id === selectedTrendId) ?? MATERIAL_TRENDS[0],
    [selectedTrendId]
  );

  const singleMaterialChartData = useMemo(() => {
    return selectedTrend.history.map((price, idx) => ({
      month: MONTH_LABELS[idx] ?? `T${idx + 7}`,
      price
    }));
  }, [selectedTrend]);

  const compareIndexChartData = useMemo(() => {
    return MONTH_LABELS.map((month, idx) => {
      const steelBase = MATERIAL_TRENDS[0].history[0] || 1;
      const cementBase = MATERIAL_TRENDS[1].history[0] || 1;
      const sandBase = MATERIAL_TRENDS[2].history[0] || 1;
      return {
        month,
        steel: Number(((MATERIAL_TRENDS[0].history[idx] / steelBase) * 100).toFixed(1)),
        cement: Number(((MATERIAL_TRENDS[1].history[idx] / cementBase) * 100).toFixed(1)),
        sand: Number(((MATERIAL_TRENDS[2].history[idx] / sandBase) * 100).toFixed(1))
      };
    });
  }, []);

  const selectedTrendStats = useMemo(() => {
    const vals = selectedTrend.history;
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const avg = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
    const sixMonthPct =
      vals[0] > 0 ? Number((((vals[vals.length - 1] - vals[0]) / vals[0]) * 100).toFixed(1)) : 0;
    return { min, max, avg, sixMonthPct };
  }, [selectedTrend]);

  const showToast = (msg: string) => {
    setActionNotice(msg);
    window.setTimeout(() => setActionNotice(null), 3200);
  };

  const filteredRates = useMemo(() => {
    return unitRates.filter((item) => {
      if (activeSourceTab !== 'all' && item.type !== activeSourceTab) return false;
      if (categoryFilter && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.specs.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [unitRates, activeSourceTab, categoryFilter, searchQuery]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormState({
      ...EMPTY_RATE,
      code: `AF.${Math.floor(10000 + Math.random() * 89999)}`
    });
    setModalOpen(true);
  };

  const openEditModal = (item: UnitRateItem) => {
    setEditingItem(item);
    const { id: _id, stt: _stt, ...rest } = item;
    setFormState(rest);
    setModalOpen(true);
  };

  const handleExportExcel = () => {
    const filename = exportUnitRatesToExcel(
      filteredRates.length > 0 ? filteredRates : unitRates
    );
    showToast(
      `Đã xuất thành công ${filteredRates.length > 0 ? filteredRates.length : unitRates.length} đầu mục ra tệp [${filename}]!`
    );
  };

  const handleDownloadTemplate = () => {
    const filename = downloadUnitRateTemplate();
    showToast(`Đã tải biểu mẫu chuẩn [${filename}] về máy!`);
  };

  const handleImportExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseUnitRatesFromBuffer(buffer);
      if (parsed.items.length === 0) {
        showToast(
          `Không tìm thấy dòng định mức hợp lệ trong sheet [${parsed.sheetName}] của tệp [${file.name}]. Hãy dùng file mẫu (.xlsx)!`
        );
      } else {
        const res = onBulkImportUnitRates(parsed.items, file.name);
        showToast(
          `Đã nhập thành công từ [${file.name}] (Sheet: ${parsed.sheetName}): +${res.added} mã mới, cập nhật ${res.updated} mã trùng!`
        );
      }
    } catch {
      showToast(`Không thể đọc tệp [${file.name}]. Vui lòng chọn tệp .xlsx, .xls hoặc .csv hợp lệ.`);
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalPrice =
      formState.materialPrice + formState.laborPrice + formState.machineryPrice;
    const payload = { ...formState, totalPrice };

    if (editingItem) {
      onUpdateUnitRate({ id: editingItem.id, stt: editingItem.stt, ...payload });
      showToast(`Đã cập nhật đơn giá định mức [${payload.code}] thành công!`);
    } else {
      onAddUnitRate(payload);
      showToast(`Đã thêm mới đầu mục định mức [${payload.code}] vào Ngân hàng Giá!`);
    }
    setModalOpen(false);
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1680px] mx-auto w-full">
      {/* Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A] tracking-tight">
              Ngân hàng Dữ liệu Đơn giá & Định mức Xây dựng
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#059669]" />
              18.420 đầu mục chuẩn hóa Q4/2026
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Cơ sở dữ liệu định mức nội bộ DXG, định mức Nhà nước (TT 12/2021/TT-BXD) và đơn giá lịch sử các gói thầu trúng tuyển.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl shadow-sm text-xs font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            <span>Tải file mẫu</span>
          </button>

          {canModify && (
            <label className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] px-3.5 py-2 rounded-xl shadow-sm text-xs font-bold cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>Nhập Excel (.XLSX)</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => void handleImportExcelFile(e)}
                className="hidden"
              />
            </label>
          )}

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2 rounded-xl shadow-sm text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#059669]" />
            <span>Xuất Excel (.XLSX)</span>
          </button>

          {canModify && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-sm text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Định mức Mới</span>
            </button>
          )}
        </div>
      </div>

      {actionNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#059669] text-xs rounded-xl flex items-center justify-between font-semibold shadow-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {actionNotice}
          </span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Search & Filter Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 flex flex-col gap-4">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo mã hiệu công tác (VD: AF.11111), tên công việc, quy cách vật liệu..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Source Switcher Pills (Strict Light Theme) */}
          <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl gap-1">
            {(
              [
                { id: 'all', label: `Tất cả (${unitRates.length})`, icon: null },
                { id: 'dxg', label: 'ĐM Nội bộ DXG', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
                { id: 'bxd', label: 'ĐM Nhà nước (BXD)', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
                { id: 'historical', label: 'Giá Lịch sử Trúng thầu', icon: <BarChart2 className="w-3.5 h-3.5" /> }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSourceTab(tab.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer',
                  activeSourceTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/70'
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Cascading Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-slate-500 text-xs font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Bộ lọc:
            </span>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F172A] cursor-pointer"
            >
              <option value="">Nhóm công tác: Tất cả</option>
              <option value="betong">Bê tông & Cọc</option>
              <option value="thep">Cốt thép</option>
              <option value="vankhuon">Ván khuôn</option>
              <option value="xayto">Xây, trát & Lát ốp</option>
              <option value="hoanthien">Sơn & Hoàn thiện</option>
              <option value="mep">Cơ điện MEP</option>
            </select>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F172A] cursor-pointer"
            >
              <option value="hcm">Khu vực: TP. Hồ Chí Minh</option>
              <option value="bd">Khu vực: Bình Dương</option>
              <option value="dn">Khu vực: Đà Nẵng</option>
              <option value="hn">Khu vực: Hà Nội</option>
              <option value="vt">Khu vực: Bà Rịa - Vũng Tàu</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('');
                setActiveSourceTab('all');
                setRegionFilter('hcm');
              }}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-[#E11D48] text-xs px-2.5 py-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-slate-500 text-xs">
            <span>
              Tiền tệ: <strong className="text-[#0F172A]">VNĐ</strong>
            </span>
            <span>•</span>
            <span>
              Thuế: <strong className="text-[#0F172A]">Chưa gồm VAT</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Master Unit Rates Grid */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] tracking-wider uppercase h-11 border-b border-slate-200/80 font-semibold">
                <th className="py-2.5 px-3 text-center w-12">STT</th>
                <th className="py-2.5 px-3 w-28">Mã ĐM</th>
                <th className="py-2.5 px-4 min-w-[260px]">Tên Hạng mục & Quy cách Kỹ thuật</th>
                <th className="py-2.5 px-3 text-center w-16">ĐVT</th>
                <th className="py-2.5 px-3 text-right">ĐG Vật liệu</th>
                <th className="py-2.5 px-3 text-right">ĐG Nhân công</th>
                <th className="py-2.5 px-3 text-right">ĐG Máy TC</th>
                <th className="py-2.5 px-4 text-right font-bold text-[#1E1B4B] bg-slate-100/70">
                  Tổng Đơn giá (đ)
                </th>
                <th className="py-2.5 px-3">Nguồn</th>
                {canModify && <th className="py-2.5 px-3 text-right">Thao tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRates.length === 0 ? (
                <tr>
                  <td
                    colSpan={canModify ? 10 : 9}
                    className="py-12 text-center text-slate-500 text-sm"
                  >
                    Không tìm thấy đầu mục định mức phù hợp.
                  </td>
                </tr>
              ) : (
                filteredRates.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-center font-mono text-xs text-slate-500">
                      {item.stt}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-bold text-indigo-700">
                      <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded">
                        {item.code}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#0F172A]">{item.name}</span>
                        <span className="text-[11px] text-slate-500 line-clamp-1">
                          {item.specs}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                        {item.unit}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-700">
                      {item.materialPrice.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-700">
                      {item.laborPrice.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-700">
                      {item.machineryPrice.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-extrabold text-[#1E1B4B] bg-slate-50/80">
                      {item.totalPrice.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700 border border-slate-200 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                        {item.source}
                      </span>
                    </td>
                    {canModify && (
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onApplyToBoq(item);
                              showToast(
                                `Đã đưa mã [${item.code}] vào Phần mềm Dự toán BOQ!`
                              );
                            }}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 cursor-pointer"
                            title="Áp dụng vào Bảng Dự toán BOQ"
                          >
                            <SquarePlus className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600 hover:text-[#D97706] cursor-pointer"
                            title="Chỉnh sửa đơn giá"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteUnitRate(item.id);
                              showToast(`Đã xóa mã định mức [${item.code}].`);
                            }}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-600 hover:text-[#E11D48] cursor-pointer"
                            title="Xóa định mức"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Material Price Trend Cards (Click to Inspect in Historical Chart) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MATERIAL_TRENDS.map((trend) => {
          const isSelected = chartMode === 'single' && selectedTrend.id === trend.id;
          return (
            <button
              key={trend.id}
              type="button"
              onClick={() => {
                setSelectedTrendId(trend.id);
                setChartMode('single');
              }}
              className={cn(
                'bg-white rounded-xl border p-5 shadow-sm flex flex-col justify-between text-left transition-all cursor-pointer',
                isSelected
                  ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                  : 'border-slate-200/80 hover:border-slate-300'
              )}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex flex-col">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    {trend.category}
                  </span>
                  <h4 className="text-base font-bold text-[#0F172A] mt-1">{trend.name}</h4>
                  <span className="text-xs text-slate-500 mt-0.5">{trend.specs}</span>
                </div>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-0.5 border shrink-0',
                    trend.trend === 'down'
                      ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                      : 'bg-rose-50 text-[#E11D48] border-rose-200'
                  )}
                >
                  {trend.trend === 'down' ? (
                    <ArrowDown className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowUp className="w-3.5 h-3.5" />
                  )}
                  {trend.changePercent > 0
                    ? `+${trend.changePercent}%`
                    : `${trend.changePercent}%`}
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-4 w-full">
                <div className="flex flex-col">
                  <span className="text-2xl font-extrabold text-[#1E1B4B] font-mono tracking-tight">
                    {trend.price.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">{trend.unit}</span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 w-full">
                <span>
                  30 ngày:{' '}
                  <strong className="text-[#0F172A]">
                    {trend.changeAmount > 0
                      ? `+${trend.changeAmount.toLocaleString('vi-VN')} đ`
                      : `${trend.changeAmount.toLocaleString('vi-VN')} đ`}
                  </strong>
                </span>
                <span
                  className={cn(
                    'font-semibold',
                    trend.trend === 'down' ? 'text-[#059669]' : 'text-[#E11D48]'
                  )}
                >
                  {trend.signal}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Recharts 6-Month Material Price History Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base lg:text-lg font-bold text-[#0F172A]">
                Biểu đồ Lịch sử Biến động Giá Vật liệu Xây dựng (6 Tháng)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {chartMode === 'single'
                ? `Theo dõi diễn biến giá giao dịch thực tế của ${selectedTrend.name} (${selectedTrend.unit})`
                : 'So sánh chỉ số trượt giá tương đối (Mốc T7/26 = 100 điểm) giữa Thép, Xi măng & Cát vàng'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start lg:self-auto">
            {MATERIAL_TRENDS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTrendId(t.id);
                  setChartMode('single');
                }}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  chartMode === 'single' && selectedTrend.id === t.id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                )}
              >
                {t.name.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setChartMode('compare')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                chartMode === 'compare'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-indigo-700 hover:bg-white/70'
              )}
            >
              So sánh Chỉ số (%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-9 h-64 w-full">
            {chartMode === 'single' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={singleMaterialChartData}
                  margin={{ top: 10, right: 16, left: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="materialPriceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={selectedTrend.trend === 'down' ? '#059669' : '#E11D48'}
                        stopOpacity={0.22}
                      />
                      <stop
                        offset="95%"
                        stopColor={selectedTrend.trend === 'down' ? '#059669' : '#E11D48'}
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 2000', 'dataMax + 2000']}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toLocaleString('vi-VN')}
                    width={86}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toLocaleString('vi-VN')} VNĐ`,
                      selectedTrend.name
                    ]}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={selectedTrend.trend === 'down' ? '#059669' : '#E11D48'}
                    strokeWidth={2.5}
                    fill="url(#materialPriceGrad)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={compareIndexChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[94, 118]}
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(1)} điểm`, 'Chỉ số giá']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="steel"
                    name="Thép Pomina CB400"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cement"
                    name="Xi măng Hà Tiên"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sand"
                    name="Cát vàng xây tô"
                    stroke="#E11D48"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* 6-Month Summary Panel */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            {chartMode === 'single' ? (
              <>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col">
                  <span className="text-[11px] uppercase font-semibold text-slate-500">
                    Biến động 6 tháng
                  </span>
                  <span
                    className={cn(
                      'text-xl font-extrabold font-mono mt-0.5',
                      selectedTrendStats.sixMonthPct <= 0
                        ? 'text-[#059669]'
                        : 'text-[#E11D48]'
                    )}
                  >
                    {selectedTrendStats.sixMonthPct > 0
                      ? `+${selectedTrendStats.sixMonthPct}%`
                      : `${selectedTrendStats.sixMonthPct}%`}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Thấp nhất (Min):</span>
                    <span className="font-mono font-bold text-[#1E1B4B]">
                      {selectedTrendStats.min.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cao nhất (Max):</span>
                    <span className="font-mono font-bold text-[#1E1B4B]">
                      {selectedTrendStats.max.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-slate-200/80">
                    <span className="text-slate-500">Bình quân 6T:</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {selectedTrendStats.avg.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-2.5 text-xs">
                <span className="font-bold text-[#0F172A]">Chú giải Chỉ số (Base = 100)</span>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                    Thép Pomina
                  </span>
                  <span className="font-mono font-bold text-[#059669]">97.7 (-2.3%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                    Xi măng Hà Tiên
                  </span>
                  <span className="font-mono font-bold text-[#D97706]">105.4 (+5.4%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />
                    Cát vàng xây tô
                  </span>
                  <span className="font-mono font-bold text-[#E11D48]">113.2 (+13.2%)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Unit Rate Modal */}
      {modalOpen && canModify && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingItem ? 'Chỉnh sửa Đầu mục Đơn giá' : 'Thêm Đầu mục Định mức Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Mã Hiệu Định Mức</label>
                <input
                  type="text"
                  required
                  value={formState.code}
                  onChange={(e) => setFormState({ ...formState, code: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Đơn Vị Tính</label>
                <input
                  type="text"
                  required
                  value={formState.unit}
                  onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Tên Hạng Mục Công Tác</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Quy Cách Kỹ Thuật</label>
                <input
                  type="text"
                  value={formState.specs}
                  onChange={(e) => setFormState({ ...formState, specs: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Nhóm Công Tác</label>
                <select
                  value={formState.category}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      category: e.target.value as UnitRateCategory
                    })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                >
                  <option value="betong">Bê tông & Cọc</option>
                  <option value="thep">Cốt thép</option>
                  <option value="vankhuon">Ván khuôn</option>
                  <option value="xayto">Xây, trát & Lát ốp</option>
                  <option value="hoanthien">Sơn & Hoàn thiện</option>
                  <option value="mep">Cơ điện MEP</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Loại Nguồn Định Mức</label>
                <select
                  value={formState.type}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      type: e.target.value as UnitRateSourceType,
                      source:
                        e.target.value === 'dxg'
                          ? 'ĐM DXG 2026'
                          : e.target.value === 'bxd'
                          ? 'BXD 12/2021'
                          : 'Giá trúng thầu'
                    })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                >
                  <option value="dxg">Định mức Nội bộ DXG</option>
                  <option value="bxd">Định mức Nhà nước BXD</option>
                  <option value="historical">Giá Lịch sử Trúng thầu</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">ĐG Vật liệu (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={formState.materialPrice}
                  onChange={(e) =>
                    setFormState({ ...formState, materialPrice: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">ĐG Nhân công (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={formState.laborPrice}
                  onChange={(e) =>
                    setFormState({ ...formState, laborPrice: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">ĐG Máy TC (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={formState.machineryPrice}
                  onChange={(e) =>
                    setFormState({ ...formState, machineryPrice: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-[#0F172A]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Khu Vực</label>
                <select
                  value={formState.region}
                  onChange={(e) =>
                    setFormState({ ...formState, region: e.target.value as UnitRateRegion })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]"
                >
                  <option value="hcm">TP. Hồ Chí Minh</option>
                  <option value="bd">Bình Dương</option>
                  <option value="dn">Đà Nẵng</option>
                  <option value="hn">Hà Nội</option>
                  <option value="vt">Bà Rịa - Vũng Tàu</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  {editingItem ? 'Lưu Cập Nhật' : 'Thêm Định Mức'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
