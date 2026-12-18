import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { seoPageDefaults } from '../tools/seo-page-defaults'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "tools" ADD COLUMN "robots_index" boolean DEFAULT true;
    ALTER TABLE "tools_locales"
      ADD COLUMN "focus_keyphrase" varchar,
      ADD COLUMN "seo_title" varchar,
      ADD COLUMN "meta_description" varchar,
      ADD COLUMN "social_title" varchar,
      ADD COLUMN "social_description" varchar,
      ADD COLUMN "social_image_path" varchar,
      ADD COLUMN "canonical_path" varchar;
    ALTER TABLE "tools_additional_translations"
      ADD COLUMN "seo_title" varchar,
      ADD COLUMN "meta_description" varchar,
      ADD COLUMN "social_title" varchar,
      ADD COLUMN "social_description" varchar,
      ADD COLUMN "social_image_path" varchar;

    CREATE TABLE "seo_pages" (
      "id" serial PRIMARY KEY NOT NULL,
      "key" varchar NOT NULL,
      "robots_index" boolean DEFAULT true,
      "include_in_sitemap" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE "seo_pages_locales" (
      "heading" varchar,
      "intro" varchar,
      "focus_keyphrase" varchar,
      "seo_title" varchar,
      "meta_description" varchar,
      "social_title" varchar,
      "social_description" varchar,
      "social_image_path" varchar,
      "canonical_path" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE "seo_pages_additional_translations" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "language_id" integer NOT NULL,
      "heading" varchar NOT NULL,
      "intro" varchar,
      "seo_title" varchar NOT NULL,
      "meta_description" varchar NOT NULL,
      "focus_keyphrase" varchar,
      "social_title" varchar,
      "social_description" varchar,
      "social_image_path" varchar,
      "canonical_path" varchar
    );
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "seo_pages_id" integer;
    ALTER TABLE "seo_pages_locales" ADD CONSTRAINT "seo_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seo_pages"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "seo_pages_additional_translations" ADD CONSTRAINT "seo_pages_additional_translations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seo_pages"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "seo_pages_additional_translations" ADD CONSTRAINT "seo_pages_additional_translations_language_id_site_languages_id_fk" FOREIGN KEY ("language_id") REFERENCES "public"."site_languages"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seo_pages_fk" FOREIGN KEY ("seo_pages_id") REFERENCES "public"."seo_pages"("id") ON DELETE cascade ON UPDATE no action;
    CREATE UNIQUE INDEX "seo_pages_key_idx" ON "seo_pages" USING btree ("key");
    CREATE INDEX "seo_pages_updated_at_idx" ON "seo_pages" USING btree ("updated_at");
    CREATE INDEX "seo_pages_created_at_idx" ON "seo_pages" USING btree ("created_at");
    CREATE UNIQUE INDEX "seo_pages_locales_locale_parent_id_unique" ON "seo_pages_locales" USING btree ("_locale", "_parent_id");
    CREATE INDEX "seo_pages_locales_parent_id_idx" ON "seo_pages_locales" USING btree ("_parent_id");
    CREATE INDEX "seo_pages_additional_translations_order_idx" ON "seo_pages_additional_translations" USING btree ("_order");
    CREATE INDEX "seo_pages_additional_translations_parent_id_idx" ON "seo_pages_additional_translations" USING btree ("_parent_id");
    CREATE INDEX "seo_pages_additional_translations_language_idx" ON "seo_pages_additional_translations" USING btree ("language_id");
    CREATE INDEX "payload_locked_documents_rels_seo_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("seo_pages_id");
  `)

  // Payload queries all registered collections while seeding SEO pages.
  // Ensure the newer guide translation relation is visible during this earlier migration.
  await db.execute(sql`ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "guide_translations_id" integer;`)

  for (const page of seoPageDefaults) {
    const created = await payload.create({
      collection: 'seo-pages', locale: 'fr', req, overrideAccess: true,
      data: { key: page.key, ...page.fr, robotsIndex: true, includeInSitemap: true },
    })
    await payload.update({
      collection: 'seo-pages', id: created.id, locale: 'en', req, overrideAccess: true,
      data: page.en,
    })
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "seo_pages_id";
    DROP TABLE "seo_pages_additional_translations";
    DROP TABLE "seo_pages_locales";
    DROP TABLE "seo_pages";
    ALTER TABLE "tools_additional_translations"
      DROP COLUMN "seo_title", DROP COLUMN "meta_description", DROP COLUMN "social_title",
      DROP COLUMN "social_description", DROP COLUMN "social_image_path";
    ALTER TABLE "tools_locales"
      DROP COLUMN "focus_keyphrase", DROP COLUMN "seo_title", DROP COLUMN "meta_description",
      DROP COLUMN "social_title", DROP COLUMN "social_description", DROP COLUMN "social_image_path",
      DROP COLUMN "canonical_path";
    ALTER TABLE "tools" DROP COLUMN "robots_index";
  `)
}
