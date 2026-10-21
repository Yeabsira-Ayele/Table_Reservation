import type { ViewMode } from '@/lib/types';

const btn =
  'cursor-pointer rounded-lg border px-3 py-[7px] text-[14px] transition-colors hover:border-primary';

interface Props {
  view: ViewMode;
  onViewChange: (v: ViewMode) => void;
}

export default function Header({ view, onViewChange }: Props) {
  return (
    <header className="flex h-[76px] items-center gap-3.5 border-b border-border bg-card px-[22px]">
      <div className="grid h-[42px] w-[42px] place-items-center rounded-full text-[28px]">🫒</div>
      <div>
        <h1 className="m-0 font-serif text-[23px] font-semibold tracking-[.3px]">The Olive Branch</h1>
        <small className="block font-sans text-[11px] text-mut">Restaurant &amp; Bar</small>
      </div>
      <div className="ml-auto flex gap-1.5">
        <button
          className={`${btn} ${view === '3d' ? 'border-primary bg-primary text-primary-foreground' : 'border-line bg-soft text-foreground'}`}
          onClick={() => onViewChange('3d')}
        >
          3D View
        </button>
        <button
          className={`${btn} ${view === 'plan' ? 'border-primary bg-primary text-primary-foreground' : 'border-line bg-soft text-foreground'}`}
          onClick={() => onViewChange('plan')}
        >
          Floor Plan
        </button>
      </div>
    </header>
  );
}