'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, api } from '@/lib/api';
import { DEFAULT_ROOM, normalizeItem, normalizeRoom } from '@/lib/layoutApi';
import {
  addCatalogItem,
  commitHistory,
  deleteItemCascade,
  documentSignature,
  initialHistory,
  newItemId,
  patchItem,
  patchRoom,
  publishPayload,
  redoHistory,
  undoHistory,
  validateRoomEditorDocument,
  type History,
  type RoomEditorDocument,
} from '@/lib/roomEditor';
import type {
  AdminLayoutDraftResponse,
  AdminPublishResponse,
  LayoutProblem,
  SaveAdminLayoutDraftResponse,
} from '@/types/layout';
import type { Catalog, Item, ItemTypeDef, Room } from '@/types/table';

export interface RoomEditorFailure {
  message: string;
  status: number;
  problems: Array<LayoutProblem | string>;
  blockingBookings: Array<{
    itemId: string;
    itemName: string;
    bookingId: string;
    guestName: string;
    date: string;
    startTime: string;
    endTime: string;
  }>;
  changedByOther: boolean;
}

export function normalizeDocument(value: unknown): RoomEditorDocument {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('The admin layout response is missing its item list.');
  }
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.items)) throw new Error('The admin layout response is missing its item list.');
  return {
    room: data.room === null ? { ...DEFAULT_ROOM } : normalizeRoom(data.room),
    items: data.items.map(normalizeItem).map((item) =>
      item.typeKey === 'horn-chair-table' ? { ...item, shape: 'rect' } : item,
    ),
  };
}

function withPublishedStatuses(items: Item[], published: Item[]): Item[] {
  const statuses = new Map(published.map((item) => [item.id, item.status]));
  return items.map((item) => ({
    ...item,
    ...(statuses.has(item.id) ? { status: statuses.get(item.id) } : {}),
  }));
}

function failureFrom(error: unknown): RoomEditorFailure {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      status: error.status,
      problems: error.problems ?? [],
      blockingBookings: error.blockingBookings ?? [],
      changedByOther: error.status === 409 && /changed by someone else/i.test(error.message),
    };
  }
  return {
    message: error instanceof Error ? error.message : 'The layout request failed.',
    status: 0,
    problems: [],
    blockingBookings: [],
    changedByOther: false,
  };
}

