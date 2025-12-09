import * as THREE from 'three';
import { ParticleData, CHRISTMAS_COLORS } from '../types';

const COUNT = 1800; // Total particles

// Helper to map 2D text to 3D points
const createTextPoints = (text: string, count: number): [number, number, number][] => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return Array(count).fill([0, 0, 0]);

  canvas.width = 1000;
  canvas.height = 300;
  
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.font = 'bold 120px "Playfair Display", serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const validPixels: [number, number][] = [];

  for (let y = 0; y < canvas.height; y += 4) { // stride for performance
    for (let x = 0; x < canvas.width; x += 4) {
      const alpha = imageData.data[(y * canvas.width + x) * 4]; // Check Red channel or Alpha
      if (alpha > 128) {
        validPixels.push([x, y]);
      }
    }
  }

  const points: [number, number, number][] = [];
  if (validPixels.length === 0) return Array(count).fill([0, 0, 0]);

  for (let i = 0; i < count; i++) {
    const pixel = validPixels[Math.floor(Math.random() * validPixels.length)];
    // Normalize to -10 to 10 range
    const x = (pixel[0] / canvas.width - 0.5) * 20;
    const y = -(pixel[1] / canvas.height - 0.5) * 6; // Flip Y
    const z = (Math.random() - 0.5) * 1; // Slight depth
    points.push([x, y, z]);
  }

  return points;
};

export const generateParticles = (): ParticleData[] => {
  const textPoints = createTextPoints("MERRY CHRISTMAS", COUNT);
  
  return Array.from({ length: COUNT }).map((_, i) => {
    // 1. Tree Formation (Spiral Cone)
    const angle = i * 0.15;
    const height = (i / COUNT) * 15 - 7.5; // -7.5 to 7.5
    const radius = (1 - (i / COUNT)) * 5; // Wide bottom, narrow top
    const treeX = radius * Math.cos(angle);
    const treeZ = radius * Math.sin(angle);
    const treeY = height;

    // 2. Explosion Formation (Random Sphere)
    const phi = Math.acos(-1 + (2 * i) / COUNT);
    const theta = Math.sqrt(COUNT * Math.PI) * phi;
    const r = 10 + Math.random() * 5;
    const expX = r * Math.cos(theta) * Math.sin(phi);
    const expY = r * Math.sin(theta) * Math.sin(phi);
    const expZ = r * Math.cos(phi);

    // 3. Properties
    const isCube = Math.random() > 0.6; // 40% cubes
    let color;
    
    if (isCube) {
        // Cubes: Gold and Green
        const palette = [CHRISTMAS_COLORS[0], CHRISTMAS_COLORS[1], CHRISTMAS_COLORS[4], CHRISTMAS_COLORS[5]];
        color = palette[Math.floor(Math.random() * palette.length)];
    } else {
        // Spheres: Gold and Red
        const palette = [CHRISTMAS_COLORS[0], CHRISTMAS_COLORS[1], CHRISTMAS_COLORS[2], CHRISTMAS_COLORS[3], CHRISTMAS_COLORS[6]];
        color = palette[Math.floor(Math.random() * palette.length)];
    }

    return {
      id: i,
      treePos: [treeX, treeY, treeZ],
      explodePos: [expX, expY, expZ],
      textPos: textPoints[i] || [0,0,0],
      color: color,
      shape: isCube ? 'cube' : 'sphere',
      scale: 0.15 + Math.random() * 0.25,
      rotationSpeed: [Math.random() * 0.02, Math.random() * 0.02, Math.random() * 0.02]
    };
  });
};
