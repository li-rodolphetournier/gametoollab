import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "guide_translations" (
      "id" serial PRIMARY KEY NOT NULL,
      "source_slug" varchar NOT NULL,
      "language" varchar NOT NULL DEFAULT 'en',
      "translated_slug" varchar NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar NOT NULL,
      "answer" varchar NOT NULL,
      "action" varchar NOT NULL,
      "sections" jsonb NOT NULL,
      "sources" jsonb,
      "seo_title" varchar,
      "meta_description" varchar,
      "focus_keyphrase" varchar,
      "featured_image" varchar,
      "status" varchar DEFAULT 'draft' NOT NULL,
      "robots_index" boolean DEFAULT true,
      "include_in_sitemap" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX "guide_translations_translated_slug_idx" ON "guide_translations" USING btree ("translated_slug");
    CREATE INDEX "guide_translations_updated_at_idx" ON "guide_translations" USING btree ("updated_at");
    CREATE INDEX "guide_translations_created_at_idx" ON "guide_translations" USING btree ("created_at");
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "guide_translations_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guide_translations_fk" FOREIGN KEY ("guide_translations_id") REFERENCES "public"."guide_translations"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "payload_locked_documents_rels_guide_translations_id_idx" ON "payload_locked_documents_rels" USING btree ("guide_translations_id");
  `)
}
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_guide_translations_fk";
    DROP INDEX "payload_locked_documents_rels_guide_translations_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "guide_translations_id";
    DROP TABLE "guide_translations";
  `)
}
