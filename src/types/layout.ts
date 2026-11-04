import type { Item, Room } from "./table";

export interface LayoutProblem {
  itemId: string;
  itemName: string;
  issue: string;
}

export interface AdminLayoutData {
  room: Room | null;
  items: Item[];
}

export interface AdminLayoutDraftResponse {
  version: string;
  draft: {
    base_version: string;
    data: AdminLayoutData;
    updated_at: string;
  } | null;
  published: AdminLayoutData;
}

export interface SaveAdminLayoutDraftResponse {
  base_version: string;
  data: AdminLayoutData;
  updated_at: string;
}

export interface AdminPublishResponse extends AdminLayoutData {
  changed: boolean;
  version: string;
  warnings?: string[];
}
