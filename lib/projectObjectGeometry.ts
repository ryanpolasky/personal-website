import * as THREE from "three";

const sliceHeight = 0.125;
const stride = 11;
type Vertex = number[];

function bend(point: number[]) {
  const angle = point[1] * 2 / 3;
  return [Math.cos(angle) * point[0] + Math.sin(angle) * point[2], point[1], -Math.sin(angle) * point[0] + Math.cos(angle) * point[2]];
}

function bendError(triangle: Vertex[]) {
  const curved = triangle.map(bend);
  let error = 0;
  for (let a = 0; a <= 4; a++) {
    for (let b = 0; b <= 4 - a; b++) {
      const weights = [a / 4, b / 4, 1 - (a + b) / 4];
      const point = [0, 1, 2].map((axis) => triangle.reduce((sum, vertex, i) => sum + vertex[axis] * weights[i], 0));
      const actual = bend(point);
      const interpolated = [0, 1, 2].map((axis) => curved.reduce((sum, vertex, i) => sum + vertex[axis] * weights[i], 0));
      error = Math.max(error, Math.hypot(...actual.map((value, i) => value - interpolated[i])));
    }
  }
  return error;
}

function split(polygon: Vertex[], height: number) {
  const below: Vertex[] = [];
  const above: Vertex[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    if (a[1] <= height) below.push(a);
    if (a[1] >= height) above.push(a);
    if ((a[1] < height && b[1] > height) || (a[1] > height && b[1] < height)) {
      const t = (height - a[1]) / (b[1] - a[1]);
      const point = a.map((value, j) => value + (b[j] - value) * t);
      point[1] = height;
      below.push(point);
      above.push(point);
    }
  }
  return [below, above];
}

function append(polygon: Vertex[], output: number[], bendTolerance = 0) {
  for (let i = 1; i < polygon.length - 1; i++) {
    const pending = [[polygon[0], polygon[i], polygon[i + 1]]];
    while (pending.length) {
      const triangle = pending.pop()!;
      const distances = triangle.map((a, j) => Math.hypot(...a.slice(0, 3).map((value, axis) => value - triangle[(j + 1) % 3][axis])));
      const edge = distances.indexOf(Math.max(...distances));
      const height = Math.max(...triangle.map((v) => v[1])) - Math.min(...triangle.map((v) => v[1]));
      if (bendTolerance ? bendError(triangle) > bendTolerance : height * distances[edge] > 0.012) {
        const a = triangle[edge];
        const b = triangle[(edge + 1) % 3];
        const c = triangle[(edge + 2) % 3];
        const middle = a.map((value, j) => (value + b[j]) / 2);
        pending.push([a, middle, c], [middle, b, c]);
        continue;
      }
      for (const vertex of triangle) {
        const length = Math.hypot(vertex[3], vertex[4], vertex[5]) || 1;
        output.push(...vertex.slice(0, 3), vertex[3] / length, vertex[4] / length, vertex[5] / length, ...vertex.slice(6));
      }
    }
  }
}

