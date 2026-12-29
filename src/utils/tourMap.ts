export const MAP_WIDTH = 800
export const MAP_HEIGHT = 400

const BOUNDS = { north: 44.9595, south: 44.9315, west: -93.1555, east: -93.0765 }

/** Simple linear projection; fine at this scale. */
export function project(lat: number, lng: number): { x: number; y: number } {
  return {
    x: ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * MAP_WIDTH,
    y: ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * MAP_HEIGHT,
  }
}

/** Hand-placed centre line of the Mississippi through downtown, west to east. Approximate. */
export const RIVER: [number, number][] = [
  [44.9295, -93.113],
  [44.9338, -93.1055],
  [44.9372, -93.0985],
  [44.9398, -93.0925],
  [44.9425, -93.0878],
  [44.9446, -93.0825],
  [44.9455, -93.0745],
]
