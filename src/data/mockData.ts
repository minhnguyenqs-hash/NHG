import {
  ProjectInfo,
  UserAccount,
  UnitRateItem,
  MaterialTrend,
  BoqChapter,
  NormDiscrepancyItem,
  FluctuatingPackage,
  SyncLogItem,
  RegionalIndex,
  ProjectScaleCost,
  InvestmentRateChartPoint,
  CapexBreakdownPoint
} from '../types';

export const CURRENT_PROJECT: ProjectInfo = {
  id: 'diamond-bay-phase2',
  name: 'The Diamond Bay Suites - Giai đoạn 2',
  code: 'TDB-EST-2026-C2',
  phase: 'Khái toán Cơ sở (Schematic Design ±5%)',
  gfa: 68500,
  cfa: 54200,
  grade: 'Cấp 1 - Nhà cao tầng',
  stories: '32 Nổi / 03 Hầm',
  basementDepth: '-11.85m',
  foundationMethod:
    'Cọc khoan nhồi D1200 + Tường vây Barrette (D800 - Kingpost 4 tầng giằng)',
  status: 'active'
};

export const DEFAULT_USER_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr-admin-1',
    username: 'admin.qs',
    password: 'BMQ@Admin2026!',
    fullName: 'Phạm Văn An',
    email: 'an.pham@bluemarq.vn',
    avatar: 'PA',
    title: 'Trưởng phòng QS (Chief QS)',
    department: 'Khối Thẩm định Dự án & Đấu thầu',
    role: 'Admin',
    assignedProjects: 'Toàn quyền (12 Dự án • 18.420 ĐM)',
    status: 'Active',
    lastLogin: 'Hôm nay, 09:30',
    verified: true
  },
  {
    id: 'usr-editor-1',
    username: 'mai.qs.editor',
    password: 'BMQ@Editor#402',
    fullName: 'Nguyễn Thị Mai',
    email: 'mai.nguyen@bluemarq.vn',
    avatar: 'NM',
    title: 'Kỹ sư Dự toán Trưởng',
    department: 'Phòng Quản lý Chi phí Cao tầng',
    role: 'Editor',
    assignedProjects: 'Diamond Bay, Aurora Park',
    status: 'Active',
    lastLogin: 'Hôm nay, 08:45',
    verified: true
  },
  {
    id: 'usr-editor-2',
    username: 'hung.boq',
    password: 'BMQ@Hung2026',
    fullName: 'Trần Văn Hùng',
    email: 'hung.tran@bluemarq.vn',
    avatar: 'TH',
    title: 'Kỹ sư Bóc tách Khối lượng',
    department: 'Tổ Khối lượng BIM & BOQ',
    role: 'Editor',
    assignedProjects: 'Diamond Bay Towers',
    status: 'Active',
    lastLogin: 'Hôm qua, 17:15'
  },
  {
    id: 'usr-viewer-1',
    username: 'bod.viewer',
    password: 'BMQ@ExecView88',
    fullName: 'Đặng Quốc Toàn',
    email: 'toan.dang@bluemarq.vn',
    avatar: 'ĐT',
    title: 'Phó Tổng Giám đốc Đầu tư',
    department: 'Ban Giám đốc & Hội đồng Thẩm định',
    role: 'Viewer',
    assignedProjects: 'Xem Báo cáo Toàn hệ thống',
    status: 'Active',
    lastLogin: 'Hôm nay, 07:50',
    verified: true
  },
  {
    id: 'usr-editor-3',
    username: 'hong.pricing',
    password: 'BMQ@HongLock99',
    fullName: 'Lê Thị Hồng',
    email: 'hong.le@bluemarq.vn',
    avatar: 'LH',
    title: 'Chuyên viên Mua sắm & Báo giá',
    department: 'Phòng Cung ứng & Đấu thầu Vật tư',
    role: 'Editor',
    assignedProjects: 'Ngân hàng Giá & Đấu thầu',
    status: 'Locked',
    lastLogin: '10/12/2026, 16:05'
  }
];

