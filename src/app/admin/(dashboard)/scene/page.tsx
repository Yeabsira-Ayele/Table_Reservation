import type { Metadata } from 'next';
import { SceneView } from '@/components/admin/SceneView';

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export const metadata: Metadata = { title: '3D scene · Admin' };

export default function ScenePage() {
  return (
    <>
      <h1 className="mb-2 font-serif text-2xl font-semibold">3D scene</h1>
      <p className="mb-6 text-muted-foreground">Move, turn, resize or hide anything: the bar, toilet, kitchen, tables and chairs, plus extra sofas, TVs and plants you add. Changes appear straight away. Decor and parts save automatically; tables are a draft until you publish them.</p>
      {/* The dashboard column is narrow (max-w-5xl); the editor needs more room. */}
      <div className="relative left-1/2 w-[min(96vw,92rem)] -translate-x-1/2">
        <SceneView />
      </div>
    </>
  );
}
