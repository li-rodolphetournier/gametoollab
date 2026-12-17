import * as migration_20261206_224426_initial_schema from './20261206_224426_initial_schema';

import * as migration_20261207_000000_seed_catalog from './20261207_000000_seed_catalog';
import * as migration_20261206_230000_seo_pages from './20261206_230000_seo_pages';

import * as migration_20261217_230000_home_settings from './20261217_230000_home_settings';

import * as migration_20261217_231000_guide_translations from './20261217_231000_guide_translations';

export const migrations = [
  {
    up: migration_20261206_224426_initial_schema.up,
    down: migration_20261206_224426_initial_schema.down,
    name: '20261206_224426_initial_schema'
  },
  {
    up: migration_20261206_230000_seo_pages.up,
    down: migration_20261206_230000_seo_pages.down,
    name: '20261206_230000_seo_pages'
  },
  {
    up: migration_20261207_000000_seed_catalog.up,
    down: migration_20261207_000000_seed_catalog.down,
    name: '20261207_000000_seed_catalog'
  },
  {
    up: migration_20261217_230000_home_settings.up,
    down: migration_20261217_230000_home_settings.down,
    name: '20261217_230000_home_settings'
  },
  {
    up: migration_20261217_231000_guide_translations.up,
    down: migration_20261217_231000_guide_translations.down,
    name: '20261217_231000_guide_translations'
  },
];

