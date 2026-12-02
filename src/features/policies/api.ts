import { api } from "@/shared/api/client";
import type { PolicyResponse } from "./types";

export async function getPolicy(slug: string, signal: AbortSignal) {
  const { data } = await api.get<PolicyResponse>(`/api/policies/${encodeURIComponent(slug)}`, { signal });
  return data;
}
