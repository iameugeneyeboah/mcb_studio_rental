
export interface Package {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  desc: string;
}

export interface Addon {
  id: string;
  name: string;
  price: number;
}

export type AddonState = Record<string, number>;

export interface TimeSlot {
  start: Date;
  end: Date;
}

export type WorkingHours = Record<number, [number, number]>;

export interface BlackoutRange {
  start: string;
  end: string;
}

export interface ShootIdea {
  title: string;
  concept: string;
  lighting: string;
  posing: string;
  props: string[];
}
