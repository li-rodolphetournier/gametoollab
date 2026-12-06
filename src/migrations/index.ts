import * as migration_20261206_224426_initial_schema from './20261206_224426_initial_schema';

import * as migration_20261207_000000_seed_catalog from './20261207_000000_seed_catalog';

export const migrations = [
  {
    up: migration_20261206_224426_initial_schema.up,
    down: migration_20261206_224426_initial_schema.down,
    name: '20261206_224426_initial_schema'
  },
  {
    up: migration_20261207_000000_seed_catalog.up,
    down: migration_20261207_000000_seed_catalog.down,
    name: '20261207_000000_seed_catalog'
  },
];

