import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "admin@example.com";
const ADMIN_PASSWORD = Deno.env.get("ADMIN_PASSWORD") || "admin1234!";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY!");
  Deno.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function initializeAdmin() {
  console.log("Starting system initialization...");

  // 1. Delete all existing health/profile data (Optional, but ensures clean state)
  console.log("Cleaning up existing profiles...");
  const { error: profileError } = await supabase.from("profiles").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (profileError) console.warn("Note: Profile cleanup error (might be empty):", profileError.message);

  // 2. Delete all existing auth users
  console.log("Deleting all existing auth users...");
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error("Error listing users:", listError.message);
  } else {
    for (const user of users) {
      console.log(`Deleting user: ${user.email}`);
      await supabase.auth.admin.deleteUser(user.id);
    }
  }

  // 3. Create the initial Admin user
  console.log(`Creating Admin user: ${ADMIN_EMAIL}`);
  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: { name: "Administrator" }
  });

  if (authError) {
    console.error("Error creating admin auth:", authError.message);
  } else if (authUser.user) {
    console.log("Admin auth created successfully.");
    
    // Create the profile for the admin with full permissions
    const { error: pError } = await supabase.from("profiles").upsert({
      id: authUser.user.id,
      login_id: ADMIN_EMAIL.split("@")[0],
      name: "Administrator",
      auth: { admin: true, trtr: true, board: true, statistics: true },
      delete_flag: false,
    });

    if (pError) {
      console.error("Error creating admin profile:", pError.message);
    } else {
      console.log("Admin profile created with full permissions.");
    }
  }

  console.log("\nInitialization complete!");
  console.log(`Email: ${ADMIN_EMAIL}`);
  console.log(`Password: ${ADMIN_PASSWORD}`);
  console.log("Please change your password immediately after logging in.");
}

initializeAdmin();
