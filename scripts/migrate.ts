import { createClient } from "@supabase/supabase-js";
import { MongoClient } from "npm:mongodb@6.3.0";

const MONGO_URI = Deno.env.get("MONGO_URI") || "mongodb://localhost:27017/ykctrtr";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing Supabase credentials!");
  Deno.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function migrate() {
  const client = await MongoClient.connect(MONGO_URI);
  const db = client.db();

  console.log("Connected to MongoDB. Starting migration...");

  // 1. Skip User Migration (as requested: start with clean users and only one Admin)
  console.log("Skipping user migration from MongoDB...");
  const trtrMap: Record<string, string> = {}; 

  // 2. Migrate Territories
  const territories = await db.collection("trtr").find({}).toArray();

  for (const t of territories) {
    const { data, error } = await supabase.from("territories").upsert({
      fileno: t.fileno,
      name: t.name,
      last_visit: t.lastvisit, // Legacy format
    }).select();

    if (error) {
      console.error(`Error migrating territory ${t.name}:`, error.message);
    } else if (data) {
      trtrMap[t._id.toString()] = data[0].id;
    }
  }

  // 3. Migrate Service Records (find_service)
  const serviceRecords = await db.collection("find_service").find({}).toArray();
  const batchSize = 100;
  for (let i = 0; i < serviceRecords.length; i += batchSize) {
    const batch = serviceRecords.slice(i, i + batchSize).map(sr => {
      // Find the corresponding territory UUID
      let territory_id = null;
      if (sr.trtr_id) {
          territory_id = trtrMap[sr.trtr_id.toString()];
      }

      return {
        territory_id,
        visit_date: sr.visit_date || new Date().toISOString(),
        visitor_name: sr.visitor_name,
        result: sr.result,
        notes: sr.notes,
        status: sr.status,
      }
    }).filter(item => item.territory_id !== null);

    const { error } = await supabase.from("service_records").insert(batch);
    if (error) console.error(`Error migrating service records batch:`, error.message);
    else console.log(`Migrated ${i + batch.length} service records...`);
  }

  console.log("Migration completed!");
  await client.close();
}

migrate();
