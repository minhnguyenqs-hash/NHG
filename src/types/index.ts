export type TabId =
  | 'trang-chu'
  | 'ngan-hang-gia'
  | 'phan-mem-du-toan'
  | 'phan-tich-va-rui-ro'
  | 'trung-tam-du-lieu'
  | 'quan-ly-va-cai-dat';

export type UserRole = 'Admin' | 'Editor' | 'Viewer';

export type AccountStatus = 'Active' | 'Locked';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email: string;
  avatar: string;
  title: string;
  department: string;
  role: UserRole;
  assignedProjects: string;
  status: AccountStatus;
  lastLogin: string;
  verified?: boolean;
}

export interface ProjectInfo {
  id: string;
  name: string;
  code: string;
  phase: string;
  gfa: number;
  cfa: number;
  grade: string;
  stories: string;
  basementDepth: string;
  foundationMethod: string;
  status: 'active' | 'review' | 'completed';
}

export type UnitRateCategory =
  | 'betong'
  | 'thep'
  | 'vankhuon'
  | 'xayto'
  | 'hoanthien'
  | 'mep';

export type UnitRateRegion = 'hcm' | 'bd' | 'dn' | 'hn' | 'vt';
export type UnitRateSourceType = 'dxg' | 'bxd' | 'historical';

export interface UnitRateItem {
  id: string;
  stt: string;
  code: string;
  name: string;
  specs: string;
  unit: string;
  materialPrice: number;
  laborPrice: number;
  machineryPrice: number;
  totalPrice: number;
  source: string;
  category: UnitRateCategory;
  region: UnitRateRegion;
  type: UnitRateSourceType;
}

export interface MaterialTrend {
  id: string;
  category: string;
  name: string;
  specs: string;
  price: number;
  unit: string;
  changePercent: number;
  changeAmount: number;
  trend: 'up' | 'down';
  signal: string;
  isWarning?: boolean;
  history: number[];
}

export interface BoqSubItem {
  id: string;
  code: string;
  name: string;
  specs: string;
  unit: string;
  quantity: number;
  directRate: number;
  directAmount: number;
  indirectAmount: number;
  totalAmount: number;
}

export interface BoqChapter {
  id: string;
  code: string;
  title: string;
  directAmount: number;
  indirectAmount: number;
  totalAmount: number;
  items: BoqSubItem[];
  collapsed?: boolean;
}

export interface NormDiscrepancyItem {
  id: string;
  code: string;
  name: string;
  specs: string;
  designQuantity: string;
  internalRateDxg: number;
  stateRateBxd: number;
  quantityDiffPercent: number;
  unitRateDiffPercent: number;
  riskStatus: 'green' | 'amber' | 'red';
  riskLabel: string;
  recommendation: string;
}

export interface FluctuatingPackage {
  id: string;
  code: string;
  name: string;
  projectName: string;
  projectType: 'resort' | 'office' | 'residential';
  estimateValue: number;
  diffPercent: number;
  diffAmount: number;
  approvalStatus:
    | 'Vượt ngân sách'
    | 'Chờ phúc tra'
    | 'Đã duyệt đàm phán'
    | 'Đã chốt giá';
  statusType: 'error' | 'warning' | 'success' | 'neutral';
}

export type SyncSourceType =
  | 'power-automate'
  | 'vercel-blob'
  | 'excel'
  | 'manual-pull'
  | 'manual-push';

export interface SyncLogItem {
  id: string;
  timestamp: string;
  source: string;
  sourceType: SyncSourceType;
  dataType: string;
  recordsCount: number;
  fileSize: string;
  operator: string;
  status: 'Thành công' | 'Cảnh báo' | 'Lỗi';
  statusType: 'success' | 'warning' | 'error';
  actionNote: string;
}

export interface RegionalIndex {
  region: string;
  name: string;
  locations: string;
  factor: number;
  isDefault?: boolean;
  badge?: string;
}

export interface ProjectScaleCost {
  tier: string;
  name: string;
  tag: string;
  overheadPercent: number;
  contingencyPercent: number;
}

export interface InvestmentRateChartPoint {
  type: string;
  approved: number;
  market: number;
}

export interface CapexBreakdownPoint {
  name: string;
  share: number;
  valueBillion: number;
  color: string;
}
