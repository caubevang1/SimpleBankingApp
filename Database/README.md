# Database — PostgreSQL

## Chạy database

```bash
# Tạo file .env từ mẫu (lần đầu)
copy .env.example .env

# Khởi động Postgres
docker compose up -d

# Kiểm tra healthy
docker compose ps
```

Sau đó chạy migration từ `Backend/`:

```bash
cd ../Backend
npm run migration:run
```

> **Lưu ý:** schema thực tế do TypeORM migration quản lý (`Backend/src/migrations/`).
> `schema.sql` chỉ là DDL tham khảo để đọc thiết kế nhanh.

## Sơ đồ quan hệ (ERD)

```mermaid
erDiagram
    users ||--o{ accounts : "sở hữu"
    accounts ||--o{ transactions : "nguồn (from)"
    accounts ||--o{ transactions : "đích (to)"

    users {
        uuid id PK
        varchar full_name
        varchar email UK "đăng nhập"
        varchar password_hash "bcrypt"
        enum role "customer | admin"
        enum status "active | locked"
        timestamptz created_at
    }

    accounts {
        uuid id PK
        uuid user_id FK
        varchar account_number UK "tự sinh"
        numeric balance "numeric(18,2), CHECK >= 0"
        varchar currency "VND"
        timestamptz created_at
    }

    transactions {
        uuid id PK
        uuid from_account_id FK "nullable (deposit)"
        uuid to_account_id FK
        numeric amount "numeric(18,2), CHECK > 0"
        enum type "transfer | deposit"
        enum status "success | failed | pending"
        varchar description
        uuid idempotency_key UK "chống double-submit"
        timestamptz created_at
    }
```

## Các quyết định thiết kế chính

| Quyết định | Tại sao |
|---|---|
| `uuid` làm PK | Không đoán được id tuần tự → giảm rủi ro IDOR |
| `numeric(18,2)` cho tiền | Float nhị phân gây sai số — cấm tuyệt đối trong app tài chính |
| `CHECK (balance >= 0)` | Hàng rào cuối chống âm quỹ kể cả khi code có bug |
| `idempotency_key UNIQUE` | Chống double-submit ở tầng DB (nguyên tử tuyệt đối) |
| Index `(account_id, created_at DESC)` | Lịch sử giao dịch = lọc theo account + sort thời gian + phân trang |
| `timestamptz` thay `timestamp` | Không lệch múi giờ giữa các môi trường |
