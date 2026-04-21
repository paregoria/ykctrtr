# Migration Plan: Node.js/MongoDB -> Deno Fresh/Supabase

## Phase 1: Research & Discovery (Done)
- Identified core modules: `login`, `ykcform`, `board`, `builder`.
- Mapping MongoDB collections to Supabase tables.
- Understanding current RPC-style API (`/bridge`).

## Phase 2: Supabase Setup
- Define tables: `profiles`, `trtr`, `trtr_visit`, `trtr_request`, `app_setting`, etc.
- Set up RLS (Row Level Security) based on legacy `_auth` logic.

## Phase 3: Deno Fresh Backend
- Re-implement middleware for sessions/auth.
- Create compatibility layer for `/bridge` RPC endpoint.
- Port server-side logic from `server/method/*.js`.

## Phase 4: Frontend Refactor
- Port HTML templates to Preact components (Islands).
- Replace Material Design Lite with Tailwind CSS.

## Phase 5: Verification & Cleanup
- Test the end-to-end flow.
- Remove legacy Node.js files.
