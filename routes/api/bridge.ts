import { Handlers } from "$fresh/server.ts";
import { supabase, getServiceClient } from "@/lib/supabase.ts";

export const handler: Handlers = {
  async POST(req, ctx) {
    const { req: requests } = await req.json();
    const results: Record<string, any> = {};

    for (const r of requests) {
      const data = typeof r === "string" ? JSON.parse(r) : r;
      const { key, method, dataName, parm, data: body, query, operator } = data;

      try {
        let result;
        switch (method) {
          case "reqList":
            result = await handleReqList(dataName, parm);
            break;
          case "reqData":
            result = await handleReqData(dataName, parm);
            break;
          case "reqInsert":
            result = await handleReqInsert(dataName, body);
            break;
          case "reqUpdate":
            result = await handleReqUpdate(dataName, body);
            break;
          case "reqDelete":
            result = await handleReqDelete(dataName, body);
            break;
          default:
            // Custom methods like login, etc.
            result = await handleCustomMethod(method, data);
        }
        results[key || method] = result;
      } catch (err) {
        results[key || method] = { error: err.message };
      }
    }

    return Response.json(results);
  },
};

async function handleReqList(table: string, query: any) {
  let q = supabase.from(table).select("*");
  if (query) {
    for (const [k, v] of Object.entries(query)) {
        if (typeof v === 'string') q = q.eq(k, v);
        // Add more filter mappings as needed
    }
  }
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

async function handleReqData(table: string, query: any) {
    const id = typeof query === 'string' ? query : query?.id || query?._id;
    const { data, error } = await supabase.from(table).select("*").eq("id", id).single();
    if (error) throw error;
    return data;
}

async function handleReqInsert(table: string, data: any) {
    // Map _id to id if necessary
    if (data._id) {
        data.id = data._id;
        delete data._id;
    }
    const { data: inserted, error } = await supabase.from(table).insert([data]).select().single();
    if (error) throw error;
    return inserted;
}

async function handleReqUpdate(table: string, data: any) {
    const id = data.id || data._id;
    delete data._id;
    const { data: updated, error } = await supabase.from(table).update(data).eq("id", id).select().single();
    if (error) throw error;
    return updated;
}

async function handleReqDelete(table: string, query: any) {
    const id = typeof query === 'string' ? query : query?.id || query?._id;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;
    return { result: true };
}

async function handleCustomMethod(method: string, payload: any) {
    // Map custom methods like 'login' to Supabase operations
    if (method === 'login') {
        // This is handled by Supabase Auth normally, 
        // but for compatibility we might return basic profile data
        return { _id: "dummy", name: "User" };
    }
    return { error: `Method ${method} not implemented` };
}
