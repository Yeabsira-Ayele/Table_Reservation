import type { WaiterProps, WaiterRoutePoint } from '@/types/table';

export const DEFAULT_WAITER_PROPS: WaiterProps = {
  behavior: 'stand',
  speed: 0.9,
  wanderRadius: 3,
  route: [],
};

export function waitressPatrolRouteAtZ(z: number): WaiterRoutePoint[] {
  return [
    { x: 0.56, z, pause: 0 },
    { x: 4, z, pause: 0 },
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function numberValue(value: unknown, fallback: number, label: string): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`The waitress has an invalid ${label}.`);
  }
  return value;
}

export function readWaiterProps(value: unknown): WaiterProps {
  if (value === undefined || value === null) return { ...DEFAULT_WAITER_PROPS };
  if (!isRecord(value)) throw new Error('The waitress properties must be an object.');

  const behavior = value.behavior ?? DEFAULT_WAITER_PROPS.behavior;
  if (behavior !== 'stand' && behavior !== 'wander' && behavior !== 'patrol') {
    throw new Error('The waitress has an invalid behavior.');
  }
  const routeValue = value.route ?? DEFAULT_WAITER_PROPS.route;
  if (!Array.isArray(routeValue)) throw new Error('The waitress route must be a list.');
  const route: WaiterRoutePoint[] = routeValue.map((point, index) => {
    if (!isRecord(point)) throw new Error(`Waitress route point ${index + 1} must be an object.`);
    const { x, z, pause } = point;
    if (
      typeof x !== 'number' || !Number.isFinite(x) ||
      typeof z !== 'number' || !Number.isFinite(z) ||
      typeof pause !== 'number' || !Number.isFinite(pause) || pause < 0
    ) {
      throw new Error(`Waitress route point ${index + 1} has invalid coordinates or pause.`);
    }
    return { x, z, pause };
  });

  return {
    behavior,
    speed: numberValue(value.speed, DEFAULT_WAITER_PROPS.speed, 'speed'),
    wanderRadius: numberValue(value.wanderRadius, DEFAULT_WAITER_PROPS.wanderRadius, 'wander radius'),
    route,
  };
}
