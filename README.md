# BLUEMARQ GROUP - NGÂN HÀNG GIÁ XÂY DỰNG (QS & Cost Intelligence)

Nền tảng quản trị **Ngân hàng Đơn giá & Định mức Xây dựng**, **Dự toán BOQ**, **Phân tích Rủi ro Định mức**, **Phân quyền Zero-Backend RBAC 3 vai trò**, **Nhập/Xuất Excel thật (SheetJS)** và **Đồng bộ Cloud Webhook (Vercel Blob Private)**.

## Chạy nhanh tại máy cá nhân (Không cần quyền Admin)

1. Nhấp đúp vào file `start-local.cmd` trong thư mục dự án — ứng dụng sẽ tự khởi chạy và mở trình duyệt tại `http://localhost:3000`.
2. Hoặc chạy bằng PowerShell:
   ```powershell
   $env:PATH = "$env:LOCALAPPDATA\bluemarq-node\node-v22.24.0-win-x64;$env:PATH"
   npm.cmd run dev
   ```
3. Kiểm tra TypeScript & Build production:
   ```powershell
   npm.cmd run lint
   npm.cmd run build
   ```

## Tài khoản RBAC mặc định (lưu trên `localStorage`)

| Vai trò | Tên đăng nhập | Mật khẩu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin.qs` | `BMQ@Admin2026!` | Toàn quyền, Quản lý tài khoản, Khóa/Mở khóa 1-click, Khôi phục Hệ thống |
| **Editor** | `mai.qs.editor` | `BMQ@Editor#402` | Nhập/sửa định mức, nhập Excel BOQ, xử lý rủi ro; ẩn tab Cài đặt |
| **Viewer** | `bod.viewer` | `BMQ@ExecView88` | Chế độ chỉ xem cho Ban Lãnh đạo; ẩn toàn bộ nút Thêm/Sửa/Xóa/Upload |

## Triển khai Vercel & Power Automate Webhook

- Endpoint Serverless: `api/sync-blob.ts` (`/api/sync-blob`, hỗ trợ `POST` binary `.xlsx` hoặc JSON và `GET` kiểm tra snapshot).
- Biến môi trường trên Vercel:
  - `BLOB_READ_WRITE_TOKEN` (bắt buộc khi bật Vercel Blob Storage)
  - `WEBHOOK_SECRET` (tùy chọn để xác thực header `X-Webhook-Secret` hoặc `Authorization: Bearer ...`)

> Toàn bộ ngữ cảnh kỹ thuật và trạng thái dự án chuẩn đa nền tảng AI Agent được lưu tại `AGENTS.md` — Antigravity và các AI coding agent khác sẽ tự động đọc lại mỗi khi bạn mở thư mục dự án này.
