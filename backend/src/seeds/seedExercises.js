import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { Exercise } from "../models/Exercise.js";
import { INITIAL_EXERCISES } from "./exerciseCatalog.js";

export async function seedExercises({ disconnectAfter = true } = {}) {
  const uri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rehabmate";

  if (mongoose.connection.readyState !== 1) {
    await connectDatabase(uri);
  }

  let inserted = 0;
  let skipped = 0;

  for (const item of INITIAL_EXERCISES) {
    const result = await Exercise.updateOne(
      { slug: item.slug },
      { $setOnInsert: item },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      skipped += 1;
    }
  }

  if (disconnectAfter) {
    await mongoose.disconnect();
  }

  return {
    totalCatalog: INITIAL_EXERCISES.length,
    inserted,
    skipped,
  };
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));

if (isDirectRun) {
  seedExercises({ disconnectAfter: true })
    .then((summary) => {
      console.log(
        `Exercise seed complete: ${summary.inserted} inserted, ${summary.skipped} already present (catalog size: ${summary.totalCatalog}).`
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error("Exercise seed failed:", err.message);
      process.exit(1);
    });
}
