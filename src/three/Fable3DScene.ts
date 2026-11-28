import * as THREE from 'three';
import { DISC_ARTWORK_ORDER, TEXTURE_URLS } from '../data/fableData';

export interface SceneAnchorMetrics {
  heroProgress: number;
  heroTop: number;
  heroHeight: number;
  ctaCenterX: number;
  ctaCenterY: number;
  ctaWidth: number;
  aboutRowProgress: number;
  aboutCells: Array<{ x: number; y: number; size: number }>;
  bookletProgress: number;
  bookletActive: boolean;
  bookletTop: number;
  bookletBottom: number;
  specProgress: number;
  specActive: boolean;
  specBox: { x: number; y: number; width: number; height: number; visible: boolean };
  isReducedOrMobile: boolean;
}

const DEG = Math.PI / 180;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function evalCubicBezier3(
  out: THREE.Vector3,
  p0x: number,
  p0y: number,
  p0z: number,
  p1x: number,
  p1y: number,
  p1z: number,
  p2x: number,
  p2y: number,
  p2z: number,
  p3x: number,
  p3y: number,
  p3z: number,
  t: number,
): THREE.Vector3 {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  const c1 = 3 * uu * t;
  const c2 = 3 * u * tt;
  out.set(
    uuu * p0x + c1 * p1x + c2 * p2x + ttt * p3x,
    uuu * p0y + c1 * p1y + c2 * p2y + ttt * p3y,
    uuu * p0z + c1 * p1z + c2 * p2z + ttt * p3z,
  );
  return out;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') ||
      document.createElement('canvas').getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Procedural fallback canvas matching each artwork description in case CORS/offline delays load */
function createFallbackArtworkTexture(kind: 'art1' | 'art2' | 'art3' | 'art4'): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e5e5e1';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#0d0d0d';
  ctx.fillStyle = '#0d0d0d';

  const cx = size / 2;
  const cy = size / 2;

  if (kind === 'art1') {
    // Woven-mesh ring with tick-marked outer dial
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r0 = i % 5 === 0 ? 202 : 212;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224);
      ctx.stroke();
    }
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 76, cy + Math.sin(a) * 76, 110, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'art2') {
    // Five-bladed tribal pinwheel inside double circle
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 228, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 206, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.bezierCurveTo(95, -55, 165, -20, 198, 22);
      ctx.bezierCurveTo(140, 32, 85, 58, 28, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'art3') {
    // Twisting wireframe ribbon over three rounded rectangles with distressed black stripe
    ctx.fillRect(0, cy - 30, size, 60);
    ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.strokeRect(cx - 140 + i * 18, cy - 165 + i * 24, 280, 330);
    }
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 24; k++) {
      const t = k / 23;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 190 - t * 60, 45 + t * 130, t * Math.PI, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Track-index sheet (small mono table top-left on blank paper)
    ctx.fillStyle = '#f1f1ee';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0d0d0d';
    ctx.font = '14px "IBM Plex Mono", monospace';
    const rows = [
      'FABLE — FIVE ROOMS',
      '01  FOYER    HOME RECORDINGS',
      '02  CHAMBER  STUDIO PIECES',
      '03  HALL     CLUB SESSIONS',
      '04  CELLAR   UNRELEASED CLUB SET',
      '05  ATTIC    UNRELEASED HOME SET',
    ];
    rows.forEach((line, idx) => {
      ctx.fillText(line, 34, 48 + idx * 24);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Build a custom studio environment with 4 large bright light panels inside a dark grey room */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x141414);

  // Dark grey room shell
  const roomGeo = new THREE.BoxGeometry(28, 22, 28);
  const roomMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.9,
    metalness: 0,
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(roomGeo, roomMat));

  // Four large bright studio light panels
  const panelMatStrong = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 4.2, 4.2) });
  const panelMatSoft = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.85, 3.0) });

  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), panelMatStrong);
  p1.position.set(-7, 7, 9);
  p1.lookAt(0, 0, 0);
  envScene.add(p1);

  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), panelMatSoft);
  p2.position.set(10, 4, 5);
  p2.lookAt(0, 0, 0);
  envScene.add(p2);

  const p3 = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), panelMatStrong);
  p3.position.set(0, 10.5, -4);
  p3.lookAt(0, 0, 0);
  envScene.add(p3);

  const p4 = new THREE.Mesh(new THREE.PlaneGeometry(11, 7), panelMatSoft);
  p4.position.set(-9, -4, -8);
  p4.lookAt(0, 0, 0);
  envScene.add(p4);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  roomGeo.dispose();
  roomMat.dispose();
  panelMatStrong.dispose();
  panelMatSoft.dispose();
  return rt.texture;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export class Fable3DScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private maxAniso: number;
  private envMap: THREE.Texture;

  private discs: THREE.Group[] = [];
  private miniDiscs: THREE.Group[] = [];
  private labelMaterials: THREE.MeshPhysicalMaterial[] = [];
  private bookletFrontMat!: THREE.MeshStandardMaterial;
  private bookletInsideMat!: THREE.MeshStandardMaterial;

  private jewelCase!: THREE.Group;
  private caseLidPivot!: THREE.Group;
  private letterFGroup!: THREE.Group;
  private specClipPlane: THREE.Plane;

  private width = 1;
  private height = 1;
  private cameraZ = 1000;

  private renderBusy = false;
  private renderDirty = false;
  private frameId = 0;
  private disposed = false;

  // Reusable math scratchpad (zero GC inside update loop)
  private _v0 = new THREE.Vector3();
  private _v1 = new THREE.Vector3();
  private _v2 = new THREE.Vector3();
  private _v3 = new THREE.Vector3();
  private _q0 = new THREE.Quaternion();
  private _q1 = new THREE.Quaternion();
  private _q2 = new THREE.Quaternion();
  private _q3 = new THREE.Quaternion();
  private _e0 = new THREE.Euler();
  private _e1 = new THREE.Euler();

  private loadedTextures: Partial<Record<'art1' | 'art2' | 'art3' | 'art4', THREE.Texture>> = {};

  constructor(container: HTMLElement) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareGl();
    this.specClipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 99999);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
    );
    this.maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 10, 12000);
    this.envMap = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envMap;

    // Lighting: white directional light (1.5) upper-left-front + soft hemisphere fill
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(-650, 820, 1100);
    this.scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xf6f6f4, 0x262626, 0.72);
    this.scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xeef5ff, 0.45);
    rimLight.position.set(700, -300, -600);
    this.scene.add(rimLight);

    // Prepare fallback textures immediately so first frame is never blank
    this.loadedTextures.art1 = createFallbackArtworkTexture('art1');
    this.loadedTextures.art2 = createFallbackArtworkTexture('art2');
    this.loadedTextures.art3 = createFallbackArtworkTexture('art3');
    this.loadedTextures.art4 = createFallbackArtworkTexture('art4');

    this.buildAllModels();
    this.loadRemoteTextures();
    this.resize(window.innerWidth, window.innerHeight);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private loadRemoteTextures() {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const mapKeys: Array<{ key: 'art1' | 'art2' | 'art3' | 'art4'; url: string }> = [
      { key: 'art1', url: TEXTURE_URLS.art1 },
      { key: 'art2', url: TEXTURE_URLS.art2 },
      { key: 'art3', url: TEXTURE_URLS.art3 },
      { key: 'art4', url: TEXTURE_URLS.art4 },
    ];

    const artKeyByUrl: Record<string, 'art1' | 'art2' | 'art3' | 'art4'> = {
      [TEXTURE_URLS.art1]: 'art1',
      [TEXTURE_URLS.art2]: 'art2',
      [TEXTURE_URLS.art3]: 'art3',
      [TEXTURE_URLS.art4]: 'art4',
    };

    mapKeys.forEach(({ key, url }) => {
      loader.load(
        url,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = this.maxAniso;
          tex.needsUpdate = true;
          this.loadedTextures[key] = tex;

          // Update disc labels matching this artwork
          DISC_ARTWORK_ORDER.forEach((discUrl, discIdx) => {
            if (artKeyByUrl[discUrl] === key) {
              const matMain = this.labelMaterials[discIdx];
              const matMini = this.labelMaterials[discIdx + 5];
              if (matMain) {
                matMain.map = tex;
                matMain.metalnessMap = tex;
                matMain.needsUpdate = true;
              }
              if (matMini) {
                matMini.map = tex;
                matMini.metalnessMap = tex;
                matMini.needsUpdate = true;
              }
            }
          });

          if (key === 'art2' && this.bookletFrontMat) {
            this.bookletFrontMat.map = tex;
            this.bookletFrontMat.needsUpdate = true;
          }
          if (key === 'art4' && this.bookletInsideMat) {
            this.bookletInsideMat.map = tex;
            this.bookletInsideMat.needsUpdate = true;
          }

          this.requestRender();
        },
        undefined,
        () => {
          // Keep procedural fallback silently
        },
      );
    });
  }

  private createDisc(discIndex: number, isMini: boolean): THREE.Group {
    const group = new THREE.Group();
    const artKeyMap: Array<'art1' | 'art2' | 'art3' | 'art4'> = [
      'art1',
      'art3',
      'art2',
      'art1',
      'art2',
    ];
    const tex = this.loadedTextures[artKeyMap[discIndex]]!;

    // 1. Metallic silver bevelled body (LatheGeometry around Y, then rotated so disc faces +Z)
    const profile = [
      new THREE.Vector2(0.32, -0.01),
      new THREE.Vector2(0.985, -0.01),
      new THREE.Vector2(1.0, -0.004),
      new THREE.Vector2(1.0, 0.004),
      new THREE.Vector2(0.985, 0.01),
      new THREE.Vector2(0.32, 0.01),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, isMini ? 44 : 64);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dadf,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.5,
      clippingPlanes: isMini ? [] : [this.specClipPlane],
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(bodyMesh);

    // 2. Printed label face (+Z): artwork drives color AND metalness (black ink reads matte on mirror silver)
    const labelGeo = new THREE.RingGeometry(0.325, 0.985, isMini ? 44 : 64, 1);
    const pos = labelGeo.attributes.position;
    const uv = labelGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      uv.setXY(i, (vx + 1) * 0.5, (vy + 1) * 0.5);
    }
    uv.needsUpdate = true;

    const labelMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: tex,
      metalnessMap: tex,
      metalness: 0.88,
      roughness: 0.42,
      clearcoat: 0.25,
      clearcoatRoughness: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      clippingPlanes: isMini ? [] : [this.specClipPlane],
    });
    this.labelMaterials[isMini ? discIndex + 5 : discIndex] = labelMat;
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.z = 0.0108;
    group.add(labelMesh);

    // 3. Iridescent mirror data underside (-Z)
    const dataGeo = new THREE.RingGeometry(0.325, 0.985, isMini ? 44 : 64, 1);
    dataGeo.rotateY(Math.PI);
    const dataMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6eaf2,
      metalness: 0.96,
      roughness: 0.07,
      iridescence: 0.32,
      iridescenceIOR: 1.32,
      iridescenceThicknessRange: [180, 520],
      clearcoat: 0.65,
      clearcoatRoughness: 0.06,
      clippingPlanes: isMini ? [] : [this.specClipPlane],
    });
    const dataMesh = new THREE.Mesh(dataGeo, dataMat);
    dataMesh.position.z = -0.0108;
    group.add(dataMesh);

    // 4. Clear polycarbonate center hub (hole radius 0.125 -> inner ring 0.325)
    const hubShape = new THREE.Shape();
    hubShape.absarc(0, 0, 0.328, 0, Math.PI * 2, false);
    const holePath = new THREE.Path();
    holePath.absarc(0, 0, 0.125, 0, Math.PI * 2, true);
    hubShape.holes.push(holePath);
    const hubGeo = new THREE.ExtrudeGeometry(hubShape, {
      depth: 0.018,
      bevelEnabled: false,
      curveSegments: isMini ? 24 : 40,
    });
    hubGeo.translate(0, 0, -0.009);
    const hubMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.1,
      transmission: this.isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.34 : 0.96,
      ior: 1.49,
      thickness: 0.04,
      clearcoat: 0.8,
      clippingPlanes: isMini ? [] : [this.specClipPlane],
    });
    group.add(new THREE.Mesh(hubGeo, hubMat));

    // 5. Thin clear stacking ring near the hub
    const stackRingGeo = new THREE.TorusGeometry(0.355, 0.007, 10, isMini ? 32 : 48);
    const stackRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      clearcoat: 0.9,
      clippingPlanes: isMini ? [] : [this.specClipPlane],
    });
    const stackRingFront = new THREE.Mesh(stackRingGeo, stackRingMat);
    stackRingFront.position.z = 0.011;
    group.add(stackRingFront);

    // 6. Disc 5 (index 4) thin neon-green ring around its outer edge
    if (discIndex === 4) {
      const neonRingGeo = new THREE.TorusGeometry(1.003, 0.012, 12, isMini ? 44 : 64);
      const neonRingMat = new THREE.MeshStandardMaterial({
        color: 0x00ff1f,
        emissive: 0x00ff1f,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.1,
        clippingPlanes: isMini ? [] : [this.specClipPlane],
      });
      group.add(new THREE.Mesh(neonRingGeo, neonRingMat));
    }

    return group;
  }

  private createJewelCase(): THREE.Group {
    const caseRoot = new THREE.Group();
    const caseW = 2.36;
    const caseH = 2.1;
    const caseDepth = 0.24; // Sized for 5 stacked discs

    const clearPolyMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7f9fb,
      metalness: 0,
      roughness: 0.12,
      transmission: this.isSoftwareGl ? 0 : 1,
      transparent: this.isSoftwareGl,
      opacity: this.isSoftwareGl ? 0.3 : 1,
      ior: 1.49,
      thickness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });

    const smokyTrayMat = new THREE.MeshPhysicalMaterial({
      color: 0x202226,
      metalness: 0.08,
      roughness: 0.26,
      transparent: true,
      opacity: 0.72,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });

    // 1. Outer clear back shell (rounded 2.36 x 2.1)
    const backShape = createRoundedRectShape(caseW, caseH, 0.045);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    backGeo.translate(0, 0, -caseDepth / 2);
    caseRoot.add(new THREE.Mesh(backGeo, clearPolyMat));

    // Rim walls of the tray (top, bottom, right)
    const wallTopGeo = new THREE.BoxGeometry(caseW - 0.04, 0.036, caseDepth * 0.82);
    const wallTop = new THREE.Mesh(wallTopGeo, clearPolyMat);
    wallTop.position.set(0, caseH / 2 - 0.02, -0.02);
    caseRoot.add(wallTop);

    const wallBottom = new THREE.Mesh(wallTopGeo, clearPolyMat);
    wallBottom.position.set(0, -caseH / 2 + 0.02, -0.02);
    caseRoot.add(wallBottom);

    const wallRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, caseH - 0.06, caseDepth * 0.82),
      clearPolyMat,
    );
    wallRight.position.set(caseW / 2 - 0.02, 0, -0.02);
    caseRoot.add(wallRight);

    // 2. Spine block on the left
    const spineMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, caseH - 0.02, caseDepth * 0.86),
      smokyTrayMat,
    );
    spineMesh.position.set(-caseW / 2 + 0.095, 0, -0.015);
    caseRoot.add(spineMesh);

    // 3. Smoky translucent inner tray with circular disc cutout
    const trayShape = createRoundedRectShape(caseW - 0.24, caseH - 0.08, 0.03);
    const discWell = new THREE.Path();
    discWell.absarc(0.08, 0, 1.02, 0, Math.PI * 2, true);
    trayShape.holes.push(discWell);
    const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.09,
      bevelEnabled: false,
      curveSegments: 48,
    });
    trayGeo.translate(0.08, 0, -caseDepth / 2 + 0.03);
    caseRoot.add(new THREE.Mesh(trayGeo, smokyTrayMat));

    // Tray floor under discs
    const trayFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.03, 1.03, 0.018, 48),
      smokyTrayMat,
    );
    trayFloor.rotation.x = Math.PI / 2;
    trayFloor.position.set(0.08, 0, -caseDepth / 2 + 0.035);
    caseRoot.add(trayFloor);

    // 4. Raised center hub + 10 gripping teeth
    const hubCenterX = 0.08;
    const hubBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.09, 28),
      smokyTrayMat,
    );
    hubBase.rotation.x = Math.PI / 2;
    hubBase.position.set(hubCenterX, 0, -caseDepth / 2 + 0.085);
    caseRoot.add(hubBase);

    const toothGeo = new THREE.BoxGeometry(0.024, 0.055, 0.14);
    for (let t = 0; t < 10; t++) {
      const angle = (t / 10) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, smokyTrayMat);
      tooth.position.set(
        hubCenterX + Math.cos(angle) * 0.112,
        Math.sin(angle) * 0.112,
        -caseDepth / 2 + 0.115,
      );
      tooth.rotation.z = angle + Math.PI / 2;
      caseRoot.add(tooth);
    }

    // 5. Two hinge pins on left spine
    const pinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.09, 14);
    const pinTop = new THREE.Mesh(pinGeo, clearPolyMat);
    pinTop.position.set(-caseW / 2 + 0.11, caseH / 2 - 0.14, caseDepth / 2 - 0.035);
    caseRoot.add(pinTop);
    const pinBottom = new THREE.Mesh(pinGeo, clearPolyMat);
    pinBottom.position.set(-caseW / 2 + 0.11, -caseH / 2 + 0.14, caseDepth / 2 - 0.035);
    caseRoot.add(pinBottom);

    // 6. Hinged Lid pivoting along left edge (x = -caseW / 2 + 0.11)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(-caseW / 2 + 0.11, 0, caseDepth / 2 - 0.015);
    this.caseLidPivot = lidPivot;
    caseRoot.add(lidPivot);

    const lidOffset = caseW / 2 - 0.11;
    const lidShape = createRoundedRectShape(caseW - 0.1, caseH, 0.04);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 2,
    });
    lidGeo.translate(lidOffset - 0.04, 0, 0);
    const lidMesh = new THREE.Mesh(lidGeo, clearPolyMat);
    lidMesh.renderOrder = 4;
    lidPivot.add(lidMesh);

    // Lid retention tabs (two small polycarbonate clips holding booklet)
    const tabGeo = new THREE.BoxGeometry(0.055, 0.16, 0.026);
    const tabTop = new THREE.Mesh(tabGeo, clearPolyMat);
    tabTop.position.set(lidOffset + 0.96, 0.56, -0.014);
    lidPivot.add(tabTop);
    const tabBot = new THREE.Mesh(tabGeo, clearPolyMat);
    tabBot.position.set(lidOffset + 0.96, -0.56, -0.014);
    lidPivot.add(tabBot);

    // Square paper booklet inside the lid (front = art2, inside = art4)
    const bookletSize = 1.98;
    const bookletGeo = new THREE.PlaneGeometry(bookletSize, bookletSize);

    this.bookletFrontMat = new THREE.MeshStandardMaterial({
      map: this.loadedTextures.art2,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.FrontSide,
    });
    const bookletFront = new THREE.Mesh(bookletGeo, this.bookletFrontMat);
    bookletFront.position.set(lidOffset + 0.01, 0, -0.004);
    lidPivot.add(bookletFront);

    this.bookletInsideMat = new THREE.MeshStandardMaterial({
      map: this.loadedTextures.art4,
      roughness: 0.8,
      metalness: 0.02,
      side: THREE.FrontSide,
    });
    const bookletInside = new THREE.Mesh(bookletGeo, this.bookletInsideMat);
    bookletInside.rotation.y = Math.PI;
    bookletInside.position.set(lidOffset + 0.01, 0, -0.012);
    lidPivot.add(bookletInside);

    return caseRoot;
  }

  private createLetterF(): THREE.Group {
    const group = new THREE.Group();
    // Normalized unit height = 1.0 (from -0.5 to +0.5), width ~0.68
    const shape = new THREE.Shape();
    shape.moveTo(-0.32, -0.5);
    shape.lineTo(-0.08, -0.5);
    shape.lineTo(-0.08, -0.04);
    shape.lineTo(0.24, -0.04);
    shape.lineTo(0.24, 0.14);
    shape.lineTo(-0.08, 0.14);
    shape.lineTo(-0.08, 0.31);
    shape.lineTo(0.32, 0.31);
    shape.lineTo(0.32, 0.5);
    shape.lineTo(-0.32, 0.5);
    shape.closePath();

    // Thin vertical slot carved into the stem of the F
    const slotHole = new THREE.Path();
    slotHole.moveTo(-0.225, -0.36);
    slotHole.lineTo(-0.185, -0.36);
    slotHole.lineTo(-0.185, 0.24);
    slotHole.lineTo(-0.225, 0.24);
    slotHole.closePath();
    shape.holes.push(slotHole);

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 8,
    });
    extrudeGeo.translate(0, 0, -0.07);

    const flatBlackMat = new THREE.MeshBasicMaterial({
      color: 0x0d0d0d,
    });
    const fMesh = new THREE.Mesh(extrudeGeo, flatBlackMat);
    group.add(fMesh);

    // Subtle thin neon highlight inside slot edge so slot reads sharply against black F
    const slotRimGeo = new THREE.PlaneGeometry(0.022, 0.58);
    const slotRimMat = new THREE.MeshBasicMaterial({
      color: 0x1b1b19,
      side: THREE.DoubleSide,
    });
    const slotBack = new THREE.Mesh(slotRimGeo, slotRimMat);
    slotBack.position.set(-0.205, -0.06, -0.068);
    group.add(slotBack);

    return group;
  }

  private buildAllModels() {
    for (let i = 0; i < 5; i++) {
      const disc = this.createDisc(i, false);
      this.discs.push(disc);
      this.scene.add(disc);
    }

    for (let i = 0; i < 5; i++) {
      const mini = this.createDisc(i, true);
      mini.visible = false;
      this.miniDiscs.push(mini);
      this.scene.add(mini);
    }

    this.jewelCase = this.createJewelCase();
    this.scene.add(this.jewelCase);

    this.letterFGroup = this.createLetterF();
    this.letterFGroup.visible = false;
    this.scene.add(this.letterFGroup);
  }

  public resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);

    const fovRad = 35 * DEG;
    this.cameraZ = this.height / (2 * Math.tan(fovRad / 2));

    this.camera.aspect = this.width / this.height;
    this.camera.position.set(0, 0, this.cameraZ);
    this.camera.near = Math.max(10, this.cameraZ * 0.05);
    this.camera.far = this.cameraZ * 6;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height, false);
    this.requestRender();
  }

  /** Convert CSS viewport coordinates (top-left origin) to Three.js world coordinates (center origin, Y up) */
  private screenToWorldX(sx: number): number {
    return sx - this.width / 2;
  }

  private screenToWorldY(sy: number): number {
    return this.height / 2 - sy;
  }

  public updateFromScroll(m: SceneAnchorMetrics) {
    if (this.disposed) return;

    const W = this.width;
    const H = this.height;
    const baseDiscRadius = Math.min(138, Math.max(76, W * 0.095));

    // Reset spec clip plane unless Spec choreography is active
    this.specClipPlane.constant = 99999;

    // 5.5 Fallback for reduced-motion or narrow screens (< 760px)
    if (m.isReducedOrMobile) {
      this.jewelCase.visible = false;
      this.letterFGroup.visible = false;

      const heroScatterX = [0.16, 0.36, 0.56, 0.78, 1.0];
      const heroScales = [1.02, 1.28, 1.56, 1.96, 2.45];
      const heroY = m.heroTop + H * 0.84;

      for (let i = 0; i < 5; i++) {
        const d = this.discs[i];
        d.visible = heroY > -400 && heroY < H + 400;
        const r = baseDiscRadius * 0.78 * heroScales[i];
        d.position.set(
          this.screenToWorldX(W * heroScatterX[i]),
          this.screenToWorldY(heroY),
          i * 22,
        );
        d.scale.setScalar(r);
        d.rotation.set(12 * DEG, -12 * DEG, -10 * DEG);
      }

      // Mini discs seated calmly inside their cells
      for (let i = 0; i < 5; i++) {
        const mini = this.miniDiscs[i];
        const cell = m.aboutCells[i];
        if (cell && cell.y > -120 && cell.y < H + 120) {
          mini.visible = true;
          mini.position.set(this.screenToWorldX(cell.x), this.screenToWorldY(cell.y), 10);
          mini.scale.setScalar(cell.size * 0.5);
          mini.rotation.set(14 * DEG, -16 * DEG, (i - 2) * 8 * DEG);
        } else {
          mini.visible = false;
        }
      }

      this.requestRender();
      return;
    }

    // =========================================================================
    // 5.2 ABOUT MINI DISCS (independent layer, flies in when About row enters)
    // =========================================================================
    const landingOrderDelay = [0.24, 0.12, 0.0, 0.12, 0.24]; // Centre disc lands first
    for (let i = 0; i < 5; i++) {
      const mini = this.miniDiscs[i];
      const cell = m.aboutCells[i];
      if (!cell || m.aboutRowProgress <= 0.01 || cell.y < -140 || cell.y > H + 260) {
        mini.visible = false;
      } else {
        mini.visible = true;
        const localT = smootherstep(landingOrderDelay[i], 0.74 + landingOrderDelay[i], m.aboutRowProgress);
        const startX = this.screenToWorldX(W * 0.5 + (i - 2) * 34);
        const startY = this.screenToWorldY(H + 90);
        const endX = this.screenToWorldX(cell.x);
        const endY = this.screenToWorldY(cell.y);

        evalCubicBezier3(
          this._v0,
          startX, startY, 120,
          lerp(startX, endX, 0.35), lerp(startY, endY, 0.65) + 120, 180,
          lerp(startX, endX, 0.8), endY + 55, 60,
          endX, endY, 16,
          localT,
        );
        mini.position.copy(this._v0);
        const targetRadius = Math.max(21, Math.min(32, cell.size * 0.5)); // 42-64px diameter
        mini.scale.setScalar(lerp(56, targetRadius, localT)); // starts 112px wide -> 42-64px
        mini.rotation.set(
          lerp(Math.PI * 1.4, 15 * DEG, localT),
          lerp(Math.PI * (i % 2 === 0 ? 1.8 : -1.8), -18 * DEG, localT),
          lerp((i - 2) * 1.1, (i - 2) * 7 * DEG, localT),
        );
      }
    }

    // Determine which primary choreography phase owns the 5 main discs + jewel case + F
    const inSpec = m.specActive || (m.specBox.visible && m.specProgress > 0);
    const inBooklet = !inSpec && m.bookletActive;
    const inHero = !inSpec && !inBooklet;

    // =========================================================================
    // 5.4 SPEC CHOREOGRAPHY (s = 0 -> 1 while pinned)
    // =========================================================================
    if (inSpec) {
      this.jewelCase.visible = false;
      const box = m.specBox;
      const s = m.specProgress;

      if (box.visible) {
        this.letterFGroup.visible = true;
        const fWorldX = this.screenToWorldX(box.x);
        const fWorldY = this.screenToWorldY(box.y);
        const fScale = Math.min(box.height * 0.86, box.width * 1.15);
        this.letterFGroup.position.set(fWorldX, fWorldY, 0);
        this.letterFGroup.scale.setScalar(fScale);
        this.letterFGroup.rotation.set(0, 0, 0);

        // Slot world X inside stem of F (-0.205 in local unit F)
        const slotX = fWorldX - 0.205 * fScale;
        const slotY = fWorldY - 0.05 * fScale;
        // Clip anything past the slot interior (+X side of slot)
        this.specClipPlane.set(new THREE.Vector3(-1, 0, 0), slotX + 0.015 * fScale);

        const starts = [0.01, 0.17, 0.33, 0.49, 0.65];
        const winLen = 0.35;

        for (let i = 0; i < 5; i++) {
          const d = this.discs[i];
          const raw = (s - starts[i]) / winLen;
          if (raw <= 0 || raw >= 1) {
            d.visible = false;
            continue;
          }
          d.visible = true;

          if (raw < 0.62) {
            // Phase A: enter lower-left, swell to 1.65x label-up while curving across screen
            const t = smootherstep(0, 0.62, raw);
            const p0x = this.screenToWorldX(-140);
            const p0y = this.screenToWorldY(H + 140);
            const midX = lerp(p0x, slotX - fScale * 0.26, 0.55);
            const midY = slotY + H * 0.12;
            const endX = slotX - fScale * 0.22;
            const endY = slotY + (i - 2) * 14;

            evalCubicBezier3(
              this._v0,
              p0x, p0y, 60,
              p0x + W * 0.22, p0y + H * 0.42, 240,
              midX, midY, 210,
              endX, endY, 90,
              t,
            );
            d.position.copy(this._v0);
            const swell = lerp(0.95, 1.65, Math.sin(t * Math.PI * 0.72));
            d.scale.setScalar(baseDiscRadius * swell);
            d.rotation.set(
              lerp(-35 * DEG, 12 * DEG, t),
              lerp(-25 * DEG, 28 * DEG, t),
              lerp(-40 * DEG, 10 * DEG, t),
            );
          } else {
            // Phase B: shrink to 0.65x, turn edge-on (rotY -> 90 deg) and slide into F slot
            const t = smootherstep(0.62, 1.0, raw);
            const preX = slotX - fScale * 0.22;
            const preY = slotY + (i - 2) * 14;
            const insideX = slotX + fScale * 0.24;
            const insideY = slotY;

            evalCubicBezier3(
              this._v0,
              preX, preY, 90,
              slotX - fScale * 0.12, lerp(preY, insideY, 0.5), 40,
              slotX - fScale * 0.02, insideY, 4,
              insideX, insideY, -2,
              t,
            );
            d.position.copy(this._v0);
            const sc = lerp(1.65 * Math.sin(0.72 * Math.PI), 0.65, Math.min(1, t * 1.4));
            d.scale.setScalar(baseDiscRadius * sc);
            d.rotation.set(
              lerp(12 * DEG, 0, t),
              lerp(28 * DEG, Math.PI * 0.5, smootherstep(0, 0.48, t)),
              lerp(10 * DEG, 0, t),
            );
          }
        }
      } else {
        this.letterFGroup.visible = false;
        for (let i = 0; i < 5; i++) this.discs[i].visible = false;
      }

      this.requestRender();
      return;
    }

    this.letterFGroup.visible = false;

    // =========================================================================
    // 5.3 BOOKLET CHOREOGRAPHY (b = 0 -> 1 while pinned)
    // =========================================================================
    if (inBooklet) {
      const b = m.bookletProgress;
      this.jewelCase.visible = true;

      // Target diameter / case scale: min(340px, 23.5vw, 35vh)
      const peakCaseWidth = Math.min(340, W * 0.235, H * 0.35);
      const peakScale = peakCaseWidth / 2.36;

      // 0 -> 0.2: closed case rises from below to 42% across, 58% down
      const riseT = smootherstep(0, 0.2, b);
      // 0.6 -> 0.73: settles to 82% size and lid opens to ~171 deg
      const settleT = smootherstep(0.6, 0.73, b);
      const caseScale = lerp(peakScale * 0.72, peakScale, riseT) * lerp(1, 0.82, settleT);

      const caseX = this.screenToWorldX(W * 0.42);
      const caseY = lerp(this.screenToWorldY(H + 260), this.screenToWorldY(H * 0.58), riseT);
      this.jewelCase.position.set(caseX, caseY, 40);
      this.jewelCase.scale.setScalar(caseScale);

      // 0.18 -> 0.6: full 360° turn around Y with slight wobble
      const spinT = smootherstep(0.18, 0.6, b);
      const wobble = Math.sin(spinT * Math.PI * 2) * 11 * DEG;
      this.jewelCase.rotation.set(
        lerp(14 * DEG, 8 * DEG, settleT) + wobble * 0.55,
        spinT * Math.PI * 2 + lerp(-10 * DEG, 18 * DEG, settleT),
        Math.sin(spinT * Math.PI) * -9 * DEG,
      );

      // Lid opens 0 -> 171 deg during 0.6 -> 0.73
      this.caseLidPivot.rotation.y = -settleT * 171 * DEG;
      this.jewelCase.updateMatrixWorld(true);

      // 0.7 -> 1.0: discs eject top-first (index 4 down to 0) sweeping out past left edge
      const hubOffsetZ = -0.04;
      for (let i = 0; i < 5; i++) {
        const d = this.discs[i];
        d.visible = true;
        const ejectOrder = 4 - i; // 4 leaves first, 0 leaves last
        const startE = 0.7 + ejectOrder * 0.045;
        const endE = startE + 0.12;
        const ejectT = smootherstep(startE, endE, b);

        // Compute world transform of disc seated on the hub inside the case
        this._v1.set(0.08, 0, hubOffsetZ + i * 0.026).applyMatrix4(this.jewelCase.matrixWorld);
        this.jewelCase.getWorldQuaternion(this._q0);

        if (ejectT <= 0.001) {
          d.position.copy(this._v1);
          d.quaternion.copy(this._q0);
          d.scale.setScalar(caseScale);
        } else {
          // Lift off hub along case normal, then sweep out past left edge
          const liftPos = this._v2.set(0.08, 0, hubOffsetZ + i * 0.026 + 0.7).applyMatrix4(this.jewelCase.matrixWorld);
          const exitX = this.screenToWorldX(-260);
          const exitY = this._v1.y + (ejectOrder - 2) * 75 + 90;

          evalCubicBezier3(
            this._v3,
            this._v1.x, this._v1.y, this._v1.z,
            liftPos.x, liftPos.y + 40, liftPos.z + 120,
            lerp(liftPos.x, exitX, 0.55), exitY + 120, 180,
            exitX, exitY, 60,
            ejectT,
          );
          d.position.copy(this._v3);
          d.scale.setScalar(caseScale * lerp(1, 1.15, ejectT));
          this._e0.set(
            ejectT * 45 * DEG,
            ejectT * -110 * DEG,
            ejectT * -65 * DEG,
          );
          this._q1.setFromEuler(this._e0);
          d.quaternion.copy(this._q0).multiply(this._q1);
        }
      }

      this.requestRender();
      return;
    }

    // =========================================================================
    // 5.1 HERO CHOREOGRAPHY (h = 0 -> 1 over hero scroll)
    // =========================================================================
    if (inHero) {
      const h = clamp01(m.heroProgress);

      // Hide everything once hero + CTA bar scrolled completely above viewport
      if (m.ctaCenterY < -260) {
        this.jewelCase.visible = false;
        for (let i = 0; i < 5; i++) this.discs[i].visible = false;
        this.requestRender();
        return;
      }

      this.jewelCase.visible = true;

      // Case journey:
      // 0 -> 0.3: rises from below right to 65% across, 52% down, lid open ~172°
      // 0.755 -> 0.835: lid closes
      // 0.82 -> 1.0: shrinks & docks onto live neon CTA bar (<= 180px wide)
      const caseRiseT = smootherstep(0, 0.3, h);
      const lidCloseT = smootherstep(0.755, 0.835, h);
      const dockT = smootherstep(0.82, 1.0, h);

      const heroCaseWidth = Math.min(300, W * 0.21, H * 0.32);
      const dockedCaseWidth = Math.min(180, m.ctaWidth * 0.28);
      const caseScale = lerp(heroCaseWidth / 2.36, dockedCaseWidth / 2.36, dockT);

      const waitX = this.screenToWorldX(W * 0.78);
      const waitY = this.screenToWorldY(H + 340);
      const stageX = this.screenToWorldX(W * 0.65);
      const stageY = this.screenToWorldY(H * 0.52);
      const dockX = this.screenToWorldX(m.ctaCenterX);
      const dockY = this.screenToWorldY(m.ctaCenterY);

      const cx = lerp(lerp(waitX, stageX, caseRiseT), dockX, dockT);
      const cy = lerp(lerp(waitY, stageY, caseRiseT), dockY, dockT);
      const cz = lerp(lerp(-80, 20, caseRiseT), 90, dockT);
      this.jewelCase.position.set(cx, cy, cz);
      this.jewelCase.scale.setScalar(caseScale);

      // Gentle rocking up to 20° / 34° / 12° during hero, turning to face camera on dock
      const rockX = (14 + Math.sin(h * Math.PI * 2.2) * 6) * DEG;
      const rockY = (-24 + Math.cos(h * Math.PI * 1.6) * 10) * DEG;
      const rockZ = (Math.sin(h * Math.PI * 1.8) * 12) * DEG;

      this.jewelCase.rotation.set(
        lerp(rockX, 4 * DEG, dockT),
        lerp(rockY, 0, dockT),
        lerp(rockZ, 0, dockT),
      );

      // Lid open ~172° until 0.755 -> closes by 0.835
      this.caseLidPivot.rotation.y = -(1 - lidCloseT) * 172 * DEG;
      this.jewelCase.updateMatrixWorld(true);

      // Five discs: scattered fan at h=0, fly one by one into open case finishing at:
      // 0.51, 0.565, 0.625, 0.685, 0.745
      const scatterX = [0.16, 0.36, 0.56, 0.78, 1.0];
      const scatterScales = [1.02, 1.28, 1.56, 1.96, 2.45];
      const finishH = [0.51, 0.565, 0.625, 0.685, 0.745];
      const flightDuration = 0.25;
      const hubOffsetZ = -0.04;

      for (let i = 0; i < 5; i++) {
        const d = this.discs[i];
        d.visible = true;

        const startH = finishH[i] - flightDuration;
        const flyT = smootherstep(startH, finishH[i], h);

        // Start scattered position (scrolls slightly with hero before lift-off)
        const sX = this.screenToWorldX(W * scatterX[i]);
        const sY = this.screenToWorldY(H * 0.87 - i * 10);
        const sZ = (scatterScales[i] - 1.0) * 110;

        // Destination seated on jewel case hub (stacked 0.026 apart)
        this._v1.set(0.08, 0, hubOffsetZ + i * 0.026).applyMatrix4(this.jewelCase.matrixWorld);
        this.jewelCase.getWorldQuaternion(this._q0);

        if (flyT <= 0.0001) {
          d.position.set(sX, sY, sZ);
          d.scale.setScalar(baseDiscRadius * scatterScales[i]);
          d.rotation.set(12 * DEG, -12 * DEG, -10 * DEG);
        } else if (flyT >= 0.9999) {
          // Seated inside case (flipped 180° around Y so mirror side shows before lid closes)
          d.position.copy(this._v1);
          d.scale.setScalar(caseScale);
          this._e1.set(0, Math.PI, 0);
          this._q1.setFromEuler(this._e1);
          d.quaternion.copy(this._q0).multiply(this._q1);
        } else {
          // Cubic Bézier flight arc from scatter fan onto hub
          const arcMidX = lerp(sX, this._v1.x, 0.45);
          const arcMidY = Math.max(sY, this._v1.y) + H * 0.26;
          const hoverZ = this._v1.z + 180;

          evalCubicBezier3(
            this._v0,
            sX, sY, sZ,
            arcMidX, arcMidY, sZ + 220,
            this._v1.x + 35, this._v1.y + 60, hoverZ,
            this._v1.x, this._v1.y, this._v1.z,
            flyT,
          );
          d.position.copy(this._v0);
          d.scale.setScalar(lerp(baseDiscRadius * scatterScales[i], caseScale, flyT));

          // Smooth quaternion slerp from initial scatter tilt to flipped 180° seated orientation
          this._e0.set(12 * DEG, -12 * DEG, -10 * DEG);
          this._q1.setFromEuler(this._e0);
          this._e1.set(0, Math.PI, 0);
          this._q3.setFromEuler(this._e1);
          this._q2.copy(this._q0).multiply(this._q3);
          d.quaternion.copy(this._q1).slerp(this._q2, flyT);
          // Mid-air extra tumble arc
          d.rotateX(Math.sin(flyT * Math.PI) * 38 * DEG);
        }
      }
    }

    this.requestRender();
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 65);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      this.renderer.render(this.scene, this.camera);
      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty && !this.disposed) {
          this.requestRender();
        }
      };
      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((mat) => mat.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    Object.values(this.loadedTextures).forEach((tex) => tex?.dispose());
    this.envMap.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