export function bakeProjectObject(root: THREE.Group, bendTolerance = 0) {
  if (!Number.isFinite(bendTolerance) || bendTolerance < 0) throw new RangeError("Invalid bend tolerance");
  root.updateMatrixWorld(true);
  const parts: { geometry: THREE.BufferGeometry; materials: THREE.Material[] }[] = [];
  const instance = new THREE.Matrix4();
  const instanceColor = new THREE.Color();
  const bounds = new THREE.Box3();
  const vertex = new THREE.Vector3();
  const materialCopies = new Map<THREE.Material, THREE.Material>();
  root.traverseVisible((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const instanced = object instanceof THREE.InstancedMesh;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    const tinted = instanced && object.instanceColor;
    const bakedMaterials = materials.map((material) => {
      if (!tinted && materialCopies.has(material)) return materialCopies.get(material)!;
      const copy = material.clone();
      if (tinted && "vertexColors" in copy) copy.vertexColors = true;
      if (!tinted) materialCopies.set(material, copy);
      return copy;
    });
    for (let i = 0; i < (instanced ? object.count : 1); i++) {
      const matrix = object.matrixWorld.clone();
      if (instanced) {
        object.getMatrixAt(i, instance);
        matrix.multiply(instance);
      }
      const geometry = object.geometry.clone();
      for (const name of ["position", "normal"]) {
        const attribute = geometry.getAttribute(name);
        if (!attribute) continue;
        const values = new Float32Array(attribute.count * 3);
        for (let j = 0; j < attribute.count; j++) {
          values[j * 3] = attribute.getX(j);
          values[j * 3 + 1] = attribute.getY(j);
          values[j * 3 + 2] = attribute.getZ(j);
        }
        geometry.setAttribute(name, new THREE.BufferAttribute(values, 3));
      }
      geometry.applyMatrix4(matrix);
      if (matrix.determinant() < 0) {
        const indices = Array.from({ length: geometry.index?.count ?? geometry.getAttribute("position").count }, (_, j) => geometry.index?.getX(j) ?? j);
        for (let j = 0; j < indices.length; j += 3) [indices[j + 1], indices[j + 2]] = [indices[j + 2], indices[j + 1]];
        geometry.setIndex(indices);
      }
      if (!geometry.hasAttribute("normal")) geometry.computeVertexNormals();
      const position = geometry.getAttribute("position");
      if (tinted) {
        object.getColorAt(i, instanceColor);
        const color = geometry.getAttribute("color");
        const colors = new Float32Array(position.count * 3);
        for (let j = 0; j < position.count; j++) {
          colors[j * 3] = instanceColor.r * (color?.getX(j) ?? 1);
          colors[j * 3 + 1] = instanceColor.g * (color?.getY(j) ?? 1);
          colors[j * 3 + 2] = instanceColor.b * (color?.getZ(j) ?? 1);
        }
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      }
      geometry.computeBoundingBox();
      bounds.union(geometry.boundingBox!);
      parts.push({ geometry, materials: bakedMaterials });
    }
  });
  if (!parts.length) throw new Error("Project object has no meshes");
  const center = bounds.getCenter(new THREE.Vector3());
  let radius = 0;
  for (const { geometry } of parts) {
    const position = geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++)
      radius = Math.max(radius, vertex.fromBufferAttribute(position, i).distanceTo(center));
  }
  if (!radius) throw new Error("Project object has no volume");
  const batches = new Map<THREE.Material, number[]>();
  for (const { geometry, materials } of parts) {
    geometry.translate(-center.x, -center.y, -center.z).scale(3 / radius, 3 / radius, 3 / radius);
    const position = geometry.getAttribute("position");
    const normal = geometry.getAttribute("normal");
    const uv = geometry.getAttribute("uv");
    const color = geometry.getAttribute("color");
    const count = geometry.index?.count ?? position.count;
    const groups = geometry.groups.length && materials.length > 1
      ? geometry.groups
      : [{ start: 0, count, materialIndex: 0 }];
    for (const group of groups) {
      const material = materials[group.materialIndex ?? 0];
      if (!batches.has(material)) batches.set(material, []);
      const output = batches.get(material)!;
      for (let i = group.start; i < group.start + group.count; i += 3) {
        let polygon: Vertex[] = [0, 1, 2].map((offset) => {
          const j = geometry.index?.getX(i + offset) ?? i + offset;
          return [position.getX(j), position.getY(j), position.getZ(j), normal.getX(j), normal.getY(j), normal.getZ(j), uv?.getX(j) ?? 0, uv?.getY(j) ?? 0, color?.getX(j) ?? 1, color?.getY(j) ?? 1, color?.getZ(j) ?? 1];
        });
        const low = Math.min(...polygon.map((point) => point[1]));
        const high = Math.max(...polygon.map((point) => point[1]));
        for (let y = bendTolerance ? high : (Math.floor(low / sliceHeight) + 1) * sliceHeight; y < high; y += sliceHeight) {
          const [below, above] = split(polygon, y);
          append(below, output);
          polygon = above;
        }
        append(polygon, output, bendTolerance);
      }
    }
    geometry.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  const data = new Float32Array(Array.from(batches.values()).reduce((sum, batch) => sum + batch.length, 0));
  let offset = 0;
  const materials = Array.from(batches.keys());
  for (const batch of batches.values()) {
    geometry.addGroup(offset / stride, batch.length / stride, geometry.groups.length);
    data.set(batch, offset);
    offset += batch.length;
  }
  const buffer = new THREE.InterleavedBuffer(data, stride);
  geometry.setAttribute("position", new THREE.InterleavedBufferAttribute(buffer, 3, 0));
  geometry.setAttribute("normal", new THREE.InterleavedBufferAttribute(buffer, 3, 3));
  geometry.setAttribute("uv", new THREE.InterleavedBufferAttribute(buffer, 2, 6));
  geometry.setAttribute("color", new THREE.InterleavedBufferAttribute(buffer, 3, 8));
  geometry.computeBoundingBox();
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3.00001);
  const baked = new THREE.Group();
  baked.add(new THREE.Mesh(geometry, materials));
  return baked;
}

