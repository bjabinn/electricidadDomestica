import { Pos3 } from './electrical';

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);

/**
 * Proyección isométrica de un punto 3D de la sala a coordenadas de pantalla (2D).
 * x crece hacia la pared derecha, z hacia la pared izquierda, y hacia el techo.
 */
export function project(p: Pos3, origin: { x: number; y: number }): { x: number; y: number } {
  return {
    x: origin.x + (p.x - p.z) * COS30,
    y: origin.y + (p.x + p.z) * SIN30 - p.y,
  };
}

export function projectAll(points: Pos3[], origin: { x: number; y: number }): string {
  return points.map((p) => project(p, origin)).map(({ x, y }) => `${x},${y}`).join(' ');
}

export function pathD(points: Pos3[], origin: { x: number; y: number }): string {
  return points
    .map((p) => project(p, origin))
    .map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x},${y}`)
    .join(' ');
}