export const UNIT_RATES: UnitRateItem[] = [
  {
    id: 'rate-1',
    stt: '01',
    code: 'AF.11111',
    name: 'Bê tông thương phẩm móng M300 R28 đá 1x2',
    specs: 'Độ sụt 12±2cm, thi công bằng máy bơm cần 42m, phụ gia khoáng R28 bền sunfat',
    unit: 'm³',
    materialPrice: 1380000,
    laborPrice: 185000,
    machineryPrice: 85000,
    totalPrice: 1650000,
    source: 'ĐM DXG 2026',
    category: 'betong',
    region: 'hcm',
    type: 'dxg'
  },
  {
    id: 'rate-2',
    stt: '02',
    code: 'AF.61211',
    name: 'Gia công lắp dựng cốt thép dầm móng d≤18mm',
    specs: 'Thép thanh vằn CB400-V Pomina/Hòa Phát, cắt uốn tại công trường, đã tính hao hụt 3%',
    unit: 'tấn',
    materialPrice: 16850000,
    laborPrice: 3200000,
    machineryPrice: 450000,
    totalPrice: 20500000,
    source: 'Hợp đồng gói 04',
    category: 'thep',
    region: 'hcm',
    type: 'historical'
  },
  {
    id: 'rate-3',
    stt: '03',
    code: 'AF.81111',
    name: 'Ván khuôn phủ phim dầm sàn luân chuyển 4 lần',
    specs: 'Gỗ dán phủ phim 18mm, hệ xà gồ hộp mạ kẽm 50x100mm, giàn giáo nêm D48 chống đỡ',
    unit: 'm²',
    materialPrice: 145000,
    laborPrice: 110000,
    machineryPrice: 15000,
    totalPrice: 270000,
    source: 'ĐM Nội bộ DXG',
    category: 'vankhuon',
    region: 'hcm',
    type: 'dxg'
  },
  {
    id: 'rate-4',
    stt: '04',
    code: 'AK.51121',
    name: 'Xây tường gạch ống 8x8x18 vữa XM M75 dày 100mm',
    specs: 'Gạch tuynel loại 1, mạch vữa no 10-12mm, neo tường thép râu D6 mạ kẽm khoảng cách 500mm',
    unit: 'm²',
    materialPrice: 195000,
    laborPrice: 135000,
    machineryPrice: 10000,
    totalPrice: 340000,
    source: 'BXD 12/2021',
    category: 'xayto',
    region: 'hcm',
    type: 'bxd'
  },
  {
    id: 'rate-5',
    stt: '05',
    code: 'AK.82110',
    name: 'Trát tường trong nhà dày 15mm vữa XM M75',
    specs: 'Bề mặt trát phẳng mác cao, gắn lưới mắt cáo chống nứt tại vị trí giao cắt dầm cột',
    unit: 'm²',
    materialPrice: 42000,
    laborPrice: 78000,
    machineryPrice: 5000,
    totalPrice: 125000,
    source: 'ĐM DXG chuẩn',
    category: 'xayto',
    region: 'hcm',
    type: 'dxg'
  },
  {
    id: 'rate-6',
    stt: '06',
    code: 'BA.12000',
    name: 'Sơn nước nội thất 1 lót 2 phủ Dulux Professional',
    specs: 'Bả bột matit 2 lớp Maxilite, sơn lót kháng kiềm, hoàn thiện sơn mịn sắc trắng kem',
    unit: 'm²',
    materialPrice: 68000,
    laborPrice: 38000,
    machineryPrice: 2000,
    totalPrice: 108000,
    source: 'Khảo sát Q4',
    category: 'hoanthien',
    region: 'hcm',
    type: 'historical'
  },
  {
    id: 'rate-7',
    stt: '07',
    code: 'MEP.3101',
    name: 'Cung cấp lắp đặt ống cấp nước PPR D32 PN16 Tiền Phong',
    specs: 'Bao gồm phụ kiện hàn nhiệt đồng bộ, ty treo mạ kẽm ren suốt D10, thử áp 1.5 lần',
    unit: 'm',
    materialPrice: 82000,
    laborPrice: 45000,
    machineryPrice: 8000,
    totalPrice: 135000,
    source: 'Đơn giá trúng thầu',
    category: 'mep',
    region: 'hcm',
    type: 'historical'
  },
  {
    id: 'rate-8',
    stt: '08',
    code: 'AF.11210',
    name: 'Bê tông cột vách tầng điển hình M350 R28',
    specs: 'Độ sụt 14±2cm, trạm bơm nội bộ DXG Cons, phụ gia đông kết nhanh',
    unit: 'm³',
    materialPrice: 1450000,
    laborPrice: 180000,
    machineryPrice: 90000,
    totalPrice: 1720000,
    source: 'ĐM DXG 2026',
    category: 'betong',
    region: 'hcm',
    type: 'dxg'
  },
  {
    id: 'rate-9',
    stt: '09',
    code: 'AF.11320',
    name: 'Bê tông dầm sàn M300 đá 1x2 (Định mức Nhà nước)',
    specs: 'Áp dụng Thông tư 12/2021/TT-BXD, chưa bao gồm phụ gia đặc biệt',
    unit: 'm³',
    materialPrice: 1520000,
    laborPrice: 240000,
    machineryPrice: 150000,
    totalPrice: 1910000,
    source: 'BXD 12/2021',
    category: 'betong',
    region: 'hcm',
    type: 'bxd'
  }
];

