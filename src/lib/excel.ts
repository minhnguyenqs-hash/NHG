import * as XLSX from 'xlsx';
import {
  BoqChapter,
  BoqSubItem,
  CapexBreakdownPoint,
  FluctuatingPackage,
  NormDiscrepancyItem,
  UnitRateCategory,
  UnitRateItem,
  UnitRateRegion,
  UnitRateSourceType
} from '../types';

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeHeader(key: string): string {
  return key
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function parseNumericCell(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/\s+/g, '');
    if (!cleaned) return 0;
    // Handle Vietnamese thousands separator (e.g. 1.650.000) vs decimal
    const normalized =
      cleaned.includes('.') && cleaned.includes(',')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : /^\d{1,3}(\.\d{3})+$/.test(cleaned)
        ? cleaned.replace(/\./g, '')
        : cleaned.replace(/,/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function pickCell(row: Record<string, unknown>, aliases: string[]): unknown {
  const entries = Object.entries(row);
  for (const alias of aliases) {
    const normAlias = normalizeHeader(alias);
    const match = entries.find(([k]) => {
      const nk = normalizeHeader(k);
      return nk === normAlias || nk.includes(normAlias);
    });
    if (match && match[1] !== undefined && match[1] !== null && String(match[1]).trim() !== '') {
      return match[1];
    }
  }
  return undefined;
}

function inferCategory(raw: string, name: string): UnitRateCategory {
  const text = normalizeHeader(`${raw} ${name}`);
  if (text.includes('thep') || text.includes('cb400') || text.includes('cb500')) return 'thep';
  if (text.includes('vankhuon') || text.includes('alform') || text.includes('coppha')) return 'vankhuon';
  if (text.includes('xay') || text.includes('trat') || text.includes('gach') || text.includes('to')) return 'xayto';
  if (text.includes('son') || text.includes('hoanthien') || text.includes('kinh') || text.includes('lat')) return 'hoanthien';
  if (text.includes('mep') || text.includes('dien') || text.includes('nuoc') || text.includes('pccc') || text.includes('hvac')) return 'mep';
  return 'betong';
}

function inferSourceType(raw: string): UnitRateSourceType {
  const text = normalizeHeader(raw);
  if (text.includes('bxd') || text.includes('nhanuoc') || text.includes('122021')) return 'bxd';
  if (text.includes('lichsu') || text.includes('trungthau') || text.includes('hopdong') || text.includes('historical') || text.includes('khaosat')) {
    return 'historical';
  }
  return 'dxg';
}

function inferRegion(raw: string): UnitRateRegion {
  const text = normalizeHeader(raw);
  if (text.includes('binhduong') || text === 'bd') return 'bd';
  if (text.includes('danang') || text === 'dn') return 'dn';
  if (text.includes('hanoi') || text === 'hn') return 'hn';
  if (text.includes('vungtau') || text === 'vt') return 'vt';
  return 'hcm';
}

/* ============================================================================
 * 1. NGÂN HÀNG GIÁ (UNIT RATES) — EXPORT, TEMPLATE & IMPORT
 * ========================================================================== */

export function exportUnitRatesToExcel(items: UnitRateItem[]): string {
  const rows = items.map((item, idx) => ({
    STT: idx + 1,
    'Mã ĐM': item.code,
    'Tên Hạng mục': item.name,
    'Quy cách Kỹ thuật': item.specs,
    'ĐVT': item.unit,
    'ĐG Vật liệu (VNĐ)': item.materialPrice,
    'ĐG Nhân công (VNĐ)': item.laborPrice,
    'ĐG Máy TC (VNĐ)': item.machineryPrice,
    'Tổng Đơn giá (VNĐ)': item.totalPrice,
    'Nguồn tham chiếu': item.source,
    'Nhóm công tác': item.category,
    'Khu vực': item.region.toUpperCase(),
    'Phân loại': item.type.toUpperCase()
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 14 },
    { wch: 42 },
    { wch: 48 },
    { wch: 10 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 20 },
    { wch: 18 },
    { wch: 14 },
    { wch: 10 },
    { wch: 12 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'NganHangGia');
  const filename = `BLUEMARQ_NganHangGia_${todayStamp()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function downloadUnitRateTemplate(): string {
  const sampleRows = [
    {
      'Mã ĐM': 'AF.11501',
      'Tên Hạng mục': 'Bê tông thương phẩm dầm sàn M350 đá 1x2',
      'Quy cách Kỹ thuật': 'Độ sụt 14±2cm, bơm cần 42m, phụ gia siêu dẻo R7',
      'ĐVT': 'm³',
      'ĐG Vật liệu (VNĐ)': 1490000,
      'ĐG Nhân công (VNĐ)': 190000,
      'ĐG Máy TC (VNĐ)': 95000,
      'Tổng Đơn giá (VNĐ)': 1775000,
      'Nguồn tham chiếu': 'ĐM DXG 2026',
      'Nhóm công tác': 'betong',
      'Khu vực': 'HCM'
    },
    {
      'Mã ĐM': 'AF.61320',
      'Tên Hạng mục': 'Cốt thép cột vách CB500-V đường kính D>18mm',
      'Quy cách Kỹ thuật': 'Thép Hòa Phát/Pomina, đã tính hao hụt cắt uốn 2.5%',
      'ĐVT': 'tấn',
      'ĐG Vật liệu (VNĐ)': 16400000,
      'ĐG Nhân công (VNĐ)': 3100000,
      'ĐG Máy TC (VNĐ)': 420000,
      'Tổng Đơn giá (VNĐ)': 19920000,
      'Nguồn tham chiếu': 'Giá trúng thầu Q4',
      'Nhóm công tác': 'thep',
      'Khu vực': 'HCM'
    },
    {
      'Mã ĐM': 'MEP.4210',
      'Tên Hạng mục': 'Cung cấp lắp đặt cáp điện Cadivi CXV 4x50mm²',
      'Quy cách Kỹ thuật': 'Lắp đặt trên thang máng cáp mạ kẽm, kèm đầu cos đồng',
      'ĐVT': 'm',
      'ĐG Vật liệu (VNĐ)': 540000,
      'ĐG Nhân công (VNĐ)': 85000,
      'ĐG Máy TC (VNĐ)': 15000,
      'Tổng Đơn giá (VNĐ)': 640000,
      'Nguồn tham chiếu': 'BXD 12/2021',
      'Nhóm công tác': 'mep',
      'Khu vực': 'HCM'
    }
  ];

  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 42 },
    { wch: 48 },
    { wch: 10 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 20 },
    { wch: 18 },
    { wch: 14 },
    { wch: 10 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Mau_NganHangGia');
  const filename = 'Mau_Nhap_NganHangGia_BLUEMARQ.xlsx';
  XLSX.writeFile(wb, filename);
  return filename;
}

export interface ParsedUnitRatesResult {
  items: Omit<UnitRateItem, 'id' | 'stt'>[];
  sheetName: string;
  skippedRows: number;
}

export function parseUnitRatesFromBuffer(buffer: ArrayBuffer): ParsedUnitRatesResult {
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0] ?? 'Sheet1';
  const ws = wb.Sheets[sheetName];
  if (!ws) {
    return { items: [], sheetName, skippedRows: 0 };
  }

  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  const items: Omit<UnitRateItem, 'id' | 'stt'>[] = [];
  let skippedRows = 0;

  for (const row of rawRows) {
    const codeRaw = pickCell(row, ['Mã ĐM', 'Ma DM', 'Mã hiệu', 'code', 'Ma']);
    const nameRaw = pickCell(row, ['Tên Hạng mục', 'Ten Hang muc', 'Tên công việc', 'name', 'Hang muc']);

    const code = codeRaw ? String(codeRaw).trim() : '';
    const name = nameRaw ? String(nameRaw).trim() : '';

    if (!code && !name) {
      skippedRows += 1;
      continue;
    }

    const specsRaw = pickCell(row, ['Quy cách', 'Mô tả', 'specs', 'description']);
    const unitRaw = pickCell(row, ['ĐVT', 'Don vi', 'unit', 'uom']);
    const matVal = parseNumericCell(pickCell(row, ['ĐG Vật liệu', 'Vat lieu', 'materialPrice', 'vl']));
    const labVal = parseNumericCell(pickCell(row, ['ĐG Nhân công', 'Nhan cong', 'laborPrice', 'nc']));
    const macVal = parseNumericCell(pickCell(row, ['ĐG Máy', 'May TC', 'machineryPrice', 'mtc']));
    const totVal = parseNumericCell(pickCell(row, ['Tổng Đơn giá', 'Tong don gia', 'Đơn giá', 'totalPrice', 'price']));
    const sourceRaw = pickCell(row, ['Nguồn', 'source']);
    const catRaw = pickCell(row, ['Nhóm', 'category']);
    const regRaw = pickCell(row, ['Khu vực', 'region']);
    const typeRaw = pickCell(row, ['Phân loại', 'type']);

    const computedTotal = totVal > 0 ? totVal : matVal + labVal + macVal;
    const materialPrice = matVal > 0 ? matVal : Math.round(computedTotal * 0.72);
    const laborPrice = labVal > 0 ? labVal : Math.round(computedTotal * 0.22);
    const machineryPrice =
      macVal > 0 ? macVal : Math.max(0, computedTotal - materialPrice - laborPrice);

    const source = sourceRaw ? String(sourceRaw).trim() : 'Excel Import';
    const type = inferSourceType(typeRaw ? String(typeRaw) : source);

    items.push({
      code: code || `IMP.${String(items.length + 1).padStart(4, '0')}`,
      name: name || `Hạng mục ${code}`,
      specs: specsRaw ? String(specsRaw).trim() : 'Nhập từ tệp Excel chuẩn BLUEMARQ',
      unit: unitRaw ? String(unitRaw).trim() : 'm³',
      materialPrice,
      laborPrice,
      machineryPrice,
      totalPrice: computedTotal || materialPrice + laborPrice + machineryPrice,
      source,
      category: inferCategory(catRaw ? String(catRaw) : '', name),
      region: inferRegion(regRaw ? String(regRaw) : 'hcm'),
      type
    });
  }

  return { items, sheetName, skippedRows };
}

/* ============================================================================
 * 2. PHẦN MỀM DỰ TOÁN BOQ — EXPORT 2-SHEET WORKBOOK & IMPORT BOQ
 * ========================================================================== */

export interface BoqExportSummary {
  projectName: string;
  projectCode: string;
  gfa: number;
  cfa: number;
  grade: string;
  stories: string;
  overheadPercent: number;
  marginPercent: number;
  contingencyPercent: number;
  kTotal: number;
  totalDirectCost: number;
  totalIndirectCost: number;
  totalContingencyCost: number;
  grandTotal: number;
  costPerGfa: number;
}

export function exportBoqToExcel(
  chapters: BoqChapter[],
  summary: BoqExportSummary
): string {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Executive Summary
  const summaryRows = [
    { 'Thông số Dự toán': 'Tên Dự án', 'Giá trị': summary.projectName },
    { 'Thông số Dự toán': 'Mã Dự toán', 'Giá trị': summary.projectCode },
    { 'Thông số Dự toán': 'Cấp Công trình', 'Giá trị': summary.grade },
    { 'Thông số Dự toán': 'Số tầng (Nổi / Hầm)', 'Giá trị': summary.stories },
    { 'Thông số Dự toán': 'Tổng diện tích sàn GFA (m²)', 'Giá trị': summary.gfa },
    { 'Thông số Dự toán': 'Diện tích CFA (m²)', 'Giá trị': summary.cfa },
    { 'Thông số Dự toán': 'Chi phí Chung & P&M (%)', 'Giá trị': summary.overheadPercent },
    { 'Thông số Dự toán': 'Lợi nhuận Định mức Margin (%)', 'Giá trị': summary.marginPercent },
    { 'Thông số Dự toán': 'Dự phòng Trượt giá (%)', 'Giá trị': summary.contingencyPercent },
    { 'Thông số Dự toán': 'Hệ số tích hợp (K_total)', 'Giá trị': summary.kTotal },
    { 'Thông số Dự toán': 'Tổng Chi phí Trực tiếp (VNĐ)', 'Giá trị': summary.totalDirectCost },
    { 'Thông số Dự toán': 'Tổng Chi phí Gián tiếp & P&M (VNĐ)', 'Giá trị': summary.totalIndirectCost },
    { 'Thông số Dự toán': 'Tổng Dự phòng phí (VNĐ)', 'Giá trị': summary.totalContingencyCost },
    { 'Thông số Dự toán': 'TỔNG DỰ TOÁN DUYỆT GROSS (VNĐ)', 'Giá trị': summary.grandTotal },
    { 'Thông số Dự toán': 'Suất vốn đầu tư (VNĐ/m² GFA)', 'Giá trị': summary.costPerGfa }
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 36 }, { wch: 42 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'TongHop_DuToan');

  // Sheet 2: Detailed BOQ Matrix
  const boqRows: Record<string, string | number>[] = [];
  for (const ch of chapters) {
    boqRows.push({
      'Mã': ch.code,
      'Tên Hạng mục Công tác': ch.title,
      'Quy cách Kỹ thuật': '',
      'ĐVT': '',
      'Khối lượng': '',
      'Đơn giá Trực tiếp (VNĐ)': '',
      'Thành tiền Trực tiếp (VNĐ)': ch.directAmount,
      'CP Gián tiếp (VNĐ)': ch.indirectAmount,
      'Tổng Thành tiền (VNĐ)': ch.totalAmount
    });
    for (const item of ch.items) {
      boqRows.push({
        'Mã': item.code,
        'Tên Hạng mục Công tác': item.name,
        'Quy cách Kỹ thuật': item.specs,
        'ĐVT': item.unit,
        'Khối lượng': item.quantity,
        'Đơn giá Trực tiếp (VNĐ)': item.directRate,
        'Thành tiền Trực tiếp (VNĐ)': item.directAmount,
        'CP Gián tiếp (VNĐ)': item.indirectAmount,
        'Tổng Thành tiền (VNĐ)': item.totalAmount
      });
    }
  }

  const wsBoq = XLSX.utils.json_to_sheet(boqRows);
  wsBoq['!cols'] = [
    { wch: 12 },
    { wch: 46 },
    { wch: 44 },
    { wch: 10 },
    { wch: 14 },
    { wch: 20 },
    { wch: 22 },
    { wch: 20 },
    { wch: 22 }
  ];
  XLSX.utils.book_append_sheet(wb, wsBoq, 'Bang_BOQ_ChiTiet');

  const filename = `BLUEMARQ_DuToan_BOQ_${todayStamp()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function parseBoqItemsFromBuffer(
  buffer: ArrayBuffer,
  indirectRateRatio = 0.178
): { items: BoqSubItem[]; sheetName: string } {
  const wb = XLSX.read(buffer, { type: 'array' });
  const preferredSheet =
    wb.SheetNames.find((n) => normalizeHeader(n).includes('boq')) ?? wb.SheetNames[0] ?? 'Sheet1';
  const ws = wb.Sheets[preferredSheet];
  if (!ws) return { items: [], sheetName: preferredSheet };

  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  const items: BoqSubItem[] = [];

  for (const row of rawRows) {
    const codeRaw = pickCell(row, ['Mã', 'Ma', 'Mã ĐM', 'code']);
    const nameRaw = pickCell(row, ['Tên Hạng mục', 'Ten Hang muc', 'Công tác', 'name']);
    const qty = parseNumericCell(pickCell(row, ['Khối lượng', 'Khoi luong', 'KL', 'quantity', 'qty']));
    const rate = parseNumericCell(
      pickCell(row, ['Đơn giá Trực tiếp', 'Đơn giá', 'Tổng Đơn giá', 'directRate', 'rate', 'price'])
    );

    const name = nameRaw ? String(nameRaw).trim() : '';
    if (!name || (qty <= 0 && rate <= 0)) continue;

    const specsRaw = pickCell(row, ['Quy cách', 'Mô tả', 'specs']);
    const unitRaw = pickCell(row, ['ĐVT', 'Don vi', 'unit']);

    const finalQty = qty > 0 ? qty : 1;
    const directAmount = Math.round(finalQty * rate);
    const indirectAmount = Math.round(directAmount * indirectRateRatio);

    items.push({
      id: `boq-imp-${Date.now()}-${items.length}`,
      code: codeRaw ? String(codeRaw).trim() : `XL.${items.length + 1}`,
      name,
      specs: specsRaw ? String(specsRaw).trim() : 'Nhập từ tệp BOQ Excel (.xlsx)',
      unit: unitRaw ? String(unitRaw).trim() : 'm²',
      quantity: finalQty,
      directRate: rate,
      directAmount,
      indirectAmount,
      totalAmount: directAmount + indirectAmount
    });
  }

  return { items, sheetName: preferredSheet };
}

/* ============================================================================
 * 3. DASHBOARD & RISK ANALYSIS — REAL EXCEL EXPORTS
 * ========================================================================== */

export function exportDashboardToExcel(
  packages: FluctuatingPackage[],
  capex: CapexBreakdownPoint[]
): string {
  const wb = XLSX.utils.book_new();

  const pkgRows = packages.map((p, idx) => ({
    STT: idx + 1,
    'Mã Gói Thầu': p.code,
    'Tên Gói Thầu': p.name,
    'Dự Án': p.projectName,
    'Giá Trị Dự Toán (VNĐ)': p.estimateValue,
    'Chênh Lệch (%)': p.diffPercent,
    'Chênh Lệch Giá Trị (VNĐ)': p.diffAmount,
    'Trạng Thái Phê Duyệt': p.approvalStatus
  }));
  const wsPkg = XLSX.utils.json_to_sheet(pkgRows);
  wsPkg['!cols'] = [
    { wch: 6 },
    { wch: 15 },
    { wch: 42 },
    { wch: 30 },
    { wch: 22 },
    { wch: 15 },
    { wch: 22 },
    { wch: 20 }
  ];
  XLSX.utils.book_append_sheet(wb, wsPkg, 'Top_GoiThau_BienDong');

  const capexRows = capex.map((c) => ({
    'Khoản mục Chi phí': c.name,
    'Tỷ trọng (%)': c.share,
    'Giá trị (Tỷ VNĐ)': c.valueBillion
  }));
  const wsCapex = XLSX.utils.json_to_sheet(capexRows);
  wsCapex['!cols'] = [{ wch: 28 }, { wch: 16 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsCapex, 'CoCau_Capex');

  const filename = `BLUEMARQ_BaoCao_SuatDauTu_${todayStamp()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function exportDiscrepanciesToExcel(items: NormDiscrepancyItem[]): string {
  const rows = items.map((row, idx) => ({
    STT: idx + 1,
    'Mã hiệu': row.code,
    'Tên Hạng mục': row.name,
    'Quy cách': row.specs,
    'Khối lượng TK': row.designQuantity,
    'ĐM Nội bộ DXG (VNĐ)': row.internalRateDxg,
    'ĐM Nhà nước BXD (VNĐ)': row.stateRateBxd,
    'Lệch KL (%)': row.quantityDiffPercent,
    'Lệch Đơn giá (%)': row.unitRateDiffPercent,
    'Đánh giá Rủi ro': row.riskLabel,
    'Kiến nghị Hành động': row.recommendation
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 14 },
    { wch: 36 },
    { wch: 40 },
    { wch: 16 },
    { wch: 20 },
    { wch: 20 },
    { wch: 14 },
    { wch: 16 },
    { wch: 24 },
    { wch: 48 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DoiSanh_DinhMuc');
  const filename = `BLUEMARQ_ThamTra_RuiRo_DinhMuc_${todayStamp()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
