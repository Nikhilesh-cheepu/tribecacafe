#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0f121617b36d7954bb648c4db6e9881f0be72178ca63de1d4b0186c4853515a4/contract';
import startContract from '../../snapshots/0f121617b36d7954bb648c4db6e9881f0be72178ca63de1d4b0186c4853515a4/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3e31e19329d4c7f769cb31324ed529505500dff84f3a0c635c5d4d27d74a6c10/contract';
import endContract from '../../snapshots/3e31e19329d4c7f769cb31324ed529505500dff84f3a0c635c5d4d27d74a6c10/contract.json' with { type: 'json' };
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
        table: 'Event',
        columns: [
          col('accent', 'text', {
            notNull: true,
            default: lit('#EC407A'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('blurb', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('couplePrice', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('dateLabel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('dayLabel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('flyerGradient', 'text', {
            notNull: true,
            default: lit('linear-gradient(160deg,#7CB342 0%,#000 45%,#EC407A 100%)'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('flyerUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('live', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('singlePrice', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Order',
        column: col('paymentNote', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Order',
        column: col('paymentProofUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Order',
        column: col('utr', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'Event',
        constraint: 'Event_slug_key',
        columns: ['slug'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
