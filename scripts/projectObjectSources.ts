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

export async function buildProjectObject(id: string, bendTolerance = id === "marralhinha" ? 0.002 : id === "rycade" ? 0.004 : 0) {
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
      [0.84, -0.47],
      [1.14, -0.28],
      [1.14, -0.22],
      [0.53, -0.12],
      [0.53, 0.13],
      [0.28, 1.48],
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

    // Use the boot artwork for both the CRT and the backlit sign.
    const boot = await new THREE.ImageLoader().loadAsync("/assets/projects/rycade/ryc_boot.webp");

    function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
      ctx.drawImage(boot, boot.width * 0.19, boot.height * 0.29, boot.width * 0.62,
        boot.height * 0.16, x, y, width, width * 0.194);
    }

    // Full-height vinyl with a striped sunset, starfield and a pixel fighter.
    const vinyl = document.createElement("canvas");
    vinyl.width = 256;
    vinyl.height = 512;
    const art = vinyl.getContext("2d")!;
    art.scale(0.5, 0.5);
    art.fillStyle = "#11162f";
    art.fillRect(0, 0, 512, 1024);
    for (let i = 1; i <= 160; i++) {
      art.fillStyle = i % 3 ? "#697ab2" : "#fff3bb";
      art.fillRect((i * 157) % 512, (i * i * 31) % 1024, 3, 3);
    }
    const sunset = art.createLinearGradient(0, 180, 0, 460);
    sunset.addColorStop(0, "#fff18b");
    sunset.addColorStop(0.45, "#ff8317");
    sunset.addColorStop(1, "#ff195c");
    art.save();
    art.beginPath();
    art.arc(198, 319, 142, 0, Math.PI * 2);
    art.clip();
    art.fillStyle = sunset;
    for (let i = 0; i < 12; i++) art.fillRect(0, 176 + i * 24, 512, 25 - i * 1.4);
    art.restore();
    art.save();
    art.translate(198, 380);
    art.rotate(-0.22);
    const palette = ["", "#fff6c5", "#29dbff", "#3560ec", "#ff4f19", "#ffbb19"];
    for (const [i, color] of palette.slice(3).entries()) {
      art.fillStyle = color;
      art.fillRect(-60 + i * 14, 58, 120 - i * 28, 720);
    }
    const ship = [
      "0000001000000", "0000011100000", "0000012100000", "0000122210000",
      "0100133310010", "0101144411010", "1111145411111", "1231111111321",
      "1303311133031", "1000450540001",
    ];
    ship.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === "0") return;
      art.fillStyle = palette[Number(pixel)];
      art.fillRect((x - 6.5) * 16, (y - 5) * 16, 17, 17);
    }));
    art.restore();
    for (const [x, y, size] of [[85, 115, 14], [275, 73, 10], [359, 178, 17], [125, 593, 12]]) {
      art.fillStyle = "#fff3bc";
      art.fillRect(x - size, y - 2, size * 2, 4);
      art.fillRect(x - 2, y - size, 4, size * 2);
    }
    const vinylMap = new THREE.CanvasTexture(vinyl);
    vinylMap.colorSpace = THREE.SRGBColorSpace;
    const vinylMat = new THREE.MeshStandardMaterial({ map: vinylMap, roughness: 0.42 });
    for (const side of [-1, 1]) {
      const panel = new THREE.ShapeGeometry(profile);
      const { position, uv } = panel.attributes;
      for (let i = 0; i < position.count; i++) {
        const u = (position.getX(i) + 0.92) / 2.1;
        uv.setXY(i, u, (position.getY(i) + 2.05) / 4.07);
      }
      panel.rotateY(-Math.PI / 2);
      if (side > 0) panel.setIndex(Array.from(panel.index!.array).reverse());
      panel.computeVertexNormals();
      add(root, panel, vinylMat, [side * 1.091, 0, 0]);

      // Follow each corner exactly so the molding never cuts across the artwork.
      const rim = new THREE.ExtrudeGeometry(profile, {
        depth: 0.02, bevelSize: 0.048, bevelThickness: 0.024, bevelSegments: 3,
      });
      rim.rotateY(-Math.PI / 2);
      add(root, rim, trim, [side * 1.048 + 0.01, 0, 0]);
    }

    // Backlit marquee + chrome retainer bars
    const marqueeCanvas = document.createElement("canvas");
    marqueeCanvas.width = 512;
    marqueeCanvas.height = 160;
    const mctx = marqueeCanvas.getContext("2d")!;
    mctx.fillStyle = "#000000";
    mctx.fillRect(0, 0, 512, 160);
    mctx.fillStyle = "rgba(255,255,255,0.55)";
    for (const [sx, sy] of [[42, 32], [110, 128], [430, 36], [472, 118], [340, 22], [175, 24]]) {
      mctx.fillRect(sx, sy, 4, 4);
    }
    drawLogo(mctx, 32, 37, 448);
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

    // Mount the speakers directly on the beveled underside of the marquee.
    const [rearZ, rearY] = profilePts[6];
    const [frontZ, frontY] = profilePts[7];
    const underside = new THREE.Group();
    underside.rotation.x = -Math.atan2(frontY - rearY, frontZ - rearZ);
    underside.position.set(0, (rearY + frontY) / 2, (rearZ + frontZ) / 2);
    root.add(underside);
    for (const sx of [-0.52, 0.52]) {
      add(underside, new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), material("#2b334f", 0.4, 0.5), [sx, -0.03, 0]);
    }

    // Recessed CRT bezel + bright Insert Coin boot screen
    const display = document.createElement("canvas");
    display.width = 480;
    display.height = 360;
    display.getContext("2d")!.drawImage(boot, 0, 0, display.width, display.height);
    const displayMap = new THREE.CanvasTexture(display);
    displayMap.colorSpace = THREE.SRGBColorSpace;
    const screenMat = new THREE.MeshStandardMaterial({
      map: displayMap, emissiveMap: displayMap, emissive: 0xffffff,
      emissiveIntensity: 0.65, roughness: 0.22,
    });
    const monitor = new THREE.Group();
    root.add(monitor);
    monitor.position.set(0, 0.81, 0.47);
    monitor.rotation.x = -0.183;
    add(monitor, new RoundedBoxGeometry(2, 1.4, 0.12, 2, 0.04), bodyDark);
    const glass = new THREE.PlaneGeometry(1.68, 1.26, 24, 18);
    const vertices = glass.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i) / 0.84;
      const y = vertices.getY(i) / 0.63;
      vertices.setZ(i, 0.065 + 0.065 * (1 - x * x) * (1 - y * y));
    }
    glass.computeVertexNormals();
    add(monitor, glass, screenMat);
    for (const side of [-1, 1]) {
      add(monitor, new RoundedBoxGeometry(0.18, 1.38, 0.12, 2, 0.035), bodyDark, [side * 0.92, 0, 0.06]);
      add(monitor, new RoundedBoxGeometry(1.7, 0.09, 0.1, 2, 0.025), bodyDark, [0, side * 0.665, 0.06]);
    }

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
    const deck = new THREE.Group();
    root.add(deck);
    deck.position.set(0, -0.015, 0.94);
    deck.rotation.x = 0.16;
    add(deck, new RoundedBoxGeometry(2.8, 0.2, 0.93, 2, 0.05), bodyDark, [0, -0.1, 0]);
    add(deck, new RoundedBoxGeometry(2.81, 0.04, 0.94, 1, 0.015), trim, [0, -0.13, 0]);
    add(deck, new THREE.PlaneGeometry(2.68, 0.82), deckTopMat, [0, 0.002, 0]).rotation.x = -Math.PI / 2;
    pColors.forEach((color, i) => {
      const x = (i - 1.5) * 0.67;
      const plastic = material(color, 0.06, 0.2);
      add(deck, new THREE.CylinderGeometry(0.09, 0.105, 0.03, 20), bodyDark, [x - 0.16, 0.017, 0]);
      add(deck, new THREE.CylinderGeometry(0.025, 0.025, 0.21, 12), chrome, [x - 0.16, 0.13, 0]);
      add(deck, new THREE.SphereGeometry(0.09, 16, 12), plastic, [x - 0.16, 0.255, 0]);
      for (const [dx, z] of [[0.05, 0.04], [0.19, -0.035], [0.21, 0.12]]) {
        add(deck, new THREE.CylinderGeometry(0.067, 0.073, 0.025, 16), bodyDark, [x + dx, 0.015, z]);
        add(deck, new THREE.CylinderGeometry(0.052, 0.055, 0.04, 16), plastic, [x + dx, 0.04, z]);
      }
    });

    // Lower front riser stripe + detailed coin door
    add(root, new RoundedBoxGeometry(2.19, 0.16, 1.83, 1, 0.03), bodyDark, [0, -2.06, -0.04]);
    for (const [i, color] of ["#ff5021", "#ffb429", "#37cbff"].entries()) {
      add(root, new THREE.BoxGeometry(2.08, 0.045, 0.018), material(color), [0, -1.74 - i * 0.065, 0.87]);
    }
    add(root, new RoundedBoxGeometry(1.06, 0.92, 0.09, 2, 0.03), bodyDark, [0, -1.08, 0.86]);
    add(root, new THREE.BoxGeometry(0.94, 0.8, 0.04), material("#1e2436", 0.45, 0.35), [0, -1.08, 0.9]);
    const coinSlot = new THREE.MeshStandardMaterial({
      color: "#ff5c1a",
      emissive: new THREE.Color("#ff4414"),
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    for (const cx of [-0.22, 0.22]) {
      add(root, new RoundedBoxGeometry(0.25, 0.32, 0.055, 1, 0.02), bodyDark, [cx, -0.92, 0.91]);
      add(root, new THREE.BoxGeometry(0.035, 0.155, 0.012), bodyDark, [cx, -0.92, 0.956]);
      add(root, new THREE.BoxGeometry(0.18, 0.24, 0.05), coinSlot, [cx, -0.92, 0.93]);
      add(root, new THREE.BoxGeometry(0.18, 0.14, 0.05), bodyDark, [cx, -1.24, 0.93]);
    }
    const lock = add(root, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), chrome, [0, -0.78, 0.93]);
    lock.rotation.x = Math.PI / 2;

    root.rotation.set(0.24, -0.54, 0);
  }
  return root;
}
