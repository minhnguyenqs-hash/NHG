import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  RotateCcw,
  Table,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Sliders,
  Send,
  Download,
  Info,
  TrendingUp,
  Clock
} from 'lucide-react';
import { NormDiscrepancyItem, UserRole } from '../../types';
import { exportDiscrepanciesToExcel } from '../../lib/excel';
import { cn } from '../../lib/utils';

export interface RiskViewProps {
  discrepancies: NormDiscrepancyItem[];
  userRole: UserRole;
  onResolveDiscrepancy: (id: string) => void;
}

export const RiskView: React.FC<RiskViewProps> = ({
  discrepancies,
  userRole,
  onResolveDiscrepancy
}) => {
  const canModify = userRole === 'Admin' || userRole === 'Editor';

  const [selectedVersion, setSelectedVersion] = useState('v2.4-target');
  const [filterStatus, setFilterStatus] = useState<'all' | 'red' | 'amber' | 'green'>('all');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    if (filterStatus === 'all') return discrepancies;
    return discrepancies.filter((row) => row.riskStatus === filterStatus);
  }, [discrepancies, filterStatus]);

  const redCount = discrepancies.filter((d) => d.riskStatus === 'red').length;

  const showToast = (msg: string) => {
    setActionNotice(msg);
    window.setTimeout(() => setActionNotice(null), 3200);
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1680px] mx-auto w-full">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold uppercase tracking-wider">
              Thẩm tra Dự toán Giai đoạn 2
            </span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="text-xs text-slate-600 font-semibold">
              Hệ thống Cảnh báo Sớm (EWS v4.2)
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A] tracking-tight">
            Phân tích Rủi ro Suất đầu tư & Thẩm định Sai lệch Định mức
          </h1>
          <p className="text-sm text-slate-600">
            Đối chiếu đa chiều giữa đơn giá nội bộ Tập đoàn DXG, định mức BXD 12/2021 và kịch bản stress-test vật liệu.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200/80 self-start xl:self-auto">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-slate-200 text-xs font-semibold text-[#0F172A]">
            <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-600" />
            So sánh:
          </span>
          <select
            value={selectedVersion}
            onChange={(e) => setSelectedVersion(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#0F172A] py-1 px-2 focus:outline-none cursor-pointer"
          >
            <option value="v2.4-target">Dự toán v2.4 vs Ngân sách Khái toán Ban đầu</option>
            <option value="v2.4-v1.8">Dự toán v2.4 vs Phê duyệt v1.8</option>
            <option value="v2.4-opal">Dự toán v2.4 vs Benchmark Opal Skyline</option>
          </select>
          <button
            type="button"
            onClick={() => showToast('Đã làm mới chỉ số trượt giá và nguồn định mức!')}
            className="p-1.5 text-slate-600 hover:text-[#0F172A] hover:bg-white rounded-lg cursor-pointer"
            title="Làm mới"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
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

      {/* 3 Traffic-Light Risk KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#D97706]" />
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Cảnh báo Vượt Khái toán
              </span>
              <span className="text-xs text-slate-500">Budget Overrun Alert</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[#D97706] text-xs font-semibold">
              Cảnh báo Vàng
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#1E1B4B] font-mono">+3.8%</span>
            <span className="text-sm font-semibold text-[#D97706]">(+16.4 Tỷ VNĐ)</span>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-start gap-2 text-xs text-slate-700">
            <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              <strong>Nguyên nhân:</strong> Phát sinh biện pháp thi công tầng hầm và điều chỉnh kính Facade Low-E.
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#E11D48]" />
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Chỉ số Biến động Giá Vật tư
              </span>
              <span className="text-xs text-slate-500">Material Price Volatility</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#E11D48] text-xs font-semibold">
              Trung bình - Cao
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#1E1B4B] font-mono">68</span>
            <span className="text-sm text-slate-500">/ 100</span>
            <span className="ml-2 text-xs font-bold text-[#E11D48] inline-flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +8.4 điểm tháng
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-start gap-2 text-xs text-slate-700">
            <AlertTriangle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
            <span>
              Thép Pomina tăng <strong>+4.2%</strong> và cáp đồng Cadivi tăng <strong>+5.1%</strong> trong tháng qua.
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-600" />
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Chênh lệch Định mức Cao
              </span>
              <span className="text-xs text-slate-500">Norm Discrepancy Index</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
              {redCount} Cảnh báo Đỏ
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#1E1B4B] font-mono">12</span>
            <span className="text-sm font-semibold text-slate-600">Hạng mục &gt; 8%</span>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg flex items-start gap-2 text-xs text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
            <span>
              Tiềm năng tiết kiệm <strong>8.2 Tỷ VNĐ</strong> nếu áp dụng ván khuôn nhôm nội bộ DXG.
            </span>
          </div>
        </div>
      </div>

      {/* Master Norm Comparison Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Table className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base lg:text-lg font-bold text-[#0F172A]">
                Đối sánh Định mức Nội bộ DXG vs Định mức BXD 12/2021
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Phân loại cảnh báo Đỏ (&gt;10%), Vàng (5-10%) và An toàn (&lt;5%)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            {(
              [
                { id: 'all', label: `Toàn bộ (${discrepancies.length})` },
                { id: 'red', label: 'Cảnh báo Đỏ (>10%)' },
                { id: 'amber', label: 'Cảnh báo Vàng (5-10%)' },
                { id: 'green', label: 'An toàn (<5%)' }
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilterStatus(btn.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  filterStatus === btn.id
                    ? btn.id === 'red'
                      ? 'bg-[#E11D48] text-white shadow-sm'
                      : btn.id === 'amber'
                      ? 'bg-[#D97706] text-white shadow-sm'
                      : btn.id === 'green'
                      ? 'bg-[#059669] text-white shadow-sm'
                      : 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                )}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80 h-11">
                <th className="py-2.5 px-4">Mã hiệu</th>
                <th className="py-2.5 px-4 min-w-[220px]">Tên Hạng mục</th>
                <th className="py-2.5 px-4 text-right">KL Thiết kế</th>
                <th className="py-2.5 px-4 text-right">ĐM DXG (đ)</th>
                <th className="py-2.5 px-4 text-right">ĐM BXD (đ)</th>
                <th className="py-2.5 px-4 text-right">Lệch ĐG (%)</th>
                <th className="py-2.5 px-4 text-center">Đánh giá Rủi ro</th>
                <th className="py-2.5 px-4 min-w-[220px]">Kiến nghị</th>
                {canModify && <th className="py-2.5 px-4 text-right">Xử lý</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => {
                const isRed = row.riskStatus === 'red';
                const isAmber = row.riskStatus === 'amber';
                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#1E1B4B]">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {row.code}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-[#0F172A] text-xs">{row.name}</span>
                        <span className="text-[11px] text-slate-500">{row.specs}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-700">
                      {row.designQuantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[#1E1B4B]">
                      {row.internalRateDxg.toLocaleString('vi-VN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                      {row.stateRateBxd.toLocaleString('vi-VN')}
                    </td>
                    <td
                      className={cn(
                        'px-4 py-3 text-right font-mono text-xs font-bold',
                        row.unitRateDiffPercent > 10
                          ? 'text-[#E11D48]'
                          : row.unitRateDiffPercent > 5
                          ? 'text-[#D97706]'
                          : 'text-[#059669]'
                      )}
                    >
                      {row.unitRateDiffPercent > 0
                        ? `+${row.unitRateDiffPercent}%`
                        : `${row.unitRateDiffPercent}%`}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap',
                          isRed
                            ? 'bg-rose-50 text-[#E11D48] border-rose-200'
                            : isAmber
                            ? 'bg-amber-50 text-[#D97706] border-amber-200'
                            : 'bg-emerald-50 text-[#059669] border-emerald-200'
                        )}
                      >
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            isRed
                              ? 'bg-[#E11D48]'
                              : isAmber
                              ? 'bg-[#D97706]'
                              : 'bg-[#059669]'
                          )}
                        />
                        {row.riskLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{row.recommendation}</td>
                    {canModify && (
                      <td className="px-4 py-3 text-right">
                        {row.riskStatus !== 'green' ? (
                          <button
                            type="button"
                            onClick={() => {
                              onResolveDiscrepancy(row.id);
                              showToast(`Đã chốt phương án xử lý sai lệch mã [${row.code}]!`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            Chốt duyệt
                          </button>
                        ) : (
                          <span className="text-xs text-[#059669] font-semibold">Đã chuẩn</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stress-Test & Pure White Executive Sign-off Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-bold text-[#0F172A]">
                Kịch bản Stress-test Rủi ro Tài chính (Financial Sensitivity)
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
              Hạn mức Dự phòng: 25.0 Tỷ
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5">
              <span className="text-[11px] uppercase text-slate-500 font-semibold">
                Kịch bản Cơ sở
              </span>
              <span className="text-2xl font-extrabold text-[#1E1B4B] font-mono">448.9 Tỷ</span>
              <span className="text-xs text-[#059669] font-semibold">✓ Đúng ngân sách mục tiêu</span>
            </div>
            <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl flex flex-col gap-1.5">
              <span className="text-[11px] uppercase text-[#D97706] font-semibold">
                Thép thị trường +10%
              </span>
              <span className="text-2xl font-extrabold text-[#1E1B4B] font-mono">+14.2 Tỷ</span>
              <span className="text-xs text-[#D97706] font-semibold">✓ Dự phòng đủ bù</span>
            </div>
            <div className="bg-rose-50/60 border border-rose-200 p-4 rounded-xl flex flex-col gap-1.5">
              <span className="text-[11px] uppercase text-[#E11D48] font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Chậm tiến độ 3 tháng
              </span>
              <span className="text-2xl font-extrabold text-[#E11D48] font-mono">+8.5 Tỷ</span>
              <span className="text-xs text-[#E11D48] font-semibold">⚠ Ăn mòn 34% dự phòng</span>
            </div>
          </div>
        </div>

        {/* Pure White Executive Sign-off Card (Replaced dark card for Strict Light Theme) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#059669]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                Thẩm Quyền Phê Duyệt QS
              </span>
            </div>
            <h4 className="text-lg font-bold text-[#0F172A]">
              Kết luận Đánh giá Rủi ro Ngân sách
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dự toán v2.4 nằm trong vùng kiểm soát nếu kích hoạt điều khoản đàm phán đơn giá nhôm kính và thép trực tiếp nhà máy cấp 1.
            </p>
            <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-lg text-xs flex flex-col gap-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Chỉ số rủi ro tổng hợp:</span>
                <span className="font-bold font-mono text-[#059669]">68 / 100 (Kiểm soát)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phân bổ bổ sung:</span>
                <span className="font-bold font-mono text-[#1E1B4B]">0 VNĐ (Dùng Dự phòng)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {canModify && (
              <button
                type="button"
                onClick={() =>
                  showToast('Đã ký số và gửi Báo cáo Thẩm tra Rủi ro sang HĐQT!')
                }
                className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Gửi Báo cáo Thẩm tra sang HĐQT</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const filename = exportDiscrepanciesToExcel(filteredRows);
                showToast(`Đã xuất file Excel đối sánh định mức [${filename}]!`);
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] py-2 px-3 rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Tải Excel Đối sánh Định mức (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
