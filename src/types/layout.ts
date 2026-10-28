// Shapes of the /admin/layout API (see layout.dto.ts and layout.service.ts in the backend).

/** One table as the backend expects it, for both PUT /draft and POST /publish. */
export interface LayoutTablePayload {
  table_id: number | null; // null = a new table
  client_id: string; // the editor's own key ("t12" / "n3"), echoed back in problems
  name: string;
  category: string; // for_2 | for_4 | group
  shape: "rect" | "round";
  seating_capacity: number;
  width: number | null;
  depth: number | null;
  radius: number | null;
  pos_x: number;
  pos_z: number;
  rotation: number; // whole degrees
}

export interface LayoutPayload {
  base_version: string; // the published version this edit started from
  tables: LayoutTablePayload[];
  removed: number[];
}

/** GET /admin/layout/draft */
export interface DraftResponse {
  version: string; // version of the layout customers see right now
  draft: {
    base_version: string;
    data: { tables: LayoutTablePayload[]; removed: number[] };
    updated_at: string;
  } | null;
}

export type ServerDraft = NonNullable<DraftResponse["draft"]>;

/** PUT /admin/layout/draft */
export interface SaveDraftResponse {
  base_version: string;
  updated_at: string;
}

/** POST /admin/layout/publish */
export interface PublishResponse {
  changed: boolean;
  version: string;
  summary?: { added: number[]; moved: number[]; retired: number[]; deleted: number[] };
}

/** One reason the server refused a layout (400). */
export interface LayoutProblem {
  table_id: number | null;
  client_id: string | null;
  name: string;
  problem: string;
}

/** A booking that blocks removing a table (409). */
export interface BlockingBooking {
  table_id: number;
  table_name: string;
  date: string;
  start_time: string;
  end_time: string;
  guest: string;
  status: string;
}
