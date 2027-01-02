# DiskLens for Windows

**[Xem trang giới thiệu và dùng thử trên trình duyệt](https://taudomite.github.io/DiskLens/)** · [Website and browser demo](https://taudomite.github.io/DiskLens/)

Phân tích dung lượng, tìm tệp lớn và kiểm tra dữ liệu trùng lặp trên Windows x64. Giao diện hỗ trợ tiếng Việt, English, 简体中文 và 日本語.

## Tải DiskLens 0.4.0 cho Windows x64

[Tải MSI](https://github.com/taudomite/DiskLens/releases/download/v0.4.0/DiskLens-0.4.0-win-x64.msi) · [Tải ZIP](https://github.com/taudomite/DiskLens/releases/download/v0.4.0/DiskLens-0.4.0-win-x64.zip) · [SHA-256](https://github.com/taudomite/DiskLens/releases/download/v0.4.0/SHA256SUMS.txt)

**[Bản mới nhất](https://github.com/taudomite/DiskLens/releases/latest)** · [Tất cả phiên bản](https://github.com/taudomite/DiskLens/releases)

- Chọn **MSI** để cài cho tài khoản Windows hiện tại.
- Chọn **ZIP** để giải nén và chạy DiskLens.exe.
- Đối chiếu SHA-256 với SHA256SUMS.txt của đúng phiên bản.

Bản thử nghiệm. Chỉ thử thao tác xóa và di chuyển với dữ liệu dùng một lần. EXE và MSI chưa có chữ ký Authenticode được Windows tin cậy. Các bản cũ có thể chứa liên kết tải nội bộ. Hãy dùng trang Releases ở trên.

## Thử DiskLens 0.4.0 trên Windows x64

- Vào **Cài đặt** để chọn chế độ trước khi quét. Chế độ nhanh bỏ qua định danh dùng cho thao tác ghi. Chế độ sâu đo thêm dung lượng cấp phát, hardlink, tệp nén, tệp thưa và luồng dữ liệu phụ. Loại trừ theo tên đầy đủ, ví dụ `target;node_modules`. Có thể kéo một thư mục từ Explorer vào cửa sổ.
- Nhấn **Ctrl+K** để chuyển màn hình hoặc chạy lệnh quét, xuất báo cáo, đổi giao diện. Có thể gõ tiếng Việt không dấu. Trong bảng, dùng mũi tên để di chuyển, Enter để mở, Backspace để lên thư mục cha, Space để chọn và Ctrl+A để chọn hết. Trong bảng, dùng menu **⋯** để ghim thư mục, mở các nhánh, lưu truy vấn hoặc đặt thư mục hiện tại làm gốc mới. Dùng **Ctrl+F** và thử `type:video size:>1GB`, `age:>30d ext:zip`, `regex:report` hoặc `empty:true`. Chạy tìm tệp trùng trước khi dùng `duplicate:true`.
- Trong **Bản đồ dung lượng**, chọn bản đồ khối hoặc biểu đồ vòng. Di chuột lên vùng để xem đường dẫn và dung lượng, bấm thư mục để đi sâu. Bản đồ khối hiện hai cấp thư mục. Màu có thể thể hiện loại tệp, rủi ro hoặc tuổi tệp.
- Trong **Lịch sử**, lưu hai lần quét chi tiết cùng đường dẫn rồi chọn mã bản cũ để so với bản chi tiết mới nhất. Chỉ dùng các lần quét không bỏ sót mục. Nhật ký dọn dẹp hiển thị riêng theo gốc quét.
- Theo dõi ổ đĩa và quét lại định kỳ chỉ chạy khi mở ứng dụng. Danh sách ứng dụng đọc thông tin đăng ký Windows khi bạn mở trang đó. Việc gỡ cài đặt thực hiện bên ngoài DiskLens.
- Xuất CSV, JSON, HTML, XLSX hoặc PDF. PDF chỉ tổng hợp theo loại tệp. Đặt tên mới trên ổ cục bộ và kiểm tra dữ liệu riêng tư trước khi chia sẻ.

### Chạy từ PowerShell

Thay hai đường dẫn bằng thư mục thử và tên báo cáo mới. Lệnh không mở giao diện và không xóa tệp.

```powershell
$p = Start-Process -FilePath .\DiskLens.exe -ArgumentList '--scan "D:\Sandbox\Documents" "D:\Sandbox\report.json" --deep --exclude=target' -PassThru -Wait
$p.ExitCode
```

Bỏ `--deep` để quét chuẩn hoặc đổi sang `--quick`. Mã 0 là thành công, 2 là lỗi tham số, 3 là lỗi quét, 4 là lỗi ghi báo cáo, 5 là đã xuất kết quả có mục bị bỏ qua.

## Thử cây thư mục và dọn dẹp từ 0.2.5

1. Tạo thư mục thử dưới Documents với một số tệp .txt, .log và .tmp dùng một lần. Quét thư mục này. Dùng mũi tên trong cột Tên để mở nhánh. Nhấp đúp để đi vào thư mục. Nút cây ở thanh công cụ bật hoặc tắt khung thư mục.
2. Chọn tệp bằng ô đánh dấu. Nhấn Delete, chọn Xóa trên thanh công cụ hoặc dùng menu chuột phải. Xem từng trang và đường dẫn trước khi xác nhận. Nhấn Esc để hủy.
3. Trong Dọn dẹp, chọn Dọn nhóm để xem các mục đủ điều kiện. Với Tệp trùng lặp, so sánh nội dung, mở nhóm, chọn các bản cần bỏ và giữ ít nhất một bản.
4. Tệp chuyển vào Thùng rác Windows. Thư mục chỉ bị xóa khi trống và cần xác nhận bằng mã. Xóa thư mục trống không thể hoàn tác. Không tự động hoàn tác nếu một phần lô bị lỗi. Đọc KNOWN_LIMITATIONS.md.

## Cập nhật

Từ 0.2.4, DiskLens kiểm tra GitHub khi mở và mỗi 10 phút khi đang chạy. Trong Cài đặt, bạn có thể kiểm tra ngay hoặc khởi động lại khi bản mới đã sẵn sàng. Ứng dụng xác minh chữ ký và SHA-256 trước khi chạy bản mới từ bộ nhớ đệm của tài khoản Windows. Phiên bản hiển thị trong Installed Apps vẫn theo gói MSI đã cài. Các bản cũ hơn 0.2.4 cần tải thủ công một lần.

## English

DiskLens is a native Windows x64 storage analyzer. Download the per-user MSI or extract the portable ZIP from Releases. Builds are prepared locally. This is a binary distribution repository. Source code and private signing material are not distributed here.

Use disposable data for file-operation tests. Review the included limitations and third-party notices. Please avoid posting personal paths or scan results in public issues.
