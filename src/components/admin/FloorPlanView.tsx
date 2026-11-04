'use client';

import { LayoutEditor } from './LayoutEditor';
import { useRoomEditorContext } from '@/providers/RoomEditorProvider';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';

export function FloorPlanView() {
  const { editor } = useRoomEditorContext();
  useUnsavedChangesGuard(Boolean(editor?.unsaved), 'The floor plan has unsaved changes. Leave without saving?');
  return <LayoutEditor view="plan" />;
}
