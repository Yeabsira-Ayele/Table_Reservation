import type { Item } from '@/types/table';
import type { LayoutProblem } from '@/types/layout';

export function readableLayoutProblem(problem: LayoutProblem, items: readonly Item[]): string {
  if (problem.issue === 'outside_floor') return 'Item is outside the floor bounds.';
  if (problem.issue.startsWith('overlaps:')) {
    const otherId = problem.issue.slice('overlaps:'.length);
    const other = items.find((item) => item.id === otherId);
    return `Overlaps ${other?.name ?? otherId}.`;
  }
  return problem.issue.replaceAll('_', ' ');
}
