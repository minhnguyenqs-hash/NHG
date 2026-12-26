import React, { useMemo, useState } from 'react';
import {
  Building2,
  Coins,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  ArrowDown,
  ArrowUp,
  Eye,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  CAPEX_BREAKDOWN_DATA,
  FLUCTUATING_PACKAGES,
  INVESTMENT_RATE_CHART_DATA
} from '../../data/mockData';
import { TabId } from '../../types';
import { MetricCard } from '../common/MetricCard';
import { exportDashboardToExcel } from '../../lib/excel';
import { cn, formatVnd } from '../../lib/utils';

export interface DashboardViewProps {
  unitRatesCount: number;
  riskAlertCount: number;
  onNavigateTab: (tab: TabId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  unitRatesCount,
  riskAlertCount,
  onNavigateTab
}) => {
  const [filterType, setFilterType] = useState<'all' | 'resort' | 'office' | 'residential'>('all');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredPackages = useMemo(() => {
    if (filterType === 'all') return FLUCTUATING_PACKAGES;
    return FLUCTUATING_PACKAGES.filter((p) => p.projectType === filterType);
  }, [filterType]);

  const handleExport = (type: 'excel' | 'pdf') => {
    if (type === 'excel') {
      const filename = exportDashboardToExcel(filteredPackages, CAPEX_BREAKDOWN_DATA);
      setExportNotice(`Đã xuất báo cáo Excel thật [${filename}] thành công!`);
    } else {
      window.print();
      setExportNotice('Đã mở hộp thoại in / lưu báo cáo PDF của trình duyệt!');
    }
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1680px] mx-auto w-full">
      {/* Top Executive Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-slate-500 text-xs uppercase tracking-wider mb-1 font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
            <span>Báo cáo Giám đốc Quản lý Chi phí (Executive QS Portal)</span>
            <span>•</span>
            <span className="tabular-nums text-slate-700">
              {unitRatesCount} mẫu định mức hiện hành • {riskAlertCount} cảnh báo rủi ro
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A] tracking-tight">
            Báo cáo Điều hành & Chỉ số Suất đầu tư
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Đánh giá rủi ro trượt giá vật tư, kiểm soát ngân sách chuẩn và biến động đơn giá BoQ thực tế.
          </p>
        </div>

        {/* Quick Project Type Filters */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200/80 self-start lg:self-center">
          {(
            [
              { id: 'all', label: 'Tất cả dự án' },
              { id: 'resort', label: 'BĐS Nghỉ dưỡng' },
              { id: 'office', label: 'Cao ốc Văn phòng' },
              { id: 'residential', label: 'Khu dân cư' }
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterType(btn.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer',
                filterType === btn.id
                  ? 'bg-white text-[#0F172A] font-bold shadow-sm'
                  : 'text-slate-600 font-medium hover:text-[#0F172A]'
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {exportNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#059669] text-xs rounded-xl flex items-center justify-between font-semibold shadow-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {exportNotice}
          </span>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Suất đầu tư Hạng A TB"
          value="15.5"
          unit="tr/m²"
          subtitle="-1.2% so với ngân sách chuẩn"
          badgeText="Tối ưu"
          badgeType="success"
          trendText="1.2% tối ưu"
          trendDirection="down"
          icon={<Building2 className="w-5 h-5 text-indigo-600" />}
        />
        <MetricCard
          title="Tổng Ngân sách Dự án"
          value="1.250"
          unit="Tỷ VNĐ"
          subtitle="12 dự án trọng điểm đang thẩm định"
          badgeText="Thực hiện 42%"
          badgeType="info"
          icon={<Coins className="w-5 h-5 text-[#1E1B4B]" />}
        />
        <MetricCard
          title="Quỹ Dự phòng (Contingency)"
          value="5.0%"
          unit="(62.5 Tỷ VNĐ)"
          subtitle="Ngưỡng DXG quy chuẩn (>4.5%)"
          badgeText="An toàn"
          badgeType="success"
          icon={<ShieldCheck className="w-5 h-5 text-[#059669]" />}
        />
        <MetricCard
          title="Trượt giá Vật tư (Q3/Q4)"
          value="+2.4%"
          unit="biến động"
          subtitle="Thép thanh vằn & Xi măng"
          badgeText="Theo dõi sát"
          badgeType="error"
          trendText="+2.4% tăng"
          trendDirection="up"
          icon={<TrendingUp className="w-5 h-5 text-[#E11D48]" />}
        />
      </div>

      {/* Mid Visual Row: Recharts Bar Chart & Donut BoQ Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Bar Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base lg:text-lg font-bold text-[#0F172A]">
                    Suất đầu tư theo Loại hình Dự án
                  </h2>
                </div>
                <span className="text-xs text-slate-500 mt-0.5">
                  So sánh Dự toán phê duyệt (BOQ) vs Thực tế giao dịch thị trường (tr/m² sàn)
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#1E1B4B]" />
                  Dự toán duyệt
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#059669]" />
                  Thực tế thị trường
                </span>
              </div>
            </div>

            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={INVESTMENT_RATE_CHART_DATA}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="type"
                    tick={{ fill: '#334155', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit=" tr"
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(1)} tr/m²`, 'Suất đầu tư']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="approved" name="Dự toán duyệt" fill="#1E1B4B" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="market" name="Thực tế thị trường" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between text-xs text-slate-600 gap-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              Khách sạn 5* có mức lệch lớn nhất (+5.7%) do thiết bị MEP nhập khẩu.
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('ngan-hang-gia')}
              className="font-semibold text-indigo-600 hover:underline shrink-0 cursor-pointer"
            >
              Xem Ngân hàng Giá →
            </button>
          </div>
        </div>

        {/* Donut BoQ Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base lg:text-lg font-bold text-[#0F172A]">
                    Cơ cấu Chi phí BoQ
                  </h2>
                </div>
                <span className="text-xs text-slate-500 mt-0.5">
                  Phân bổ Tổng mức đầu tư (Capex Structure)
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-[#1E1B4B] text-xs font-bold font-mono">
                100% = 1.250 Tỷ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 py-4">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={CAPEX_BREAKDOWN_DATA}
                      dataKey="valueBillion"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={74}
                      paddingAngle={2}
                    >
                      {CAPEX_BREAKDOWN_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${Number(value).toFixed(1)} Tỷ VNĐ`, 'Giá trị']}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '10px',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-col gap-2.5 text-xs">
                {CAPEX_BREAKDOWN_DATA.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between pb-1.5 border-b border-slate-100 last:border-b-0"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-[#1E1B4B]">{item.share}%</span>
                      <span className="text-slate-500">{item.valueBillion} Tỷ</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
            <span>
              Hệ số K: <strong className="text-[#1E1B4B]">1.065</strong> • VAT:{' '}
              <strong className="text-[#1E1B4B]">8.0%</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('phan-mem-du-toan')}
              className="font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              Mở Phần mềm Dự toán →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Top 5 Fluctuating Packages Table */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Top 5 Gói thầu Biến động Suất đầu tư Lớn nhất
            </h2>
            <span className="text-xs text-slate-500 mt-0.5">
              Các gói thầu có độ lệch dự toán trên 2% cần Hội đồng Đơn giá & QS phúc tra
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleExport('excel')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#059669]" />
              <span>Xuất Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('pdf')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Xuất Báo cáo PDF</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80 h-10">
                <th className="px-4 py-2.5">Mã Gói Thầu</th>
                <th className="px-4 py-2.5 min-w-[240px]">Tên Gói Thầu & Dự Án</th>
                <th className="px-4 py-2.5 text-right">Giá Trị Dự Toán</th>
                <th className="px-4 py-2.5 text-right">Chênh Lệch Dự Báo</th>
                <th className="px-4 py-2.5 text-center">Trạng Thái Phê Duyệt</th>
                <th className="px-4 py-2.5 text-right">Phân Tích</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredPackages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#1E1B4B]">
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {pkg.code}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#0F172A]">{pkg.name}</span>
                      <span className="text-xs text-slate-500">{pkg.projectName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[#1E1B4B]">
                    {formatVnd(pkg.estimateValue)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold">
                    {pkg.diffPercent > 0 ? (
                      <span className="inline-flex items-center gap-0.5 text-[#E11D48]">
                        <ArrowUp className="w-3.5 h-3.5" />
                        +{pkg.diffPercent}% (+{(pkg.diffAmount / 1_000_000_000).toFixed(2)} Tỷ)
                      </span>
                    ) : pkg.diffPercent < 0 ? (
                      <span className="inline-flex items-center gap-0.5 text-[#059669]">
                        <ArrowDown className="w-3.5 h-3.5" />
                        {pkg.diffPercent}% ({(pkg.diffAmount / 1_000_000_000).toFixed(2)} Tỷ)
                      </span>
                    ) : (
                      <span className="text-slate-500">0.0% (Chuẩn định mức)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={cn(
                        'inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                        pkg.statusType === 'error'
                          ? 'bg-rose-50 text-[#E11D48] border-rose-200'
                          : pkg.statusType === 'warning'
                          ? 'bg-amber-50 text-[#D97706] border-amber-200'
                          : pkg.statusType === 'success'
                          ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      )}
                    >
                      {pkg.approvalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('phan-tich-va-rui-ro')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition-colors cursor-pointer"
                      title="Xem phân tích rủi ro định mức"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Chi tiết</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
