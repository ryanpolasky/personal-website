import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { bakeProjectObject, SCRYING_ORB } from "../lib/projectObjectGeometry.js";

function material(color: string, metalness = 0.05, roughness = 0.3) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function add(
  root: THREE.Group,
  geometry: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[],
  position: [number, number, number] = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  root.add(mesh);
  return mesh;
}

function label(text: string, color: string, background: string, textY = 260) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 145px sans-serif";
  ctx.fillText(text, 256, textY);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 });
}

function fit(part: THREE.Group, size: number, position: [number, number, number]) {
  const holder = new THREE.Group();
  holder.add(part);
  holder.updateMatrixWorld(true);
  const sphere = new THREE.Box3().setFromObject(holder).getBoundingSphere(new THREE.Sphere());
  part.position.sub(sphere.center);
  holder.scale.setScalar(size / sphere.radius);
  holder.position.set(...position);
  return holder;
}

export async function buildProjectObject(id: string, bendTolerance = id === "marralhinha" ? 0.002 : 0) {
  if (id === "games") {
    const root = new THREE.Group();
    root.add(fit(await buildRoot("marralhinha"), 2.5, [0, -0.5, 0]));
    root.add(fit(await buildRoot("felt-arcana"), 1.25, [-1.55, 1.7, 1.1]));
    root.add(fit(await buildRoot("wellspring"), 1.3, [1.5, 1.65, 1.1]));
    return bakeProjectObject(root, bendTolerance);
  }
  return bakeProjectObject(await buildRoot(id), bendTolerance);
}

