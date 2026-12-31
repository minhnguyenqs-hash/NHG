---
description: Persistent project context, architecture, design standards, and environment memory for BLUEMARQ GROUP - NGÂN HÀNG GIÁ XÂY DỰNG (NHG).
---

# Project Context & Agent Instructions: BLUEMARQ GROUP - NGÂN HÀNG GIÁ XÂY DỰNG (`NHG`)

> **Domain Guardrail:** This workspace (`NHG`) is strictly **BLUEMARQ GROUP - NGÂN HÀNG GIÁ XÂY DỰNG (QS & Cost Intelligence)** — NOT the Contract Management ("Quản lý Hợp đồng") project. Do not rename tabs or domain models to Contract Management unless the user explicitly asks to convert the project.

## 1. Environment & Local Run (No Company IT Admin Required)
- **OS:** Windows (corporate laptop — never run UAC Admin installers).
- **Portable Node.js & Vercel CLI:** `C:\Users\minhnt\AppData\Local\bluemarq-node\node-v22.24.0-win-x64` (Node v22.24.0 LTS + npm 10.9.9 + Vercel CLI 69.10.0 `vercel.cmd`, added to User `PATH`).
- **Git Executable (via GitHub Desktop):** `C:\Users\minhnt\AppData\Local\GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe`.
- **GitHub Repository:** `https://github.com/minhnguyenqs-hash/NHG.git` (branch `main`, initial commit `504f142`).
- **PowerShell Tip:** Always call `npm.cmd` (not `npm`) in PowerShell because `npm.ps1` is blocked by Windows ExecutionPolicy.
- **Quick Start:** Double-click `start-local.cmd` or run:
  ```powershell
  $env:PATH = "$env:LOCALAPPDATA\bluemarq-node\node-v22.24.0-win-x64;$env:PATH"
  npm.cmd run dev   # http://localhost:3000
  npm.cmd run lint  # tsc --noEmit
  npm.cmd run build # vite build
  ```
- **Dependency Note:** Keep `esbuild` at `^0.28.0` to match `vite@8.x` peer requirements.

## 2. Strict Enterprise Light Theme & Layout Rules
- **Workspace Canvas:** Light slate `#F8FAFC` (`bg-[#F8FAFC]`). Never use dark navy/black canvas or dark cards inside the main content area.
- **Cards & Containers:** Pure white `#FFFFFF` (`bg-white border border-slate-200/80 rounded-xl shadow-sm`).
- **Typography & Status Colors:**
  - Headings & body: `#0F172A` (`text-[#0F172A]`)
  - KPI values: Bold Deep Navy `#1E1B4B` (`text-[#1E1B4B]`)
  - Status indicators: Green `#059669`, Amber `#D97706`, Rose `#E11D48`
- **Sidebar (`src/components/layout/Sidebar.tsx`):**
  - Fixed always-expanded width `w-64` (`256px`), Deep Navy `#0F172A` — never collapse into an icon-only bar.
  - Brand header: `BLUEMARQ GROUP - NGÂN HÀNG GIÁ` (`QS & Cost Intelligence v4.2`).
  - Footer: `Dữ liệu Hệ thống: 18.420 Định mức • 12 Dự án`.
  - 6 Vietnamese tabs with Lucide icons:
    1. `Trang chủ` (`trang-chu`) — active purple/indigo pill (`from-indigo-600 to-purple-600`)
    2. `Ngân hàng Giá` (`ngan-hang-gia`)
    3. `Phần mềm Dự toán` (`phan-mem-du-toan`)
    4. `Phân tích & Rủi ro` (`phan-tich-va-rui-ro`) — red circular badge with live risk alert count
    5. `Trung tâm Dữ liệu` (`trung-tam-du-lieu`)
    6. `Quản lý & Cài đặt` (`quan-ly-va-cai-dat`) — **Admin only** (hidden for Editor & Viewer)
- **Navigation Cleanliness:** Do not add redundant "Back to Dashboard" buttons on level-1 views.

## 3. Architecture & Implemented Modules (Updated 22/12/2026)

### Core Files
- `src/App.tsx` — Root state persisted to `localStorage` (`accounts`, `currentUserId`, `unitRates`, `boqChapters`, `discrepancies`, `syncLogs`).
- `src/types/index.ts` — All strict TypeScript interfaces matching component props 100%.
- `src/data/mockData.ts` — Seed data for NHG (unit rates, material trends, 4-chapter BOQ, norm discrepancies, fluctuating packages, sync logs, RBAC accounts, regional/scale factors).
- `src/lib/storage.ts` — `STORAGE_KEYS`, `loadFromStorage`, `saveToStorage`, `clearAllAppStorage` (keys prefixed with `bluemarq_nhg_*`).
- `src/lib/utils.ts` — `cn(...)` (`clsx` + `tailwind-merge`), VND & date formatters.
- `src/lib/excel.ts` — Full **SheetJS (`xlsx`)** import/export engine.
- `api/sync-blob.ts` — Vercel Node Serverless API using `@vercel/blob` (`mode: 'private'` / `access: 'private'`, `bodyParser: false`) for Power Automate binary `.xlsx` or JSON ingestion (`POST`) and private blob listing (`GET`).
- `vercel.json`, `.vercelignore` & `.env.example` — Production Vercel deployment routing (`installCommand: "npm install"`, `maxDuration: 30`, `memory: 512`), security headers, clean ignore list (stale `bun.lock` removed), and `BLOB_READ_WRITE_TOKEN` / `WEBHOOK_SECRET` templates.