export const MATERIAL_TRENDS: MaterialTrend[] = [
  {
    id: 'trend-1',
    category: 'Vật liệu kết cấu chính',
    name: 'Thép thanh Pomina CB400',
    specs: 'Chỉ số giao dịch bình quân khu vực Phía Nam',
    price: 14850000,
    unit: 'VNĐ / tấn (Giá xuất xưởng)',
    changePercent: -1.5,
    changeAmount: -220000,
    trend: 'down',
    signal: 'Tín hiệu: Hạ nhiệt',
    isWarning: false,
    history: [15200000, 15100000, 15000000, 14950000, 14900000, 14850000]
  },
  {
    id: 'trend-2',
    category: 'Vật liệu liên kết',
    name: 'Xi măng Hà Tiên PCB40',
    specs: 'Quy cách bao 50kg, giao tại chân công trình',
    price: 88500,
    unit: 'VNĐ / bao (Chưa bao gồm bốc dỡ)',
    changePercent: 3.2,
    changeAmount: 2800,
    trend: 'up',
    signal: 'Tín hiệu: Tăng chi phí vữa',
    isWarning: true,
    history: [84000, 85000, 85500, 86000, 87200, 88500]
  },
  {
    id: 'trend-3',
    category: 'Cốt liệu san lấp & Xây trát',
    name: 'Cát vàng hạt trung xây tô',
    specs: 'Mỏ cát Tân Uyên, module hạt ML ≥ 1.8',
    price: 385000,
    unit: 'VNĐ / m³ (Giao tới công trường)',
    changePercent: 6.8,
    changeAmount: 25000,
    trend: 'up',
    signal: 'Cảnh báo: Thiếu nguồn cung',
    isWarning: true,
    history: [340000, 350000, 360000, 370000, 380000, 385000]
  }
];

