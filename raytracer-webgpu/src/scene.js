export class Triangle {
  // each triangle has 16 floats
  static FLOATS = 16;

  constructor(v0, v1, v2, color) {
    this.v0 = v0;
    this.v1 = v1;
    this.v2 = v2;
    this.color = color;
  }

  // write the triangle data to a Float32Array at the given offset
  writeTo(data, offset) {
    data.set(this.v0, offset);
    data.set(this.v1, offset + 4);
    data.set(this.v2, offset + 8);
    data.set(this.color, offset + 12);
  }
}

export class Light {
  constructor(position, color) {
    this.position = position;
    this.color = color;
  }

  writeTo(data, offset) {
    data.set(this.position, offset);
    data.set(this.color, offset + 4);
  }
}

// ---------- SCENE DATA ----------

// multiple triangles
const triangles = [
  new Triangle([-4, -2.5, -6], [4, -2.5, -6], [0, 3, -6], [0.85, 0.2, 0.2]),
  new Triangle([-3, -1.5, -4.5], [0.5, -1.5, -4.5], [-1.2, 1.8, -4.5], [0.2, 0.7, 0.3]),
  new Triangle([0.5, -1.0, -3.5], [2.8, -1.0, -3.5], [1.7, 1.2, -3.5], [0.2, 0.35, 0.9]),
  new Triangle([-0.5, -0.4, -2], [0.5, -0.4, -2], [0, 0.5, -2], [0.95, 0.85, 0.2]),
  new Triangle([-2.6, 0.3, -2.2], [-1.0, -0.9, -3.2], [-1.6, 1.2, -4.0], [0.6, 0.25, 0.8]),
  // floor
  new Triangle([-50, -2.6, 5], [50, -2.6, 5], [50, -2.6, -60], [0.8, 0.8, 0.8]),
  new Triangle([-50, -2.6, 5], [50, -2.6, -60], [-50, -2.6, -60], [0.8, 0.8, 0.8]),
];

// light source
const light = [
  new Light([-0.5, 1.0, 0.8], [0.8, 0.0, 0.0]),
  new Light([1.0, 0.6, 0.4], [0.0, 0.8, 0.0]),
  new Light([-1.0, 0.6, 0.4], [0.0, 0.0, 0.8]),
];


// create a Float32Array containing all the triangle data
export function createSceneData() {
  const data = new Float32Array(triangles.length * Triangle.FLOATS);
  triangles.forEach((tri, i) => tri.writeTo(data, i * Triangle.FLOATS));
  return data;
}

export function createLightData() {
  const data = new Float32Array(light.length * 8);
  light.forEach((l, i) => l.writeTo(data, i * 8));
  return data;
}