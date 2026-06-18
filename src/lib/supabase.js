import { createClient } from "@supabase/supabase-js";

const DEFAULT_URL = "https://mzwtopynefadhqmdmmjl.supabase.co";
const DEFAULT_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16d3RvcHluZWZhZGhxbWRtbWpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5NDgwMjcsImV4cCI6MjA5MjUyNDAyN30.uRLWcZMWLg_GLydshQ9qdUJUiK_TeyWmncGPtdjmJB4";

function envTrim(value) {
  return typeof value === "string" ? value.trim() : "";
}

export const supabaseUrl = envTrim(import.meta.env.VITE_SUPABASE_URL) || DEFAULT_URL;
export const supabaseKey = envTrim(import.meta.env.VITE_SUPABASE_ANON_KEY) || DEFAULT_KEY;

/** Project mới dùng tu/power thay cap/mc/p */
export const usesTuPowerSchema = supabaseUrl.includes("hzbqxdiayvepvbefrrev");

if (import.meta.env.DEV) {
  console.info("[IsoFind] Supabase:", supabaseUrl, usesTuPowerSchema ? "(tu/power)" : "(cap/mc/p)");
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
