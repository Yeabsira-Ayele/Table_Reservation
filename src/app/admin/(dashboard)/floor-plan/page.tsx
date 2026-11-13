import type { Metadata } from 'next';
import { FloorPlanView } from '@/components/admin/FloorPlanView';
import { CatalogProvider } from '@/providers/CatalogProvider';
import { RoomEditorProvider } from '@/providers/RoomEditorProvider';

export const instant = false;
export const metadata: Metadata = { title: 'Floor plan · Admin' };

export default function FloorPlanPage() {
  return (
    <CatalogProvider>
      <RoomEditorProvider>
        <FloorPlanView />
      </RoomEditorProvider>
    </CatalogProvider>
  );
}
