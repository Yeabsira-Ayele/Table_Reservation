'use client';

import { useEffect, useState } from 'react';
import { loadScene } from '@/lib/sceneApi';
import { EMPTY_LAYOUT, type SceneLayout } from '@/types/scene';

/** The decor layout customers see. Failing to load it just means an empty restaurant, never a broken page. */
export function useSceneLayout(): SceneLayout {
  const [layout, setLayout] = useState<SceneLayout>(EMPTY_LAYOUT);
  useEffect(() => {
    let live = true;
    loadScene()
      .then((s) => live && setLayout(s.layout))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return layout;
}
