import type { Item, Room } from './table';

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
  room?: Room;
  items?: Item[];
  warnings?: string[];
}

/** One reason the server refused a unified item layout (400). */
export interface LayoutProblem {
  itemId: string;
  itemName: string;
  issue: string;
}

export type LayoutWarning = string;

export interface BlockingBooking {
  itemId: string;
  itemName: string;
  bookingId: string;
  guestName: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface LayoutValidationResponse {
  message: string;
  problems: Array<LayoutProblem | string>;
}

export interface PublishConflictResponse {
  message: string;
  blockingBookings: BlockingBooking[];
}

export interface BookingConflictResponse {
  message: string;
  conflictingItemIds: string[];
}

export interface UnifiedLayoutDocument {
  base_version: string;
  room: Room;
  items: Item[];
}
