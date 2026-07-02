-- =============================================================
-- SIMPLE BANKING APP — SCHEMA THAM KHẢO (PostgreSQL 16)
-- Nguồn chân lý của schema là TypeORM migration trong Backend/src/migrations.
-- File này là DDL tham khảo để đọc hiểu thiết kế nhanh.
-- =============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- gen_random_uuid()

-- ---------- ENUM TYPES ----------
CREATE TYPE user_role_enum AS ENUM ('customer', 'admin');
CREATE TYPE user_status_enum AS ENUM ('active', 'locked');
CREATE TYPE transaction_type_enum AS ENUM ('transfer', 'deposit');
CREATE TYPE transaction_status_enum AS ENUM ('success', 'failed', 'pending');

-- ---------- USERS ----------
CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name     varchar(100) NOT NULL,
    email         varchar(255) NOT NULL UNIQUE,      -- unique tầng DB: chặn race khi 2 request đăng ký cùng email
    password_hash varchar(255) NOT NULL,             -- bcrypt, không bao giờ trả ra API
    role          user_role_enum   NOT NULL DEFAULT 'customer',
    status        user_status_enum NOT NULL DEFAULT 'active',
    created_at    timestamptz NOT NULL DEFAULT now()
);

-- ---------- ACCOUNTS ----------
CREATE TABLE accounts (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        uuid NOT NULL REFERENCES users (id),
    account_number varchar(16) NOT NULL UNIQUE,      -- số tài khoản tự sinh (10 chữ số)
    balance        numeric(18, 2) NOT NULL DEFAULT 0,-- KHÔNG dùng float cho tiền tệ
    currency       varchar(3) NOT NULL DEFAULT 'VND',
    created_at     timestamptz NOT NULL DEFAULT now(),
    -- Hàng rào cuối cùng chống âm quỹ: kể cả code bug, DB vẫn từ chối
    CONSTRAINT chk_accounts_balance_non_negative CHECK (balance >= 0)
);

CREATE INDEX idx_accounts_user_id ON accounts (user_id);

-- ---------- TRANSACTIONS ----------
CREATE TABLE transactions (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    from_account_id uuid REFERENCES accounts (id),   -- nullable: deposit (seed) không có nguồn
    to_account_id   uuid NOT NULL REFERENCES accounts (id),
    amount          numeric(18, 2) NOT NULL,
    type            transaction_type_enum   NOT NULL,
    status          transaction_status_enum NOT NULL,
    description     varchar(255),
    -- Chống double-submit: client sinh UUID mỗi lần mở form,
    -- unique constraint bảo đảm request trùng chỉ ghi được 1 lần
    idempotency_key uuid UNIQUE,
    created_at      timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT chk_transactions_amount_positive CHECK (amount > 0)
);

-- Phục vụ truy vấn lịch sử giao dịch: lọc theo account + sort thời gian + phân trang
CREATE INDEX idx_transactions_from_created ON transactions (from_account_id, created_at DESC);
CREATE INDEX idx_transactions_to_created ON transactions (to_account_id, created_at DESC);
