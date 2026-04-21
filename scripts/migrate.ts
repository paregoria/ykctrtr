import { MongoClient } from "https://deno.land/x/mongo@v0.32.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

// Configuration
const MONGO_URI = Deno.env.get("MONGO_URI") || "mongodb://localhost:27017/ykcform";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing Supabase credentials. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  Deno.exit(1);
}

const mongoClient = new MongoClient();
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function migrate() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoClient.connect(MONGO_URI);
    const db = mongoClient.database();

    console.log("Starting migration...");

    // 1. Migrate Countries/Territories (trtr)
    await migrateTerritories(db);

    // 2. Migrate User Profiles
    await migrateProfiles(db);

    console.log("Migration completed successfully!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    mongoClient.close();
  }
}

async function migrateTerritories(db: any) {
  console.log("Migrating territories...");
  const collection = db.collection("trtr");
  const territories = await collection.find({}).toArray();

  const mapped = territories.map((t: any) => ({
    id: t._id.toString(), // or gen new UUID if not compatible
    fileno: t.fileno,
    name: t.name,
    lat: t.lat,
    lng: t.lng,
    data: t.data || {},
    last_visit: t.lastvisit,
    last_met: t.lastmet,
    last_age_sex: t.lastagesex || {},
    created_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from("territories").upsert(mapped);
  if (error) throw error;
  console.log(`Migrated ${mapped.length} territories.`);
}

async function migrateProfiles(db: any) {
  console.log("Migrating user profiles...");
  const collection = db.collection("login_user");
  const users = await collection.find({}).toArray();

  // Note: We can't easily migrate password hashes to Supabase Auth directly 
  // without the user's involvement or using a bridge.
  // For now, we migrate the profile data.
  const mapped = users.map((u: any) => ({
    login_id: u.login_id,
    name: u.name,
    auth: u._auth || {},
    delete_flag: u.delete_flag || false,
  }));

  // Profiles are linked to auth.users, so this part usually requires 
  // a custom auth flow or invite-only setup.
  console.log(`Prepared ${mapped.length} user profiles for migration.`);
  // Actual upsert logic would depend on whether auth.users already exist.
}

migrate();