export const INITIAL_BOQ_CHAPTERS: BoqChapter[] = [
  {
    id: 'ch-01',
    code: 'CH-01',
    title: 'I. PHẦN NGẦM & MÓNG (Substructure & Basement Works)',
    directAmount: 40916808149,
    indirectAmount: 7283191851,
    totalAmount: 48200000000,
    items: [
      {
        id: 'item-1-1',
        code: '1.1',
        name: 'Thi công cọc khoan nhồi D1200 cắm vào tầng cuội sỏi',
        specs: 'Bao gồm công tác khoan mồi, ống vách thép, vữa bentonite polymer',
        unit: 'md',
        quantity: 4820,
        directRate: 4250000,
        directAmount: 20485000000,
        indirectAmount: 3646330000,
        totalAmount: 24131330000
      },
      {
        id: 'item-1-2',
        code: '1.2',
        name: 'Tường vây bê tông cốt thép Barrette dày 800mm',
        specs: 'Bê tông C35/45, chống thấm B10, bao gồm ống siêu âm',
        unit: 'm²',
        quantity: 5420,
        directRate: 3770000,
        directAmount: 20431808149,
        indirectAmount: 3636861851,
        totalAmount: 24068670000
      }
    ]
  },
  {
    id: 'ch-02',
    code: 'CH-02',
    title: 'II. PHẦN THÂN KẾT CẤU (Superstructure & Reinforced Concrete)',
    directAmount: 121052631579,
    indirectAmount: 21547368421,
    totalAmount: 142600000000,
    items: [
      {
        id: 'item-2-1',
        code: '2.1',
        name: 'Bê tông thương phẩm cột, vách lõi, dầm sàn (C40/50 & C30/37)',
        specs: 'Đổ bằng bơm áp lực cao cần phân phối 36m, phụ gia đông kết nhanh',
        unit: 'm³',
        quantity: 36500,
        directRate: 1820000,
        directAmount: 66430000000,
        indirectAmount: 11824540000,
        totalAmount: 78254540000
      },
      {
        id: 'item-2-2',
        code: '2.2',
        name: 'Cốt thép xây dựng CB400V / CB500V các loại mác gia công lắp dựng',
        specs: 'Quy chuẩn nối ghép Coupler cơ học mác D>=22mm',
        unit: 'tấn',
        quantity: 3120,
        directRate: 17507253,
        directAmount: 54622631579,
        indirectAmount: 9722828421,
        totalAmount: 64345460000
      }
    ]
  },
  {
    id: 'ch-03',
    code: 'CH-03',
    title: 'III. PHẦN HOÀN THIỆN KIẾN TRÚC (Architectural & Facade Finishing)',
    directAmount: 82173174873,
    indirectAmount: 14626825127,
    totalAmount: 96800000000,
    items: [
      {
        id: 'item-3-1',
        code: '3.1',
        name: 'Hệ vách kính mặt dựng Unitized Low-E cản nhiệt 2 lớp',
        specs: 'Khung nhôm định hình anodized sơn tĩnh điện AkzoNobel',
        unit: 'm²',
        quantity: 18500,
        directRate: 2850000,
        directAmount: 52725000000,
        indirectAmount: 9385050000,
        totalAmount: 62110050000
      },
      {
        id: 'item-3-2',
        code: '3.2',
        name: 'Xây trát tường ngăn, ốp lát gạch đá Granite khu vực sảnh chính & căn hộ',
        specs: 'Gạch nhẹ AAC, keo dán chuyên dụng Mapei tiêu chuẩn Class C2',
        unit: 'm²',
        quantity: 42000,
        directRate: 701147,
        directAmount: 29448174873,
        indirectAmount: 5241775127,
        totalAmount: 34689950000
      }
    ]
  },
  {
    id: 'ch-04',
    code: 'CH-04',
    title: 'IV. HỆ THỐNG CƠ ĐIỆN MEP (Mechanical, Electrical & Plumbing)',
    directAmount: 64006791171,
    indirectAmount: 11393208829,
    totalAmount: 75400000000,
    items: [
      {
        id: 'item-4-1',
        code: '4.1',
        name: 'Hệ thống Trạm biến áp 3x2500kVA, máy phát dự phòng & Tủ phân phối MSB',
        specs: 'Schneider Electric / ABB, hệ thống Busway đồng mạ thiếc',
        unit: 'Hệ',
        quantity: 1,
        directRate: 38000000000,
        directAmount: 38000000000,
        indirectAmount: 6764000000,
        totalAmount: 44764000000
      },
      {
        id: 'item-4-2',
        code: '4.2',
        name: 'Hệ thống Điều hòa thông gió HVAC VRV Daikin & PCCC Sprinkler tự động',
        specs: 'Hệ thống tạo áp cầu thang thoát hiểm, màng ngăn cháy ngăn khói',
        unit: 'Hệ',
        quantity: 1,
        directRate: 26006791171,
        directAmount: 26006791171,
        indirectAmount: 4629208829,
        totalAmount: 30636000000
      }
    ]
  }
];

