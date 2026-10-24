/**
 * Database Migration & Seed Script
 *
 * Verifies the engineering_notes table exists and reports the current
 * database state. The legacy hardcoded article source has been removed.
 *
 * Usage:
 *   npm run db:seed     # Seed from hardcoded data
 *   npm run db:migrate  # Run migrations
 *
 * This script:
 * 1. Connects to Neon PostgreSQL via DATABASE_URL
 * 2. Creates the engineering_notes table if it doesn't exist
 * 3. Inserts all articles from the hardcoded data source
 * 4. Marks them as published
 */

import { createHash } from "crypto";

import { ensureDatabaseReady, getDb } from "@/server/db";
import { engineeringNotes, apiKeys } from "@/server/db/schema";
import { logger } from "@/lib/logger";

/**
 * Report current database state.
 */
export async function seedDatabase() {
  logger.info("Checking database state");

  try {
    await ensureDatabaseReady();
    const database = getDb();

    const notesResult = await database
      .select({ count: engineeringNotes.id })
      .from(engineeringNotes);

    logger.info("engineering_notes table is available", {
      rows: notesResult.length,
    });

    // Seed API keys if none exist
    const keysResult = await database
      .select({ count: apiKeys.id })
      .from(apiKeys);

    if (keysResult.length === 0) {
      if (process.env.NODE_ENV === "production" || !process.env.SEED_API_KEY) {
        logger.warn(
          "Skipping API key seed: requires explicit SEED_API_KEY outside production",
        );
      } else {
        logger.info("Seeding API keys");

        const testKey = process.env.SEED_API_KEY!.trim();
        if (testKey.length < 32)
          throw new Error("SEED_API_KEY must contain at least 32 characters");
        const hashedKey = createHash("sha256").update(testKey).digest("hex");

        await database.insert(apiKeys).values({
          keyHash: hashedKey,
          name: "Test API Key",
          permissions: {
            rateLimit: 10,
          },
          active: true,
        });

        logger.info("API keys seeded");
      }
    } else {
      logger.info("api_keys table is available", { rows: keysResult.length });
    }

    // Check & Seed case studies
    const { caseStudies } = await import("@/server/db/schema");
    const caseStudiesResult = await database
      .select({ count: caseStudies.id })
      .from(caseStudies);

    logger.info("case_studies table is available", {
      rows: caseStudiesResult.length,
    });

    if (caseStudiesResult.length === 0) {
      logger.info("Seeding case studies from static repository data");
      const fs = await import("fs");
      const path = await import("path");
      const fullDataPath = path.join(
        process.cwd(),
        "src/features/case-studies/data/case-studies-full.json",
      );
      let caseStudiesData = [];
      if (fs.existsSync(fullDataPath)) {
        caseStudiesData = JSON.parse(fs.readFileSync(fullDataPath, "utf8"));
      } else {
        const { caseStudiesMeta } =
          await import("@/features/case-studies/data/case-studies-meta");
        caseStudiesData = caseStudiesMeta;
      }
      // Neon HTTP does not support interactive transactions. One bulk insert is atomic.
      if (caseStudiesData.length > 0) {
        await database
          .insert(caseStudies)
          .values(
            caseStudiesData.map((record: typeof caseStudies.$inferInsert) => ({
              slug: record.slug,
              title: record.title,
              subtitle: record.subtitle,
              excerpt: record.excerpt,
              content: record.content,
              category: record.category,
              level: record.level,
              readTime: record.readTime,
              date: record.date,
              tags: record.tags,
              published: Boolean(record.content?.trim()) && record.published,
              featured: record.featured,
              whatILearned: record.whatILearned,
              improvements: record.improvements,
              relatedNoteSlugs: record.relatedNoteSlugs,
              relatedProjectSlug: record.relatedProjectSlug,
              relatedSystemDesignSlug: record.relatedSystemDesignSlug,
            })),
          )
          .onConflictDoNothing();
      }
      logger.info("Case studies seeded successfully");
    }
  } catch (error) {
    logger.error("Database check failed", { error });
    process.exit(1);
  }
}

/**
 * Drop and recreate tables (development only)
 */
export async function resetDatabase() {
  logger.warn("Resetting database (development only)");

  try {
    void getDb();

    // Note: In production, use proper migrations instead
    // This is just for quick local development resets
    logger.info("This would drop and recreate tables");
    logger.info("Use proper Drizzle migrations in production");
  } catch (error) {
    logger.error("Reset failed", { error });
    process.exit(1);
  }
}

/**
 * Run seed if called directly
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch((error) =>
    logger.error("Seed script failed", { error }),
  );
}