export function useRoomEditor(
  initial: AdminLayoutDraftResponse,
  catalog: Catalog,
  onPublished?: (warnings: string[]) => void,
) {
  const initialBase = useMemo(() => normalizeDocument(initial.published), [initial.published]);
  const [base, setBase] = useState(initialBase);
  const restored = useMemo(() => {
    if (!initial.draft || initial.draft.base_version !== initial.version) return null;
    const document = normalizeDocument(initial.draft.data);
    return { ...document, items: withPublishedStatuses(document.items, initialBase.items) };
  }, [initialBase.items, initial.draft, initial.version]);
  const start = useMemo(() => restored ?? initialBase, [initialBase, restored]);
  const [history, setHistory] = useState<History<RoomEditorDocument>>(() => initialHistory(start));
  const [version, setVersion] = useState(initial.version);
  const [publishedIds, setPublishedIds] = useState(() => new Set(initialBase.items.map((item) => item.id)));
  const [savedSignature, setSavedSignature] = useState(() => documentSignature(start));
  const [hasServerDraft, setHasServerDraft] = useState(Boolean(initial.draft));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'publish' | 'discard' | null>(null);
  const [failure, setFailure] = useState<RoomEditorFailure | null>(null);
  const [notice, setNotice] = useState<string | null>(
    initial.draft && !restored
      ? 'The saved draft is based on a different published version and was not restored. Save to replace it or discard it.'
      : null,
  );
  const [warnings, setWarnings] = useState<string[]>([]);
  const [publishRevision, setPublishRevision] = useState(0);
  const busyRef = useRef(false);
  const currentRef = useRef(history.present);
  useEffect(() => {
    currentRef.current = history.present;
  }, [history.present]);

  const signature = useMemo(() => documentSignature(history.present), [history.present]);
  const baseSignature = useMemo(() => documentSignature(base), [base]);
  const unsaved = signature !== savedSignature;
  const dirty = signature !== baseSignature;
  const items = history.present.items;
  const selected = items.find((item) => item.id === selectedId) ?? null;
  const problems = useMemo(
    () => validateRoomEditorDocument(history.present, catalog),
    [history.present, catalog],
  );
  const problemsByItem = useMemo(() => {
    const result = new Map<string, LayoutProblem[]>();
    for (const problem of problems) {
      result.set(problem.itemId, [...(result.get(problem.itemId) ?? []), problem]);
    }
    return result;
  }, [problems]);

  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  const commit = useCallback((next: RoomEditorDocument) => {
    if (busyRef.current) return;
    if (documentSignature(next) === documentSignature(currentRef.current)) return;
    currentRef.current = next;
    setHistory((state) => commitHistory(state, next));
    setFailure(null);
    setWarnings([]);
  }, []);

  const select = useCallback((id: string | null) => setSelectedId(id), []);

  const updateItem = useCallback((id: string, patch: Partial<Item>) => {
    commit(patchItem(currentRef.current, id, patch, catalog));
  }, [catalog, commit]);

  const moveItem = useCallback((id: string, posX: number, posZ: number) => {
    const item = currentRef.current.items.find((candidate) => candidate.id === id);
    if (!item || item.parentId) return;
    updateItem(id, { posX, posZ });
  }, [updateItem]);

  const updateRoom = useCallback((patch: Partial<Room>) => {
    commit(patchRoom(currentRef.current, patch));
  }, [commit]);

  const updateAvailability = useCallback((id: string, status: Item['status']) => {
    if (busyRef.current) return;
    if (!status) return;
    const updateStatus = (document: RoomEditorDocument): RoomEditorDocument => ({
      ...document,
      items: document.items.map((item) => item.id === id ? { ...item, status } : item),
    });
    currentRef.current = updateStatus(currentRef.current);
    setHistory((state) => ({
      present: updateStatus(state.present),
      past: state.past.map(updateStatus),
      future: state.future.map(updateStatus),
    }));
    setBase((current) => updateStatus(current));
  }, []);

  const addItem = useCallback((definition: ItemTypeDef, position?: { posX: number; posZ: number }) => {
    if (busyRef.current) return null;
    if (definition.typeKey === 'waiter' && currentRef.current.items.some((item) => item.typeKey === 'waiter')) {
      return null;
    }
    let next = addCatalogItem(currentRef.current, definition, newItemId());
    const added = next.items[next.items.length - 1]!;
    if (position) {
      next = patchItem(next, added.id, position, catalog);
    } else {
      const step = 1;
      const candidates = [{ x: 0, z: 0 }];
      for (let radius = 1; radius <= 12; radius += 1) {
        for (let x = -radius; x <= radius; x += 1) {
          candidates.push({ x: x * step, z: -radius * step }, { x: x * step, z: radius * step });
        }
        for (let z = -radius + 1; z < radius; z += 1) {
          candidates.push({ x: -radius * step, z: z * step }, { x: radius * step, z: z * step });
        }
      }
      const free = candidates.find(({ x, z }) => {
        const candidate = patchItem(next, added.id, { posX: x, posZ: z }, catalog);
        return validateRoomEditorDocument(candidate, catalog).every((problem) => problem.itemId !== added.id);
      });
      if (free) next = patchItem(next, added.id, { posX: free.x, posZ: free.z }, catalog);
    }
    commit(next);
    setSelectedId(added.id);
    setNotice(null);
    return added.id;
  }, [catalog, commit]);

  const deleteItem = useCallback((id: string) => {
    if (busyRef.current) return;
    const item = currentRef.current.items.find((candidate) => candidate.id === id);
    if (!item || item.parentId) return;
    commit(deleteItemCascade(currentRef.current, id));
    setSelectedId(null);
  }, [commit]);

  const undo = useCallback(() => {
    if (busyRef.current) return;
    setHistory((state) => {
      const next = undoHistory(state);
      currentRef.current = next.present;
      if (!next.present.items.some((item) => item.id === selectedId)) setSelectedId(null);
      return next;
    });
    setFailure(null);
  }, [selectedId]);

  const redo = useCallback(() => {
    if (busyRef.current) return;
    setHistory((state) => {
      const next = redoHistory(state);
      currentRef.current = next.present;
      if (!next.present.items.some((item) => item.id === selectedId)) setSelectedId(null);
      return next;
    });
    setFailure(null);
  }, [selectedId]);

  const applyServerDocument = useCallback((document: RoomEditorDocument, saved: boolean) => {
    currentRef.current = document;
    setHistory((state) => ({ ...state, present: document }));
    if (saved) setSavedSignature(documentSignature(document));
  }, []);

  const save = useCallback(async (source = currentRef.current): Promise<RoomEditorDocument | null> => {
    if (busyRef.current) return null;
    busyRef.current = true;
    setBusy('save');
    setFailure(null);
    setNotice(null);
    try {
      if (documentSignature(source) === baseSignature) {
        await api('/admin/layout/draft', { method: 'DELETE' });
        setHasServerDraft(false);
        setSavedSignature(baseSignature);
        if (documentSignature(currentRef.current) === documentSignature(source)) {
          applyServerDocument(source, true);
        }
        return source;
      }
      const payload = publishPayload(source, version);
      const response = await api<SaveAdminLayoutDraftResponse>('/admin/layout/draft', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const document = normalizeDocument(response.data);
      const withStatuses = {
        ...document,
        items: withPublishedStatuses(document.items, base.items),
      };
      setHasServerDraft(true);
      setVersion(response.base_version);
      if (documentSignature(currentRef.current) === documentSignature(source)) {
        applyServerDocument(withStatuses, true);
      } else {
        setSavedSignature(documentSignature(withStatuses));
      }
      return withStatuses;
    } catch (error) {
      setFailure(failureFrom(error));
      return null;
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [applyServerDocument, base.items, baseSignature, version]);

  const publish = useCallback(async () => {
    if (busyRef.current) return;
    const before = currentRef.current;
    const localProblems = validateRoomEditorDocument(before, catalog);
    if (localProblems.length) {
      setFailure({
        message: 'Fix the listed layout problems before publishing.',
        status: 400,
        problems: localProblems,
        blockingBookings: [],
        changedByOther: false,
      });
      return;
    }
    busyRef.current = true;
    setBusy('publish');
    setFailure(null);
    setWarnings([]);
    setNotice(null);
    try {
      const body = publishPayload(before, version);
      const saved = await api<SaveAdminLayoutDraftResponse>('/admin/layout/draft', {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      const savedDocument = normalizeDocument(saved.data);
      const withStatuses = {
        ...savedDocument,
        items: withPublishedStatuses(savedDocument.items, base.items),
      };
      const serverProblems = validateRoomEditorDocument(withStatuses, catalog);
      if (serverProblems.length) {
        applyServerDocument(withStatuses, true);
        setHasServerDraft(true);
        setFailure({
          message: 'The server-added items need attention before publishing.',
          status: 400,
          problems: serverProblems,
          blockingBookings: [],
          changedByOther: false,
        });
        return;
      }
      applyServerDocument(withStatuses, true);
      setVersion(saved.base_version);
      const publishBody = publishPayload(withStatuses, saved.base_version);
      const response = await api<AdminPublishResponse>('/admin/layout/publish', {
        method: 'POST',
        body: JSON.stringify(publishBody),
      });
      const publishedDocument = normalizeDocument(response);
      const next = {
        ...publishedDocument,
        items: withPublishedStatuses(publishedDocument.items, response.items),
      };
      currentRef.current = next;
      setHistory(initialHistory(next));
      setSavedSignature(documentSignature(next));
      setBase(next);
      setVersion(response.version);
      setPublishedIds(new Set(next.items.map((item) => item.id)));
      setPublishRevision((revision) => revision + 1);
      setSelectedId(null);
      setWarnings(response.warnings ?? []);
      onPublished?.(response.warnings ?? []);
      setNotice(response.changed ? 'Layout published. The published layout is now live.' : 'The layout already matched the published version.');
      try {
        await api('/admin/layout/draft', { method: 'DELETE' });
        setHasServerDraft(false);
      } catch (error) {
        setFailure({
          ...failureFrom(error),
          message: `Published successfully, but the saved draft could not be cleared: ${error instanceof Error ? error.message : 'request failed'}`,
        });
      }
    } catch (error) {
      setFailure(failureFrom(error));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [applyServerDocument, base.items, catalog, onPublished, version]);

  const discard = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy('discard');
    setFailure(null);
    try {
      await api('/admin/layout/draft', { method: 'DELETE' });
      currentRef.current = base;
      setHistory(initialHistory(base));
      setSavedSignature(baseSignature);
      setHasServerDraft(false);
      setSelectedId(null);
      setNotice('Draft discarded. The published room and items are restored.');
      setWarnings([]);
    } catch (error) {
      setFailure(failureFrom(error));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [base, baseSignature]);

  return {
    room: history.present.room,
    items,
    selected,
    selectedId,
    select,
    updateItem,
    moveItem,
    updateRoom,
    updateAvailability,
    addItem,
    deleteItem,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    dirty,
    unsaved,
    hasServerDraft,
    busy,
    version,
    publishedIds,
    publishRevision,
    problems,
    problemsByItem,
    failure,
    notice,
    setNotice,
    warnings,
    save,
    publish,
    discard,
  };
}