async function buildRoot(id: string) {
  const root = new THREE.Group();
  if (id === "marralhinha") {
    const gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync("/assets/project-objects/marralhinha-oak.glb?v=e7766c94");
    root.add(gltf.scene);
    root.rotation.set(0.95, -0.22, -0.18);
  } else if (id === "nimby") {
    const response = await fetch("/assets/project-objects/frog-voxels.json");
    if (!response.ok) throw new Error("Frog artwork unavailable");
    const pixels = (await response.json()) as [number, number, string][];
    const voxels = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.088, 0.088, 0.45),
      material("white", 0.1, 0.5),
      pixels.length,
    );
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    pixels.forEach(([x, y, hex], i) => {
      voxels.setMatrixAt(i, matrix.makeTranslation(x, y, 0));
      voxels.setColorAt(i, color.set(hex));
    });
    root.add(voxels);
    root.rotation.set(-0.08, -0.28, 0.1);
  } else if (id === "rycord") {
    const black = material("#17171b", 0.6, 0.25);
    const disc = add(
      root,
      new THREE.CylinderGeometry(2.25, 2.25, 0.13, 80),
      black,
    );
    disc.rotation.x = Math.PI / 2;
    const groove = material("#383641", 0.8, 0.27);
    const geometry = new THREE.TorusGeometry(1, 0.006, 3, 80);
    for (let r = 0.85; r < 2.2; r += 0.055) {
      const ring = add(root, geometry, groove, [0, 0, 0.072]);
      ring.scale.set(r, r, 1);
    }
    add(
      root,
      new THREE.CircleGeometry(0.77, 48),
      label("ry", "#302b25", "#efe3c3", 132),
      [0, 0, 0.08],
    );
    add(root, new THREE.CircleGeometry(0.1, 24), black, [0, 0, 0.09]);
    root.rotation.set(-0.15, -0.3, -0.25);
  } else if (id === "utd-roommates") {
    const response = await fetch("/assets/project-objects/meteormate.svg");
    if (!response.ok) throw new Error("MeteorMate artwork unavailable");
    const svg = new SVGLoader().parse((await response.text()).replace(/url\(#[^)]+\)/g, "#ff9100"));
    const orange = new THREE.Color("#ff9100");
    const gold = new THREE.Color("#ffc94c");
    for (const path of svg.paths) {
      for (const shape of SVGLoader.createShapes(path)) {
        const geometry = new THREE.ExtrudeGeometry(shape, {
          depth: 12, bevelEnabled: true, bevelSize: 0.8,
          bevelThickness: 0.8, bevelSegments: 3, curveSegments: 16,
        });
        const position = geometry.getAttribute("position");
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox!;
        const colors = new Float32Array(position.count * 3);
        for (let i = 0; i < position.count; i++) {
          orange.clone().lerp(gold, (position.getX(i) - min.x) / (max.x - min.x)).toArray(colors, i * 3);
        }
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const face = new THREE.MeshBasicMaterial({ vertexColors: true });
        const edge = material("#df7900", 0.08, 0.45);
        edge.envMapIntensity = 0.2;
        add(root, geometry, [face, edge]);
      }
    }
    root.rotation.set(Math.PI - 0.1, -0.22, 0.06);
  } else if (id === "autopsy") {
    add(
      root,
      new RoundedBoxGeometry(3.7, 3.7, 0.65, 3, 0.25),
      material("#090b17", 0.45, 0.25),
    );
    const white = material("#f5f5ff", 0.15, 0.2);
    const blue = material("#347fff", 0.3, 0.23);
    const tube = (
      points: [number, number, number][],
      mat: THREE.Material,
      radius: number,
    ) => {
      const curve = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < points.length; i++)
        curve.add(
          new THREE.LineCurve3(
            new THREE.Vector3(...points[i - 1]),
            new THREE.Vector3(...points[i]),
          ),
        );
      add(
        root,
        new THREE.TubeGeometry(curve, points.length * 6, radius, 8, false),
        mat,
      );
    };
    tube(
      [
        [-1.2, -1.3, 0.4],
        [0, 1.3, 0.4],
        [1.2, -1.3, 0.4],
      ],
      white,
      0.11,
    );
    tube(
      [
        [-1.55, 0, 0.54],
        [-0.8, 0, 0.54],
        [-0.57, 0.48, 0.54],
        [-0.34, -0.5, 0.54],
        [0, 0.6, 0.54],
        [0.34, -0.5, 0.54],
        [0.57, 0.48, 0.54],
        [0.8, 0, 0.54],
        [1.55, 0, 0.54],
      ],
      blue,
      0.09,
    );
    root.rotation.set(-0.15, -0.35, -0.1);
  } else if (id === "readme-ryvamper") {
    add(
      root,
      new RoundedBoxGeometry(3.8, 3.8, 0.7, 4, 0.4),
      material("#ff6b1b", 0.18, 0.25),
    );
    add(
      root,
      new THREE.PlaneGeometry(3.35, 3.35),
      label(".md", "#ffffff", "#ff6b1b"),
      [0, 0, 0.36],
    );
    root.rotation.set(-0.1, -0.35, 0.15);
  } else if (id === "apple-triage") {
    add(root, new RoundedBoxGeometry(3, 3.8, 0.3, 3, 0.14), material("#18252e"));
    const paper = material("#f5f2ed", 0, 0.5);
    add(root, new THREE.BoxGeometry(2.5, 0.4, 0.08), paper, [0, 1.4, 0.2]);
    for (let i = 0; i < 4; i++) {
      add(root, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), material(i === 1 ? "#ed6675" : "#68bfa2"), [-1, 0.8 - i * 0.65, 0.2]).rotation.x = Math.PI / 2;
      add(root, new THREE.BoxGeometry(1.6, 0.07, 0.05), paper, [0.18, 0.8 - i * 0.65, 0.2]);
    }
    const glass = new THREE.Group();
    add(glass, new THREE.TorusGeometry(0.78, 0.12, 12, 48), material("#777bdf", 0.4, 0.2));
    const lens = new THREE.MeshPhysicalMaterial({ color: "#c3ccff", transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.1 });
    add(glass, new THREE.CircleGeometry(0.72, 48), lens);
    add(glass, new RoundedBoxGeometry(0.23, 1.1, 0.25, 2, 0.07), material("#303661"), [0.7, -0.9, 0]).rotation.z = 0.65;
    glass.position.set(1, -0.4, 0.5);
    root.add(glass);
    root.rotation.set(-0.12, -0.35, -0.12);
  } else if (id === "felt-arcana") {
    // the glass itself is drawn at runtime by drawScryingOrb, keyed on this material's name
    const glass = new THREE.MeshStandardMaterial({ color: "#704446", roughness: 1 });
    glass.name = SCRYING_ORB;
    add(root, new THREE.SphereGeometry(1, 64, 48), glass);
  } else if (id === "wellspring") {
    const response = await fetch("/assets/project-objects/wellspring-voxels.json");
    if (!response.ok) throw new Error("Wizard artwork unavailable");
    const pixels = (await response.json()) as [number, number, number, string][];
    const voxels = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      material("white", 0.05, 0.55),
      pixels.length,
    );
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    pixels.forEach(([x, y, z, hex], i) => {
      voxels.setMatrixAt(i, matrix.makeTranslation(x, y, z));
      voxels.setColorAt(i, color.set(hex));
    });
    root.add(voxels);
    root.rotation.set(-0.08, -0.4, 0.08);
  } else if (id === "rycade") {
    const body = material("#1b2544", 0.22, 0.36);
    const bodyDark = material("#11172b", 0.25, 0.44);
    const trim = material("#ff8c1a", 0.2, 0.24);
    const chrome = material("#dce3ee", 0.88, 0.18);

    const profilePts: [number, number][] = [
      [-0.92, -2.05],
      [0.84, -2.05],
      [0.84, -0.34],
      [1.18, -0.2],
      [1.18, 0.05],
      [0.52, 0.22],
      [0.3, 1.38],
      [0.98, 1.56],
      [0.82, 2.02],
      [-0.92, 1.88],
    ];
    const profile = new THREE.Shape();
    profile.moveTo(profilePts[0][0], profilePts[0][1]);
    for (let i = 1; i < profilePts.length; i++) profile.lineTo(profilePts[i][0], profilePts[i][1]);
    profile.closePath();

    const cabWidth = 2.1;
    const cabGeo = new THREE.ExtrudeGeometry(profile, {
      depth: cabWidth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    cabGeo.rotateY(-Math.PI / 2);
    cabGeo.translate(cabWidth / 2, 0, 0);
    add(root, cabGeo, body);

    // 3D rounded T-molding tubes along both side silhouettes
    const frontEdgeIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
    for (const side of [-1, 1]) {
      const x = side * (cabWidth / 2 + 0.038);
      const curve = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < frontEdgeIndices.length; i++) {
        const [z0, y0] = profilePts[frontEdgeIndices[i - 1]];
        const [z1, y1] = profilePts[frontEdgeIndices[i]];
        curve.add(new THREE.LineCurve3(new THREE.Vector3(x, y0, z0), new THREE.Vector3(x, y1, z1)));
      }
      add(root, new THREE.TubeGeometry(curve, 64, 0.038, 8, false), trim);
    }

    // Retro arcade side-art decals on both flanks
    const sideCanvas = document.createElement("canvas");
    sideCanvas.width = 512;
    sideCanvas.height = 1024;
    const sctx = sideCanvas.getContext("2d")!;
    sctx.fillStyle = "#18213e";
    sctx.fillRect(0, 0, 512, 1024);
    const stripes: [string, number, number][] = [
      ["#ff5c1a", 120, 74],
      ["#ffb429", 205, 58],
      ["#2bd9fe", 274, 34],
    ];
    for (const [hex, y, h] of stripes) {
      sctx.fillStyle = hex;
      sctx.beginPath();
      sctx.moveTo(0, y + 180);
      sctx.lineTo(512, y);
      sctx.lineTo(512, y + h);
      sctx.lineTo(0, y + 180 + h);
      sctx.closePath();
      sctx.fill();
    }
    sctx.save();
    sctx.translate(256, 560);
    sctx.rotate(-0.32);
    sctx.fillStyle = "#0e1428";
    sctx.fillRect(-195, -52, 390, 104);
    sctx.strokeStyle = "#ffb429";
    sctx.lineWidth = 8;
    sctx.strokeRect(-195, -52, 390, 104);
    sctx.fillStyle = "#fff1a8";
    sctx.font = "900 68px monospace";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillText("RYCADE", 0, 4);
    sctx.restore();
    const sideTex = new THREE.CanvasTexture(sideCanvas);
    sideTex.colorSpace = THREE.SRGBColorSpace;
    const sideArtMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.34, metalness: 0.12 });
    const leftDecal = add(root, new THREE.PlaneGeometry(1.08, 3.16), sideArtMat, [-(cabWidth / 2 + 0.046), -0.24, -0.28]);
    leftDecal.rotation.y = -Math.PI / 2;
    const rightDecal = add(root, new THREE.PlaneGeometry(1.08, 3.16), sideArtMat, [cabWidth / 2 + 0.046, -0.24, -0.28]);
    rightDecal.rotation.y = Math.PI / 2;

    // Backlit marquee + chrome retainer bars
    const marqueeCanvas = document.createElement("canvas");
    marqueeCanvas.width = 512;
    marqueeCanvas.height = 160;
    const mctx = marqueeCanvas.getContext("2d")!;
    mctx.fillStyle = "#090d1e";
    mctx.fillRect(0, 0, 512, 160);
    mctx.fillStyle = "rgba(255,255,255,0.55)";
    for (const [sx, sy] of [[42, 32], [110, 128], [430, 36], [472, 118], [340, 22], [175, 24]]) {
      mctx.fillRect(sx, sy, 4, 4);
    }
    const grad = mctx.createLinearGradient(0, 28, 0, 132);
    grad.addColorStop(0, "#ff5c1a");
    grad.addColorStop(0.5, "#ffb429");
    grad.addColorStop(1, "#fff48c");
    mctx.fillStyle = grad;
    mctx.textAlign = "center";
    mctx.textBaseline = "middle";
    mctx.font = "900 88px monospace";
    mctx.fillText("RYCADE", 256, 84);
    const marqueeTex = new THREE.CanvasTexture(marqueeCanvas);
    marqueeTex.colorSpace = THREE.SRGBColorSpace;
    const marqueeMat = new THREE.MeshStandardMaterial({
      map: marqueeTex,
      emissiveMap: marqueeTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.72,
      roughness: 0.18,
    });
    const marqueeBox = add(root, new THREE.BoxGeometry(2.04, 0.48, 0.08), bodyDark, [0, 1.79, 0.94]);
    marqueeBox.rotation.x = -0.34;
    const marquee = add(root, new THREE.PlaneGeometry(1.94, 0.4), marqueeMat, [0, 1.8, 0.99]);
    marquee.rotation.x = -0.34;
    const topRetainer = add(root, new THREE.BoxGeometry(2.06, 0.04, 0.04), chrome, [0, 2.01, 0.89]);
    topRetainer.rotation.x = -0.34;
    const botRetainer = add(root, new THREE.BoxGeometry(2.06, 0.04, 0.04), chrome, [0, 1.58, 1.03]);
    botRetainer.rotation.x = -0.34;

    // Angled speaker panel under marquee
    const speakerPanel = add(root, new THREE.BoxGeometry(1.96, 0.06, 0.42), bodyDark, [0, 1.46, 0.68]);
    speakerPanel.rotation.x = 0.28;
    for (const sx of [-0.52, 0.52]) {
      add(root, new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), material("#2b334f", 0.4, 0.5), [sx, 1.44, 0.7]);
    }

    // Recessed CRT bezel + bright Insert Coin boot screen
    const screenTex = await new THREE.TextureLoader().loadAsync("/assets/projects/rycade/ryc_boot.webp");
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.65,
      roughness: 0.14,
    });
    const bezel = add(root, new RoundedBoxGeometry(1.96, 1.28, 0.12, 2, 0.04), bodyDark, [0, 0.78, 0.43]);
    bezel.rotation.x = -0.2;
    const screen = add(root, new THREE.PlaneGeometry(1.68, 1.12), screenMat, [0, 0.78, 0.5]);
    screen.rotation.x = -0.2;

    // Wide overhanging 4-player Arcade1Up NBA Jam control deck
    const deckCanvas = document.createElement("canvas");
    deckCanvas.width = 512;
    deckCanvas.height = 192;
    const dctx = deckCanvas.getContext("2d")!;
    dctx.fillStyle = "#161d33";
    dctx.fillRect(0, 0, 512, 192);
    const pColors = ["#ef3b39", "#2979ff", "#f5c518", "#2ecc71"];
    pColors.forEach((hex, idx) => {
      dctx.fillStyle = hex;
      dctx.fillRect(idx * 128 + 10, 14, 108, 14);
      dctx.fillRect(idx * 128 + 10, 168, 108, 8);
    });
    const deckTex = new THREE.CanvasTexture(deckCanvas);
    deckTex.colorSpace = THREE.SRGBColorSpace;
    const deckTopMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.3, metalness: 0.15 });
    const deckBody = add(root, new RoundedBoxGeometry(2.74, 0.16, 0.86, 3, 0.05), bodyDark, [0, -0.04, 0.86]);
    deckBody.rotation.x = 0.14;
    const deckArt = add(root, new THREE.PlaneGeometry(2.6, 0.76), deckTopMat, [0, 0.045, 0.87]);
    deckArt.rotation.x = -Math.PI / 2 + 0.14;

    const playerX = [-1.02, -0.34, 0.34, 1.02];
    const btnColors = ["#f5c518", "#ef3b39", "#2979ff"];
    playerX.forEach((px, pIdx) => {
      const stickX = px - 0.14;
      add(root, new THREE.CylinderGeometry(0.08, 0.08, 0.025, 16), bodyDark, [stickX, 0.06, 0.88]);
      add(root, new THREE.CylinderGeometry(0.024, 0.024, 0.2, 10), chrome, [stickX, 0.16, 0.88]);
      add(root, new THREE.SphereGeometry(0.088, 18, 14), material(pColors[pIdx], 0.15, 0.18), [stickX, 0.28, 0.88]);
      btnColors.forEach((bHex, bIdx) => {
        add(
          root,
          new THREE.CylinderGeometry(0.042, 0.046, 0.045, 14),
          material(bHex, 0.1, 0.22),
          [px + 0.05 + bIdx * 0.105, 0.055, 0.94 - (bIdx % 2) * 0.09],
        );
      });
    });

    // Lower front riser stripe + detailed coin door
    add(root, new THREE.BoxGeometry(1.94, 0.14, 0.04), trim, [0, -1.84, 0.86]);
    add(root, new RoundedBoxGeometry(1.06, 0.92, 0.09, 2, 0.03), bodyDark, [0, -1.08, 0.86]);
    add(root, new THREE.BoxGeometry(0.94, 0.8, 0.04), material("#1e2436", 0.45, 0.35), [0, -1.08, 0.9]);
    const coinSlot = new THREE.MeshStandardMaterial({
      color: "#ff5c1a",
      emissive: new THREE.Color("#ff4414"),
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    for (const cx of [-0.22, 0.22]) {
      add(root, new THREE.BoxGeometry(0.18, 0.24, 0.05), coinSlot, [cx, -0.92, 0.93]);
      add(root, new THREE.BoxGeometry(0.18, 0.14, 0.05), bodyDark, [cx, -1.24, 0.93]);
    }
    const lock = add(root, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), chrome, [0, -0.78, 0.93]);
    lock.rotation.x = Math.PI / 2;

    root.rotation.set(-0.08, -0.34, -0.03);
  }
  return root;
}
