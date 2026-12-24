import { api } from "./api";
import type { AdminReportsResponse, ReportPreset } from "@/types/reports";

export function getAdminReports(params: {
  preset: ReportPreset;
  from?: string;
  to?: string;
}): Promise<AdminReportsResponse> {
  const q = new URLSearchParams();
  q.set("preset", params.preset);
  if (params.preset === "custom") {
    if (params.from) q.set("from", params.from);
    if (params.to) q.set("to", params.to);
  }
  return api(`/admin/reports?${q.toString()}`);
}
