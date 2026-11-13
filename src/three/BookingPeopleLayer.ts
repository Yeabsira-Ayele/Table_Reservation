import * as THREE from 'three';
import { disposeModelResources } from './disposeModelResources';
import { buildSeatedPerson } from './components/seatedPerson';

interface SeatAnchor extends THREE.Group {
  userData: THREE.Group['userData'] & {
    bookingSeatAnchor?: boolean;
    itemId?: string;
    seatIndex?: number;
    seatHeight?: number;
    sofa?: boolean;
    sofaWidth?: number;
    sofaDepth?: number;
  };
}

interface SeatedPerson {
  group: THREE.Group;
  update: (timeSeconds: number) => void;
}

export class BookingPeopleLayer {
  readonly group = new THREE.Group();
  private readonly anchorsByItem = new Map<string, SeatAnchor[]>();
  private readonly peopleByItem = new Map<string, Map<number, SeatedPerson>>();
  private readonly previousCounts = new Map<string, number>();
  private elapsedSeconds = 0;

  get hasPeople(): boolean {
    return this.group.children.length > 0;
  }

  constructor(environment: THREE.Group) {
    this.group.name = 'booking-people-layer';
    environment.traverse((object) => {
      if (!(object instanceof THREE.Group) || !object.userData.bookingSeatAnchor) return;
      const itemId = object.userData.itemId;
      if (typeof itemId !== 'string') return;
      const anchors = this.anchorsByItem.get(itemId) ?? [];
      anchors.push(object as SeatAnchor);
      this.anchorsByItem.set(itemId, anchors);
    });
    for (const anchors of this.anchorsByItem.values()) {
      anchors.sort((left, right) => (left.userData.seatIndex ?? 0) - (right.userData.seatIndex ?? 0));
    }
  }

  update(counts: Readonly<Record<string, number>>): void {
    const itemIds = new Set([...this.anchorsByItem.keys(), ...this.previousCounts.keys()]);
    for (const itemId of itemIds) {
      const anchors = this.anchorsByItem.get(itemId) ?? [];
      const requestedCount = counts[itemId] ?? 0;
      const count = Math.min(
        anchors.length,
        Math.max(0, Math.floor(Number.isFinite(requestedCount) ? requestedCount : 0)),
      );
      if (this.previousCounts.get(itemId) === count) continue;

      const sofa = anchors[0]?.userData.sofa === true;
      if (sofa) this.positionSofaAnchors(anchors, count);
      const people = this.peopleByItem.get(itemId) ?? new Map<number, SeatedPerson>();
      for (let seatIndex = 0; seatIndex < anchors.length; seatIndex += 1) {
        const anchor = anchors[seatIndex]!;
        const existing = people.get(seatIndex);
        if (seatIndex >= count) {
          if (existing) {
            this.group.remove(existing.group);
            disposeModelResources(existing.group);
            people.delete(seatIndex);
          }
          continue;
        }
        if (existing) {
          if (sofa) this.positionPerson(existing.group, anchor);
          continue;
        }
        const person = buildSeatedPerson({
          seatHeight: anchor.userData.seatHeight,
        });
        person.group.userData.seatedPerson = true;
        this.positionPerson(person.group, anchor);
        this.group.add(person.group);
        people.set(seatIndex, person);
      }
      if (people.size > 0) this.peopleByItem.set(itemId, people);
      else this.peopleByItem.delete(itemId);
      this.previousCounts.set(itemId, count);
    }
  }

  updateAnimations(deltaSeconds: number): void {
    this.elapsedSeconds += deltaSeconds;
    for (const people of this.peopleByItem.values()) {
      for (const person of people.values()) person.update(this.elapsedSeconds);
    }
  }

  dispose(): void {
    disposeModelResources(this.group);
    this.group.clear();
    this.peopleByItem.clear();
    this.previousCounts.clear();
  }

  private positionSofaAnchors(anchors: SeatAnchor[], count: number): void {
    const width = anchors[0]?.userData.sofaWidth ?? 0;
    const depth = anchors[0]?.userData.sofaDepth ?? 0;
    const spacing = count > 1 ? Math.min(0.85, (width * 0.72) / (count - 1)) : 0;
    for (let index = 0; index < anchors.length; index += 1) {
      anchors[index]!.position.set(
        count > 0 && index < count ? (index - (count - 1) / 2) * spacing : 0,
        0,
        depth * 0.08,
      );
    }
  }

  private positionPerson(person: THREE.Group, anchor: SeatAnchor): void {
    anchor.updateWorldMatrix(true, false);
    person.updateMatrix();
    const worldMatrix = new THREE.Matrix4().multiplyMatrices(anchor.matrixWorld, person.matrix);
    worldMatrix.decompose(person.position, person.quaternion, person.scale);
    person.updateMatrix();
  }
}
