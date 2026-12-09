
import type { HistoryItem } from "../types";
import { supabase } from "../lib/supabase";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function getScanHistory(
  limit: number = 50
): Promise<HistoryItem[]> {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    throw new Error("Unable to retrieve login session.");
  }

  if (!session?.access_token) {
    throw new Error("Please sign in to view scan history.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/history?limit=${limit}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Unable to load scan history."
    );
  }

  return data.history as HistoryItem[];
}
