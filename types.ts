export enum AppMode {
  TREE = 0,
  EXPLODE = 1,
  TEXT = 2,
}

export interface ParticleData {
  id: number;
  // Position targets for different modes
  treePos: [number, number, number];
  textPos: [number, number, number];
  explodePos: [number, number, number];
  // Attributes
  color: string;
  shape: 'sphere' | 'cube';
  scale: number;
  rotationSpeed: [number, number, number];
}

export const CHRISTMAS_COLORS = [
  '#FFD700', // Gold
  '#C5A000', // Darker Gold
  '#FF0000', // Red
  '#8B0000', // Dark Red
  '#006400', // Dark Green
  '#228B22', // Forest Green
  '#FFFFFF', // White (Sparkle)
];
