import { describe, expect, it } from 'vitest';
import { normalizeDocument } from './useRoomEditor';

describe('normalizeDocument', () => {
  it('normalizes a sample admin draft response', () => {
    const draftResponse = {
      version: '3',
      draft: {
        base_version: '3',
        data: {
          room: {
            id: 'main',
            floorWidth: 20,
            floorDepth: 23,
            floorFinish: 'oak',
            wallHeight: 3,
            wallThickness: 0.2,
            wallFinish: 'white',
            wallsHidden: false,
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
          items: [
            {
              id: '10000000-0000-4000-8000-000000000001',
              typeKey: 'table-2',
              category: 'SEATING',
              name: 'Dining table',
              parentId: null,
              posX: 0,
              posZ: 0,
              elevation: 0,
              rotation: 0,
              width: 0.9,
              depth: 0.9,
              height: 0.75,
              chairCount: 2,
              shape: 'rect',
            },
          ],
        },
        updated_at: '2026-01-01T00:00:00.000Z',
      },
      published: { room: null, items: [] },
    };

    expect(() => normalizeDocument(draftResponse.draft.data)).not.toThrow();
    expect(normalizeDocument(draftResponse.draft.data).items[0]).toMatchObject({
      id: '10000000-0000-4000-8000-000000000001',
      name: 'Dining table',
      variant: null,
      color: null,
      shape: 'rect',
      zoneId: null,
    });

    const roundHornChairTable = {
      ...draftResponse.draft.data,
      items: draftResponse.draft.data.items.map((item) => ({
        ...item,
        typeKey: 'horn-chair-table',
        shape: 'round',
      })),
    };
    expect(normalizeDocument(roundHornChairTable).items[0]?.shape).toBe('rect');
  });
});