export const NORM_DISCREPANCY_DATA: NormDiscrepancyItem[] = [
  {
    id: 'norm-1',
    code: 'AF.11210',
    name: 'Bê tông cột vách tầng điển hình',
    specs: 'Mác 350, R28, độ sụt 14±2cm, trạm bơm nội bộ',
    designQuantity: '4.850 m³',
    internalRateDxg: 1720000,
    stateRateBxd: 1910000,
    quantityDiffPercent: 0.4,
    unitRateDiffPercent: -9.9,
    riskStatus: 'green',
    riskLabel: 'Tiết kiệm tốt',
    recommendation: 'Khóa đơn giá cung ứng trạm bê tông DXG Cons; duy trì cấp phối phụ gia R3.'
  },
  {
    id: 'norm-2',
    code: 'AF.22340',
    name: 'Cốt thép móng dầm đài móng',
    specs: 'Thép CB400-V đường kính D18-D32',
    designQuantity: '1.120 tấn',
    internalRateDxg: 20800000,
    stateRateBxd: 19400000,
    quantityDiffPercent: 2.1,
    unitRateDiffPercent: 7.2,
    riskStatus: 'amber',
    riskLabel: 'Kiểm tra hao hụt',
    recommendation: 'Rà soát tỷ lệ hao hụt từ 3.2% xuống 2.5%; áp dụng nối ren Coupler cho thanh >D25.'
  },
  {
    id: 'norm-3',
    code: 'AF.31405',
    name: 'Ván khuôn nhôm hợp kim hệ Alform',
    specs: 'Hệ ván khuôn tấm lớn luân chuyển 28 lần',
    designQuantity: '32.400 m²',
    internalRateDxg: 310000,
    stateRateBxd: 420000,
    quantityDiffPercent: -1.2,
    unitRateDiffPercent: -26.2,
    riskStatus: 'green',
    riskLabel: 'Ưu thế công nghệ DXG',
    recommendation: 'Chuẩn hóa hệ module toàn khối tháp, tận dụng kho thiết bị luân chuyển nội bộ.'
  },
  {
    id: 'norm-4',
    code: 'AC.11120',
    name: 'Ép cọc bê tông cốt thép D400',
    specs: 'Chiều sâu ép >32m, tải trọng ép 180T',
    designQuantity: '18.600 m',
    internalRateDxg: 285000,
    stateRateBxd: 255000,
    quantityDiffPercent: 4.8,
    unitRateDiffPercent: 11.8,
    riskStatus: 'red',
    riskLabel: 'Rủi ro địa chất & máy ép',
    recommendation: 'Khảo sát địa tầng lớp cát mịn; kiểm tra công suất robot ép tránh đội ca máy.'
  },
  {
    id: 'norm-5',
    code: 'AK.45110',
    name: 'Cửa đi nhôm kính Xingfa nhập khẩu',
    specs: 'Kính dán an toàn Low-E 10.38mm, phụ kiện Kinlong',
    designQuantity: '4.200 m²',
    internalRateDxg: 2450000,
    stateRateBxd: 2200000,
    quantityDiffPercent: 0.0,
    unitRateDiffPercent: 11.4,
    riskStatus: 'red',
    riskLabel: 'Cần đàm phán lại NCC',
    recommendation: 'Mời thầu 3 nhà cung ứng cấp 1; đề xuất kính Viglacera tráng phủ thay nhập khẩu.'
  },
  {
    id: 'norm-6',
    code: 'AK.61200',
    name: 'Sơn bả dặm vá hoàn thiện',
    specs: '1 lót 2 phủ ngoại thất Dulux Weathershield',
    designQuantity: '48.000 m²',
    internalRateDxg: 115000,
    stateRateBxd: 112000,
    quantityDiffPercent: 0.2,
    unitRateDiffPercent: 2.7,
    riskStatus: 'green',
    riskLabel: 'Chấp nhận được',
    recommendation: 'Áp dụng đơn giá khung gói thầu thợ hoàn thiện khu vực phía Nam.'
  }
];

