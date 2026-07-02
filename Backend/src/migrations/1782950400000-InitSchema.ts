import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration khởi tạo schema: users, accounts, transactions.
 * Viết tay bằng raw SQL để kiểm soát chính xác constraint & index
 * (CHECK chống âm quỹ, UNIQUE idempotency_key chống double-submit).
 * DDL tham khảo: Database/schema.sql
 */
export class InitSchema1782950400000 implements MigrationInterface {
  name = 'InitSchema1782950400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // gen_random_uuid()
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(
      `CREATE TYPE "user_role_enum" AS ENUM ('customer', 'admin')`,
    );
    await queryRunner.query(
      `CREATE TYPE "user_status_enum" AS ENUM ('active', 'locked')`,
    );
    await queryRunner.query(
      `CREATE TYPE "transaction_type_enum" AS ENUM ('transfer', 'deposit')`,
    );
    await queryRunner.query(
      `CREATE TYPE "transaction_status_enum" AS ENUM ('success', 'failed', 'pending')`,
    );

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "full_name"     varchar(100) NOT NULL,
        "email"         varchar(255) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "role"          "user_role_enum" NOT NULL DEFAULT 'customer',
        "status"        "user_status_enum" NOT NULL DEFAULT 'active',
        "created_at"    timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "uq_users_email" UNIQUE ("email")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "accounts" (
        "id"             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id"        uuid NOT NULL,
        "account_number" varchar(16) NOT NULL,
        "balance"        numeric(18,2) NOT NULL DEFAULT 0,
        "currency"       varchar(3) NOT NULL DEFAULT 'VND',
        "created_at"     timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "uq_accounts_account_number" UNIQUE ("account_number"),
        CONSTRAINT "fk_accounts_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id"),
        CONSTRAINT "chk_accounts_balance_non_negative" CHECK ("balance" >= 0)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_accounts_user_id" ON "accounts" ("user_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id"              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "from_account_id" uuid,
        "to_account_id"   uuid NOT NULL,
        "amount"          numeric(18,2) NOT NULL,
        "type"            "transaction_type_enum" NOT NULL,
        "status"          "transaction_status_enum" NOT NULL,
        "description"     varchar(255),
        "idempotency_key" uuid,
        "created_at"      timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "uq_transactions_idempotency_key" UNIQUE ("idempotency_key"),
        CONSTRAINT "fk_transactions_from_account" FOREIGN KEY ("from_account_id") REFERENCES "accounts" ("id"),
        CONSTRAINT "fk_transactions_to_account" FOREIGN KEY ("to_account_id") REFERENCES "accounts" ("id"),
        CONSTRAINT "chk_transactions_amount_positive" CHECK ("amount" > 0)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_transactions_from_created" ON "transactions" ("from_account_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_transactions_to_created" ON "transactions" ("to_account_id", "created_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TABLE "accounts"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "transaction_status_enum"`);
    await queryRunner.query(`DROP TYPE "transaction_type_enum"`);
    await queryRunner.query(`DROP TYPE "user_status_enum"`);
    await queryRunner.query(`DROP TYPE "user_role_enum"`);
  }
}
