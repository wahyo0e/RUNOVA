
export interface RunSession {
  id: string;
  date: string;
  distance: number; // in kilometers
  duration: number; // in seconds
  pointsEarned: number;
  activityType?: ActivityType;
}

export enum ActivityType {
  RUNNING = 'Running',
  WALKING = 'Walking',
  CYCLING = 'Cycling',
  WORKOUT = 'Workout'
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: 'credit' | 'data';
  value: string;
  icon: string;
  color: string;
}

export interface UserStats {
  totalPoints: number;
  totalDistance: number;
  totalRuns: number;
  history: RunSession[];
  connectedDevice?: string | null;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  TRACKER = 'tracker',
  REWARDS = 'rewards',
  DEVICES = 'devices',
  COACH = 'coach'
}
