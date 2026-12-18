import { GRADES, type GradeId } from '../data/grades';

type GradeListener = (gradeId: GradeId, gradeIndex: number, direction: 1 | -1) => void;

class ShowcaseStore {
  private activeIndex = 0;
  private lastDirection: 1 | -1 = 1;
  private listeners = new Set<GradeListener>();

  getActiveIndex(): number {
    return this.activeIndex;
  }

  getActiveGradeId(): GradeId {
    return GRADES[this.activeIndex].id;
  }

  setGradeByIndex(nextIndex: number, explicitDir?: 1 | -1): void {
    const normalized = ((nextIndex % GRADES.length) + GRADES.length) % GRADES.length;
    if (normalized === this.activeIndex) {
      return;
    }
    this.lastDirection = explicitDir ?? (normalized > this.activeIndex ? 1 : -1);
    this.activeIndex = normalized;
    this.notify();
  }

  setGradeById(gradeId: GradeId): void {
    const idx = GRADES.findIndex((g) => g.id === gradeId);
    if (idx >= 0) {
      this.setGradeByIndex(idx);
    }
  }

  stepGrade(delta: number): void {
    this.setGradeByIndex(this.activeIndex + delta, delta >= 0 ? 1 : -1);
  }

  subscribe(listener: GradeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const id = GRADES[this.activeIndex].id;
    this.listeners.forEach((listener) => listener(id, this.activeIndex, this.lastDirection));
  }
}

export const store = new ShowcaseStore();