export const FLUCTUATING_PACKAGES: FluctuatingPackage[] = [
  {
    id: 'pkg-1',
    code: 'PKG-STR-01',
    name: 'Phần Thô & Cọc Khoan Nhồi Tòa Tháp B',
    projectName: 'The Diamond Bay Suites - GĐ 2',
    projectType: 'residential',
    estimateValue: 184500000000,
    diffPercent: 4.8,
    diffAmount: 8850000000,
    approvalStatus: 'Vượt ngân sách',
    statusType: 'error'
  },
  {
    id: 'pkg-2',
    code: 'PKG-MEP-04',
    name: 'Hệ Thống HVAC & Phòng Cháy Chữa Cháy',
    projectName: 'Marina Central Complex',
    projectType: 'office',
    estimateValue: 92200000000,
    diffPercent: 3.2,
    diffAmount: 2950000000,
    approvalStatus: 'Chờ phúc tra',
    statusType: 'warning'
  },
  {
    id: 'pkg-3',
    code: 'PKG-FAC-02',
    name: 'Vách Kính Mặt Dựng Unitized Facade',
    projectName: 'Skyline Landmark Financial',
    projectType: 'office',
    estimateValue: 115000000000,
    diffPercent: -2.1,
    diffAmount: -2410000000,
    approvalStatus: 'Đã duyệt đàm phán',
    statusType: 'success'
  },
  {
    id: 'pkg-4',
    code: 'PKG-INT-09',
    name: 'Fit-out Nội thất Khu Tiện ích & Sảnh Lobby',
    projectName: 'The Diamond Bay Resort & Villas',
    projectType: 'resort',
    estimateValue: 48600000000,
    diffPercent: 2.6,
    diffAmount: 1260000000,
    approvalStatus: 'Chờ phúc tra',
    statusType: 'warning'
  },
  {
    id: 'pkg-5',
    code: 'PKG-INF-03',
    name: 'Hạ Tầng Kỹ Thuật Ngoài Nhà & Cảnh Quan',
    projectName: 'Eco Green Riverside Park',
    projectType: 'residential',
    estimateValue: 67800000000,
    diffPercent: 0.0,
    diffAmount: 0,
    approvalStatus: 'Đã chốt giá',
    statusType: 'neutral'
  }
];

