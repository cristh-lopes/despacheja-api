#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/424f8af5dbd975f7b0e9457328afb363bc7b30abea5f291f7efb27282497a772/contract';
import endContract from '../../snapshots/424f8af5dbd975f7b0e9457328afb363bc7b30abea5f291f7efb27282497a772/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/6d77d5d36b7c04d43643b364dc318d1a5cf2156958c3f6daf6ef1bb32a63add5/contract';
import startContract from '../../snapshots/6d77d5d36b7c04d43643b364dc318d1a5cf2156958c3f6daf6ef1bb32a63add5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Service',
        column: col('dae', 'bytea', { codecRef: { codecId: 'pg/bytea@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Service',
        column: col('daeName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Service',
        column: col('daeType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
