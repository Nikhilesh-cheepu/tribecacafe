#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3e31e19329d4c7f769cb31324ed529505500dff84f3a0c635c5d4d27d74a6c10/contract';
import startContract from '../../snapshots/3e31e19329d4c7f769cb31324ed529505500dff84f3a0c635c5d4d27d74a6c10/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/68ec5d7c93b4e53e30164109de85c46076f33b4053a91685f38f6f589592daa6/contract';
import endContract from '../../snapshots/68ec5d7c93b4e53e30164109de85c46076f33b4053a91685f38f6f589592daa6/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'LoyaltyCheckin',
        columns: [
          col('clerkUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('contact', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('decidedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('decidedBy', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('guestName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('kind', 'text', {
            notNull: true,
            default: lit('visit'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