// Felt Arcana's 9 ball: a flat-shaded scrying glass drawn in screen space, so the 9 faces the viewer from any angle.
export const SCRYING_ORB = "scrying-orb";

function drawScryingOrb(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
    {
      vec3 n = normalize(vNormal), eye = normalize(vViewPosition);
      vec3 right = normalize(cross(vec3(0., 1., 0.), eye));
      vec2 p = vec2(dot(n, right), dot(n, cross(eye, right)));
      float r = length(p);
      vec3 c = vec3(112., 68., 70.);
      c = mix(c, vec3(78., 48., 60.), .8 * smoothstep(.5, .2, length(p - vec2(-.3, .25))));
      c = mix(c, vec3(158., 152., 172.), smoothstep(.33, .88, p.y) * smoothstep(.35, .82, r));
      c = mix(c, vec3(40., 22., 28.), .45 * smoothstep(.72, .92, r));
      c = mix(c, vec3(247., 226., 178.), (1. - smoothstep(.012, .045, abs(length(p + vec2(.035, .08)) - .78))) * smoothstep(.23, .87, -p.y));
      vec2 pane = mat2(.82, -.57, .57, .82) * (p - vec2(-.46, .56));
      vec2 edges = smoothstep(vec2(0.), vec2(.035), vec2(.23, .104) - abs(pane));
      c = mix(c, vec3(250., 250., 246.), edges.x * edges.y * smoothstep(.014, .036, abs(pane.x + .042)));
      c = mix(c, vec3(240., 242., 250.), 1. - smoothstep(.045, .069, length(p - vec2(.56, .48))));
      vec2 mark = vec2(p.x, p.y - .15);
      float rune = min(abs(length(mark) - .23), length(mark - vec2(.20, -.08) - vec2(-.24, -.49) * clamp(dot(mark - vec2(.20, -.08), vec2(-.24, -.49)) / .2977, 0., 1.)));
      c = mix(c, vec3(24., 14., 12.), 1. - smoothstep(.072, .118, rune));
      c = mix(c, vec3(250., 238., 205.), 1. - smoothstep(.058, .083, rune));
      c = mix(c, vec3(214., 218., 236.), smoothstep(.93, .975, r));
      outgoingLight = pow(c / 255., vec3(2.2));
    }
    #include <opaque_fragment>`);
}

export function applyProjectTwist(root: THREE.Group) {
  const twist = { value: 0 };
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial)) continue;
      material.userData.projectTwist = twist;
      const orb = material.name === SCRYING_ORB;
      material.onBeforeCompile = (shader) => {
        if (orb) drawScryingOrb(shader);
        shader.uniforms.uProjectTwist = twist;
        shader.vertexShader = `uniform float uProjectTwist;\n${shader.vertexShader}`
          .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
            float twistRate = uProjectTwist / 3.0;
            float angle = position.y * twistRate;
            mat2 turn = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
            objectNormal = normalize(vec3((turn * normal.xz).x, normal.y + twistRate * (position.x * normal.z - position.z * normal.x), (turn * normal.xz).y));`)
          .replace("#include <begin_vertex>", `#include <begin_vertex>
            float positionAngle = position.y * uProjectTwist / 3.0;
            transformed.xz = mat2(cos(positionAngle), -sin(positionAngle), sin(positionAngle), cos(positionAngle)) * position.xz;`);
      };
      material.customProgramCacheKey = () => orb ? "project-object-baked-twist-v1-orb" : "project-object-baked-twist-v1";
    }
  });
}
