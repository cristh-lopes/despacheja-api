#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4d2699f28c396159a9b61e6423190eabe66c9b75c6c20106f4f81140f10d76d6/contract';
import endContract from '../../snapshots/4d2699f28c396159a9b61e6423190eabe66c9b75c6c20106f4f81140f10d76d6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/6d77d5d36b7c04d43643b364dc318d1a5cf2156958c3f6daf6ef1bb32a63add5/contract';
import startContract from '../../snapshots/6d77d5d36b7c04d43643b364dc318d1a5cf2156958c3f6daf6ef1bb32a63add5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'Service', column: 'fileId' }),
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