### Feature Matrix
1. **Trang chủ (`src/components/views/DashboardView.tsx`):**
   - 4 KPI cards (`MetricCard`), Recharts `BarChart` (Suất đầu tư dự toán vs thị trường) & `PieChart` (Cơ cấu Capex), Top 5 gói thầu biến động, real Excel export (`BLUEMARQ_BaoCao_SuatDauTu_*.xlsx`) & print/PDF.
2. **Ngân hàng Giá (`src/components/views/DatabaseView.tsx`):**
   - Master unit rate directory (`ĐM Nội bộ DXG`, `ĐM Nhà nước BXD 12/2021`, `Giá Lịch sử Trúng thầu`), search & cascading filters, Add/Edit/Delete unit rate, 1-click **Áp dụng vào Dự toán BOQ**, 3 clickable material trend cards.
   - Interactive **Recharts 6-Month Material Price History Chart** (`AreaChart` per material with Min/Max/Avg/6M% KPIs + multi-material Base=100 `LineChart` comparison mode for Thép, Xi măng, Cát vàng).
   - Real SheetJS **Tải file mẫu**, **Nhập Excel (.XLSX)** (upserts by code + writes sync log), and **Xuất Excel (.XLSX)**.
3. **Phần mềm Dự toán (`src/components/views/EstimatorView.tsx`):**
   - 4-stage stepper, Section A (GFA/CFA/Grade/Stories), Section B (P&M, Margin, Contingency, live `K_total`), collapsible 4-chapter BOQ Matrix, sticky light footer bar.
   - **Inline Editing** of BOQ item quantities & direct unit rates (live-recalculates chapter totals, indirects via `K_total`, Grand Total & Cost/GFA; read-only for `Viewer`), plus **+ Thêm dòng** custom BOQ work item modal per chapter.
   - Real SheetJS **Xuất BOQ (.XLSX)** (2 sheets: `TongHop_DuToan` + `Bang_BOQ_ChiTiet`) and **Nhập BOQ (.XLSX)** (appends imported chapter & recalculates totals).
4. **Phân tích & Rủi ro (`src/components/views/RiskView.tsx`):**
   - 3 Traffic-light Risk KPI cards, DXG vs BXD norm discrepancy table with Red/Amber/Green filters & resolve action, financial stress-test matrix, pure white Executive Sign-off card, real Excel export (`BLUEMARQ_ThamTra_RuiRo_DinhMuc_*.xlsx`).
5. **Trung tâm Dữ liệu (`src/components/views/DataCenterView.tsx`):**
   - Read-only Webhook URL (`${origin}/api/sync-blob`) + 1-click Copy, Manual Pull & Push buttons, Template download, Excel Drag-and-Drop Dropzone (parses real `.xlsx`/`.xls`/`.csv` via SheetJS -> upserts into Ngân hàng Giá -> pushes binary to `/api/sync-blob` -> appends real-time sync log).
   - Built-in collapsible **Power Automate HTTP Flow & Vercel Deployment Guide** with 1-click Copy for Headers JSON and cURL test command.
6. **Quản lý & Cài đặt (`src/components/views/SettingsView.tsx` — Admin Only):**
   - Zero-Backend 3-Role RBAC (`Admin`, `Editor`, `Viewer`) stored in `localStorage` with `Active`/`Locked` status:
     - Default Admin: `admin.qs` / `BMQ@Admin2026!`
     - Default Editor: `mai.qs.editor` / `BMQ@Editor#402`
     - Default Viewer: `bod.viewer` / `BMQ@ExecView88` (hides Settings tab and ALL Add/Edit/Delete/Push/Upload controls)
     - Locked sample: `hong.pricing` / `BMQ@HongLock99`
   - 1-click Lock/Unlock button, password reveal toggle (`Eye`/`EyeOff`), Add/Delete user, **Khôi phục Hệ thống** (System Restore), plus Regional Indices / Scale Factors / Escalation settings.

## 4. Current Status & Checkpoint (Updated 26/12/2026)
- **Completed:** All 6 core views, 3-role RBAC, SheetJS import/export, inline BOQ editing, Recharts 6-month material price history chart, Vercel deployment config (`vercel.json`, `.vercelignore`, `.env.example`, stale `bun.lock` removed), Vercel CLI `69.10.0` installed (portable, currently logged out), and Power Automate guide.
- **Build Verification:** `tsc --noEmit` = 0 errors; `npm.cmd run build` (`vite build`) = exit code 0 (`dist/` verified).
- **Pending Checkpoint (Ready to Resume Next Session):**
  - Uncommitted Git changes on `main`: `D bun.lock`, `M vercel.json`, `?? .vercelignore`, `M AGENTS.md`.
  - **Next Immediate Step:** Commit & push these Vercel prep files to `https://github.com/minhnguyenqs-hash/NHG.git`, then import `minhnguyenqs-hash/NHG` on Vercel (or run `vercel.cmd login` && `vercel.cmd --prod`), create a Private Vercel Blob Store (`BLOB_READ_WRITE_TOKEN`), and configure `WEBHOOK_SECRET`.
- **Future Product Enhancements:**
  1. Multi-project switcher in Header (persist separate BOQ & cost benchmarks per project).
  2. Print-optimized Executive PDF layout (`@media print` styles) for Board reports.
  3. End-to-end Power Automate HTTP Flow test against live `/api/sync-blob`.