export const INITIAL_SYNC_LOGS: SyncLogItem[] = [
  {
    id: 'log-1',
    timestamp: '18/12/2026 09:15:10',
    source: 'Power Automate Webhook',
    sourceType: 'power-automate',
    dataType: 'NganHangGia_Q4_2026_Master.xlsx (Binary)',
    recordsCount: 18420,
    fileSize: '3.2 MB',
    operator: 'Power Automate Flow #01',
    status: 'Thành công',
    statusType: 'success',
    actionNote: 'Đã lưu Vercel Blob Private & cập nhật 18.420 định mức'
  },
  {
    id: 'log-2',
    timestamp: '18/12/2026 08:30:45',
    source: 'Vercel Blob (Private)',
    sourceType: 'vercel-blob',
    dataType: 'BaoGia_Thep_Pomina_HoaPhat.json',
    recordsCount: 145,
    fileSize: '184 KB',
    operator: 'Hệ thống Auto-Pull',
    status: 'Thành công',
    statusType: 'success',
    actionNote: 'Đồng bộ đơn giá vật tư chính Q4'
  },
  {
    id: 'log-3',
    timestamp: '17/12/2026 16:45:12',
    source: 'Excel Dropzone Upload',
    sourceType: 'excel',
    dataType: 'BoQ_Revit_DiamondBay_ThapB.xlsx',
    recordsCount: 182,
    fileSize: '740 KB',
    operator: 'Nguyễn Thị Mai (Editor)',
    status: 'Thành công',
    statusType: 'success',
    actionNote: 'Ánh xạ khối lượng bê tông & cốt thép khớp 99.4%'
  },
  {
    id: 'log-4',
    timestamp: '17/12/2026 14:10:15',
    source: 'Power Automate Webhook',
    sourceType: 'power-automate',
    dataType: 'BangGia_Coc_Barrette_NCC.xlsx',
    recordsCount: 32,
    fileSize: '215 KB',
    operator: 'Power Automate Flow #03',
    status: 'Cảnh báo',
    statusType: 'warning',
    actionNote: 'Trùng 2 mã AF.11111 (đã ghi đè phiên bản mới)'
  },
  {
    id: 'log-5',
    timestamp: '16/12/2026 11:05:30',
    source: 'Manual Cloud Push',
    sourceType: 'manual-push',
    dataType: 'Full_UnitRates_BOQ_Snapshot.json',
    recordsCount: 18428,
    fileSize: '2.8 MB',
    operator: 'Phạm Văn An (Admin)',
    status: 'Thành công',
    statusType: 'success',
    actionNote: 'Đã đẩy bản sao lưu Ngân hàng Giá lên Private Blob'
  }
];

export const INVESTMENT_RATE_CHART_DATA: InvestmentRateChartPoint[] = [
  { type: 'Cao tầng hỗn hợp', approved: 14.8, market: 15.2 },
  { type: 'Thấp tầng liền kề', approved: 11.2, market: 10.9 },
  { type: 'Biệt thự Villa', approved: 19.4, market: 20.1 },
  { type: 'Khách sạn 5*', approved: 22.5, market: 23.8 }
];

export const CAPEX_BREAKDOWN_DATA: CapexBreakdownPoint[] = [
  { name: 'Vật liệu', share: 52, valueBillion: 650.0, color: '#1E1B4B' },
  { name: 'Nhân công', share: 24, valueBillion: 300.0, color: '#059669' },
  { name: 'Máy thi công', share: 12, valueBillion: 150.0, color: '#4F46E5' },
  { name: 'P&M (Quản lý)', share: 7, valueBillion: 87.5, color: '#D97706' },
  { name: 'Lợi nhuận ĐM', share: 5, valueBillion: 62.5, color: '#64748B' }
];

export const REGIONAL_INDICES: RegionalIndex[] = [
  {
    region: 'Vùng I',
    name: 'Vùng I (Mặc định)',
    locations: 'TP.HCM, Hà Nội, Hải Phòng',
    factor: 1.0,
    isDefault: true,
    badge: 'Mặc định'
  },
  {
    region: 'Vùng II',
    name: 'Vùng II',
    locations: 'Bình Dương, Đồng Nai, Đà Nẵng',
    factor: 0.965
  },
  {
    region: 'Vùng III',
    name: 'Vùng III (+8.5% Phụ phí)',
    locations: 'Khu vực Đảo & Biển (Phú Quốc, Nha Trang)',
    factor: 1.085,
    badge: '+8.5% Phụ phí'
  }
];

export const PROJECT_SCALE_FACTORS: ProjectScaleCost[] = [
  {
    tier: 'tier-1',
    name: 'Cấp Đặc biệt & Cấp 1 (>25 Tầng)',
    tag: 'Quy mô lớn',
    overheadPercent: 7.5,
    contingencyPercent: 5.0
  },
  {
    tier: 'tier-2',
    name: 'Cấp 2 (10 - 24 Tầng)',
    tag: 'Trung tầng',
    overheadPercent: 6.5,
    contingencyPercent: 4.0
  },
  {
    tier: 'tier-3',
    name: 'Khu nhà ở Thấp tầng & Biệt thự',
    tag: 'Thấp tầng',
    overheadPercent: 5.5,
    contingencyPercent: 3.5
  }
];
