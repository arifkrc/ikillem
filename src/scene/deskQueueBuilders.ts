import * as THREE from 'three';

export type BubbleMode = 'front' | 'waiting' | 'voted_a' | 'voted_b';

export interface VisitorRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  hitMesh: THREE.Mesh;
  focusRing: THREE.Mesh;
  bubbleSprite: THREE.Sprite;
  bubbleTexture: THREE.CanvasTexture;
  bubbleCanvas: HTMLCanvasElement;
  currentMode: BubbleMode | null;
  currentLabel: string;
}

export interface ConsultantRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
}

export interface QueueWaypoint {
  x: number;
  z: number;
}

export interface CrowdSlot {
  x: number;
  z: number;
  scale: number;
  phase: number;
  yawBias: number;
}

export interface SecurityBarrierRig {
  root: THREE.Group;
  guardGroup: THREE.Group;
  guardHeadGroup: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  ropePivot: THREE.Group;
}

export interface BirdRig {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
}

// Left flank: 4-person single-file queue shifted cleanly clear of the center column
export const LEFT_QUEUE_WAYPOINTS: readonly QueueWaypoint[] = [
  { x: -4.90, z: 0.02 }, // 0: Front person at desk (focused offset = 0 dilemma)
  { x: -4.46, z: 0.45 }, // 1: Second in line
  { x: -4.02, z: 0.88 }, // 2: Third in line
  { x: -3.58, z: 1.32 }, // 3: Fourth in line
];

export const DESK_POSITION = { x: -5.54, z: -0.10 };
export const CONSULTANT_POSITION = { x: -6.18, z: -0.16 };
export const SECURITY_GATE_POS = { x: 2.92, z: 0.04 };

// Right flank: 72 organically scattered crowd slots along the outside sidewalk (z in [-1.18, +3.76]), expanding smoothly with viewport width
export const RIGHT_CROWD_SLOTS: readonly CrowdSlot[] = [
  // Row 1 (curbside sidewalk row, clear of asphalt road at z < -1.78 and bench at x=5.65, z=-1.52)
  { x: 3.74, z: -1.16, scale: 0.94, phase: 0.3, yawBias: -0.14 },
  { x: 4.44, z: -1.06, scale: 0.95, phase: 1.7, yawBias: -0.10 },
  { x: 5.18, z: -1.14, scale: 0.94, phase: 3.1, yawBias: -0.08 },
  { x: 6.38, z: -1.08, scale: 0.95, phase: 4.4, yawBias: -0.05 },
  { x: 7.10, z: -1.18, scale: 0.94, phase: 2.1, yawBias: -0.09 },
  { x: 7.82, z: -1.06, scale: 0.95, phase: 5.0, yawBias: -0.12 },
  { x: 8.54, z: -1.16, scale: 0.94, phase: 1.4, yawBias: -0.10 },
  { x: 9.22, z: -1.02, scale: 0.95, phase: 3.7, yawBias: -0.14 },
  // Row 2 (mid-back sidewalk)
  { x: 3.92, z: -0.58, scale: 0.97, phase: 2.4, yawBias: -0.16 },
  { x: 4.66, z: -0.48, scale: 0.97, phase: 0.9, yawBias: -0.11 },
  { x: 5.42, z: -0.62, scale: 0.96, phase: 4.7, yawBias: -0.05 },
  { x: 6.18, z: -0.46, scale: 0.97, phase: 1.3, yawBias: 0.02 },
  { x: 6.92, z: -0.56, scale: 0.97, phase: 3.6, yawBias: -0.05 },
  { x: 7.64, z: -0.42, scale: 0.97, phase: 2.8, yawBias: -0.09 },
  { x: 8.38, z: -0.54, scale: 0.97, phase: 0.7, yawBias: -0.07 },
  { x: 9.08, z: -0.38, scale: 0.97, phase: 4.2, yawBias: -0.12 },
  // Row 3 (center band — clear of right security gate corridor at x < 3.65)
  { x: 3.72, z: 0.04, scale: 0.99, phase: 0.1, yawBias: -0.08 },
  { x: 4.46, z: 0.14, scale: 0.99, phase: 1.9, yawBias: -0.07 },
  { x: 5.20, z: -0.04, scale: 0.98, phase: 3.9, yawBias: 0.04 },
  { x: 5.92, z: 0.16, scale: 0.99, phase: 0.6, yawBias: -0.06 },
  { x: 6.66, z: 0.02, scale: 0.99, phase: 4.9, yawBias: 0.03 },
  { x: 7.38, z: 0.18, scale: 0.99, phase: 2.2, yawBias: -0.04 },
  { x: 8.12, z: 0.06, scale: 0.99, phase: 5.1, yawBias: -0.08 },
  { x: 8.86, z: 0.22, scale: 0.99, phase: 1.6, yawBias: -0.10 },
  // Row 4 (mid-front sidewalk)
  { x: 3.88, z: 0.68, scale: 1.01, phase: 3.1, yawBias: -0.04 },
  { x: 4.62, z: 0.78, scale: 1.01, phase: 5.2, yawBias: 0.06 },
  { x: 5.38, z: 0.62, scale: 1.00, phase: 2.1, yawBias: 0.05 },
  { x: 6.12, z: 0.80, scale: 1.01, phase: 1.4, yawBias: 0.08 },
  { x: 6.86, z: 0.66, scale: 1.01, phase: 4.1, yawBias: -0.04 },
  { x: 7.58, z: 0.84, scale: 1.01, phase: 2.6, yawBias: -0.07 },
  { x: 8.32, z: 0.72, scale: 1.01, phase: 0.8, yawBias: -0.09 },
  { x: 9.04, z: 0.88, scale: 1.01, phase: 3.5, yawBias: -0.11 },
  // Row 5 (front sidewalk)
  { x: 3.68, z: 1.34, scale: 1.03, phase: 1.2, yawBias: 0.06 },
  { x: 4.44, z: 1.44, scale: 1.03, phase: 3.8, yawBias: 0.09 },
  { x: 5.22, z: 1.28, scale: 1.02, phase: 0.5, yawBias: 0.11 },
  { x: 5.96, z: 1.46, scale: 1.03, phase: 5.4, yawBias: 0.06 },
  { x: 6.72, z: 1.32, scale: 1.03, phase: 2.2, yawBias: -0.02 },
  { x: 7.46, z: 1.50, scale: 1.03, phase: 4.0, yawBias: -0.05 },
  { x: 8.20, z: 1.38, scale: 1.03, phase: 1.5, yawBias: -0.08 },
  { x: 8.92, z: 1.54, scale: 1.03, phase: 3.2, yawBias: -0.10 },
  // Row 6 (lower-mid foreground sidewalk)
  { x: 3.44, z: 2.02, scale: 1.05, phase: 1.5, yawBias: 0.14 },
  { x: 4.22, z: 2.12, scale: 1.05, phase: 4.2, yawBias: 0.12 },
  { x: 5.02, z: 1.98, scale: 1.04, phase: 1.8, yawBias: 0.10 },
  { x: 5.78, z: 2.14, scale: 1.05, phase: 2.7, yawBias: 0.07 },
  { x: 6.54, z: 2.02, scale: 1.05, phase: 0.4, yawBias: 0.02 },
  { x: 7.30, z: 2.16, scale: 1.05, phase: 3.6, yawBias: -0.03 },
  { x: 8.04, z: 2.04, scale: 1.05, phase: 5.3, yawBias: -0.06 },
  { x: 8.76, z: 2.20, scale: 1.05, phase: 2.0, yawBias: -0.09 },
  // Row 7 (expanded lower foreground crowd)
  { x: 3.66, z: 2.72, scale: 1.06, phase: 0.9, yawBias: 0.16 },
  { x: 4.48, z: 2.84, scale: 1.06, phase: 3.4, yawBias: 0.12 },
  { x: 5.26, z: 2.68, scale: 1.06, phase: 5.1, yawBias: 0.09 },
  { x: 6.06, z: 2.86, scale: 1.06, phase: 2.3, yawBias: 0.05 },
  { x: 6.84, z: 2.72, scale: 1.06, phase: 4.5, yawBias: 0.0 },
  { x: 7.60, z: 2.88, scale: 1.06, phase: 1.1, yawBias: -0.05 },
  { x: 8.38, z: 2.76, scale: 1.06, phase: 3.9, yawBias: -0.08 },
  { x: 9.12, z: 2.90, scale: 1.06, phase: 0.6, yawBias: -0.11 },
  // Row 8 (bottom-right foreground edge)
  { x: 3.42, z: 3.44, scale: 1.08, phase: 2.6, yawBias: 0.18 },
  { x: 4.24, z: 3.58, scale: 1.08, phase: 4.8, yawBias: 0.14 },
  { x: 5.04, z: 3.40, scale: 1.08, phase: 1.3, yawBias: 0.10 },
  { x: 5.84, z: 3.62, scale: 1.08, phase: 3.1, yawBias: 0.06 },
  { x: 6.64, z: 3.46, scale: 1.08, phase: 5.5, yawBias: 0.02 },
  { x: 7.42, z: 3.64, scale: 1.08, phase: 2.0, yawBias: -0.04 },
  { x: 8.18, z: 3.48, scale: 1.08, phase: 4.1, yawBias: -0.08 },
  { x: 8.94, z: 3.68, scale: 1.08, phase: 0.8, yawBias: -0.10 },
  // Extra far-right & deep-foreground depth cluster for wide viewports
  { x: 9.52, z: -0.78, scale: 0.96, phase: 1.1, yawBias: -0.14 },
  { x: 9.58, z: 0.48, scale: 1.00, phase: 3.3, yawBias: -0.12 },
  { x: 9.48, z: 1.78, scale: 1.04, phase: 4.6, yawBias: -0.11 },
  { x: 9.54, z: 3.18, scale: 1.07, phase: 2.2, yawBias: -0.12 },
  { x: 3.92, z: 3.76, scale: 1.08, phase: 3.7, yawBias: 0.16 },
  { x: 5.42, z: 3.74, scale: 1.08, phase: 1.9, yawBias: 0.08 },
  { x: 7.02, z: 3.76, scale: 1.08, phase: 4.4, yawBias: -0.01 },
  { x: 8.58, z: 3.74, scale: 1.08, phase: 2.9, yawBias: -0.09 },
  // Row 9 (bottom viewport edge fill)
  { x: 3.68, z: 4.22, scale: 1.09, phase: 1.4, yawBias: 0.18 },
  { x: 4.54, z: 4.34, scale: 1.09, phase: 3.8, yawBias: 0.14 },
  { x: 5.38, z: 4.24, scale: 1.09, phase: 0.5, yawBias: 0.09 },
  { x: 6.24, z: 4.38, scale: 1.09, phase: 4.9, yawBias: 0.04 },
  { x: 7.12, z: 4.28, scale: 1.09, phase: 2.1, yawBias: -0.02 },
  { x: 7.98, z: 4.40, scale: 1.09, phase: 5.2, yawBias: -0.07 },
  { x: 8.84, z: 4.30, scale: 1.09, phase: 1.7, yawBias: -0.11 },
];

const VISITOR_COLORS = [
  0x5c8d76, // sage
  0x7e6b9e, // lavender
  0xb4654a, // terracotta
  0x557a95, // slate blue
  0xb68d40, // ochre
  0x6d7b6e, // olive
  0x96616b, // dusty rose
  0x4f7572, // muted teal
  0x8b7355, // warm taupe
];

const SKIN_TONES = [0xebc4a6, 0xdfb190, 0xf2d2ba, 0xc9936d];
const HAIR_TONES = [0x2a221e, 0x4a3525, 0x1e1b18, 0x6b4c35];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function worldToScreen(
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number; visible: boolean } {
  const projected = worldPos.clone().project(camera);
  const visible = projected.z >= -1 && projected.z <= 1;
  return {
    x: ((projected.x + 1) * 0.5) * width,
    y: ((-projected.y + 1) * 0.5) * height,
    visible,
  };
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(25, 25, 25, 0.34)');
    grad.addColorStop(0.6, 'rgba(25, 25, 25, 0.12)');
    grad.addColorStop(1, 'rgba(25, 25, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawBubbleCanvas(
  canvas: HTMLCanvasElement,
  mode: BubbleMode,
  shortLabel: string
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  let bg = '#FFFFFF';
  let border = '#D6D3CB';
  let textColor = '#191919';
  let badgeText = shortLabel;

  if (mode === 'front') {
    bg = '#FFFFFF';
    border = '#191919';
    badgeText = shortLabel || 'A / B ?';
  } else if (mode === 'waiting') {
    bg = '#FAF8F3';
    border = '#C8C3B8';
    textColor = '#615D55';
    badgeText = shortLabel || '?';
  } else if (mode === 'voted_a') {
    bg = '#E3EDE8';
    border = '#5C8D76';
    textColor = '#1E4633';
    badgeText = shortLabel || '✓';
  } else if (mode === 'voted_b') {
    bg = '#EAE4F2';
    border = '#7E6B9E';
    textColor = '#3A2B56';
    badgeText = shortLabel || '✓';
  }

  const rx = 36;
  const padX = 24;
  const topY = 20;
  const boxH = h - 68;
  const boxW = w - padX * 2;

  ctx.beginPath();
  ctx.roundRect(padX, topY, boxW, boxH, rx);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = border;
  ctx.stroke();

  const midX = w / 2;
  ctx.beginPath();
  ctx.moveTo(midX - 20, topY + boxH - 4);
  ctx.lineTo(midX, topY + boxH + 32);
  ctx.lineTo(midX + 20, topY + boxH - 4);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(midX - 20, topY + boxH);
  ctx.lineTo(midX, topY + boxH + 32);
  ctx.lineTo(midX + 20, topY + boxH);
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = mode === 'front' ? '#0A0A0A' : textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const trimmed = badgeText.trim();
  if (trimmed.length <= 6) {
    ctx.font = '700 64px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(trimmed, midX, topY + boxH / 2 + 2);
    return;
  }

  // Single punchy, bold, high-contrast line inside the fixed-size bubble with "..."
  ctx.font = '700 58px "Plus Jakarta Sans", system-ui, sans-serif';
  const maxWidth = boxW - 44;
  let display = trimmed;
  if (ctx.measureText(display).width > maxWidth) {
    let slice = trimmed;
    while (slice.length > 2 && ctx.measureText(`${slice}...`).width > maxWidth) {
      slice = slice.slice(0, -1);
    }
    display = `${slice.replace(/[\s.,;:!?-]+$/, '')}...`;
  }

  ctx.fillText(display, midX, topY + boxH / 2 + 3);
}

export function updateVisitorBubble(
  rig: VisitorRig,
  mode: BubbleMode,
  shortLabel: string
): void {
  if (rig.currentMode === mode && rig.currentLabel === shortLabel) return;
  rig.currentMode = mode;
  rig.currentLabel = shortLabel;
  drawBubbleCanvas(rig.bubbleCanvas, mode, shortLabel);
  rig.bubbleTexture.needsUpdate = true;
}

function createLeftQueueLaneMesh(): THREE.Mesh {
  const points = [
    new THREE.Vector3(LEFT_QUEUE_WAYPOINTS[0].x - 0.15, 0, LEFT_QUEUE_WAYPOINTS[0].z - 0.1),
    ...LEFT_QUEUE_WAYPOINTS.map((p) => new THREE.Vector3(p.x, 0, p.z)),
    new THREE.Vector3(LEFT_QUEUE_WAYPOINTS[3].x + 0.45, 0, LEFT_QUEUE_WAYPOINTS[3].z + 0.35),
  ];
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.45);
  const samples = 24;
  const halfWidth = 0.36;

  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const perpX = -tangent.z;
    const perpZ = tangent.x;

    positions.push(
      pt.x + perpX * halfWidth,
      0.02,
      pt.z + perpZ * halfWidth,
      pt.x - perpX * halfWidth,
      0.02,
      pt.z - perpZ * halfWidth
    );

    if (i < samples) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xe7e1d4,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

export function createEnvironmentStage(shadowTex: THREE.CanvasTexture): THREE.Group {
  const stage = new THREE.Group();

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.52,
  });

  // 1. LEFT SIDE (INDOOR GLASS OFFICE SURROUNDED BY OUTDOOR PARK & STREET):
  // Warm interior wood floor strictly inside the glass office footprint (x: -7.56 to -0.8, z: -3.72 to +2.28)
  const officeFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(6.76, 6.0),
    new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.9, metalness: 0.0 })
  );
  officeFloor.rotation.x = -Math.PI / 2;
  officeFloor.position.set(-4.18, 0.004, -0.72);
  officeFloor.receiveShadow = true;
  stage.add(officeFloor);

  // Subtle wood threshold trim separating indoor office floor (z <= +2.28) from outside pavement (z > +2.28)
  const officeThreshold = new THREE.Mesh(
    new THREE.BoxGeometry(6.82, 0.028, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xc5a880, roughness: 0.62 })
  );
  officeThreshold.position.set(-4.18, 0.014, 2.28);
  officeThreshold.receiveShadow = true;
  stage.add(officeThreshold);

  // Warm woven office area rug under desk + 4-person indoor queue
  const rugBorder = new THREE.Mesh(
    new THREE.PlaneGeometry(4.45, 3.85),
    new THREE.MeshStandardMaterial({ color: 0xd4cab4, roughness: 0.96 })
  );
  rugBorder.rotation.x = -Math.PI / 2;
  rugBorder.position.set(-5.05, 0.012, 0.38);
  rugBorder.receiveShadow = true;
  stage.add(rugBorder);

  const rugInner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.18, 3.58),
    new THREE.MeshStandardMaterial({ color: 0xebe3d2, roughness: 0.96 })
  );
  rugInner.rotation.x = -Math.PI / 2;
  rugInner.position.set(-5.05, 0.015, 0.38);
  rugInner.receiveShadow = true;
  stage.add(rugInner);

  stage.add(createLeftQueueLaneMesh());

  // Highlighted spotlight pad directly in front of the desk (slot 0)
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.48, 0.02, 24),
    new THREE.MeshStandardMaterial({ color: 0xfbf9f5, roughness: 0.65, metalness: 0.04 })
  );
  pad.position.set(LEFT_QUEUE_WAYPOINTS[0].x, 0.028, LEFT_QUEUE_WAYPOINTS[0].z);
  pad.receiveShadow = true;
  stage.add(pad);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.52, 28),
    new THREE.MeshBasicMaterial({
      color: 0x191919,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(LEFT_QUEUE_WAYPOINTS[0].x, 0.04, LEFT_QUEUE_WAYPOINTS[0].z);
  stage.add(padRing);

  // Minimal left corner office: BOTH back wall (x: -7.56 to -2.65 at z = -3.72) AND left wall (x = -7.56) are matching clear glass partitions
  const corniceMat = new THREE.MeshStandardMaterial({ color: 0x383430, roughness: 0.5, metalness: 0.3 });
  const glassPaneMat = new THREE.MeshStandardMaterial({
    color: 0xd8eaf4,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });

  // Back Glass Office Partition Wall running along z = -3.72 (matching left glass wall)
  const backGlassGroup = new THREE.Group();
  backGlassGroup.position.set(0, 0, -3.72);

  const backSillWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.92, 0.48, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.88 })
  );
  backSillWall.position.set(-5.105, 0.24, 0);
  backSillWall.receiveShadow = true;
  backGlassGroup.add(backSillWall);

  const backSillCap = new THREE.Mesh(
    new THREE.BoxGeometry(4.98, 0.06, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xc5a880, roughness: 0.62 })
  );
  backSillCap.position.set(-5.105, 0.5, 0);
  backGlassGroup.add(backSillCap);

  const backTopBeam = new THREE.Mesh(new THREE.BoxGeometry(4.98, 0.1, 0.16), corniceMat);
  backTopBeam.position.set(-5.105, 2.4, 0);
  backGlassGroup.add(backTopBeam);

  const backGlassPane = new THREE.Mesh(new THREE.PlaneGeometry(4.86, 1.84), glassPaneMat);
  backGlassPane.position.set(-5.105, 1.44, 0);
  backGlassGroup.add(backGlassPane);

  [-7.56, -5.92, -4.28, -2.65].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.9, 0.1), corniceMat);
    mullion.position.set(mx, 1.44, 0);
    mullion.castShadow = true;
    backGlassGroup.add(mullion);
  });
  stage.add(backGlassGroup);

  // Left Glass Office Partition Wall running along x = -7.56 ending flush with the office rug & floor lamp footprint (z = +2.28)
  const leftGlassGroup = new THREE.Group();
  leftGlassGroup.position.set(-7.56, 0, 0);

  const leftSillWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.48, 6.02),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.88 })
  );
  leftSillWall.position.set(0, 0.24, -0.72);
  leftSillWall.receiveShadow = true;
  leftGlassGroup.add(leftSillWall);

  const leftSillCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.06, 6.08),
    new THREE.MeshStandardMaterial({ color: 0xc5a880, roughness: 0.62 })
  );
  leftSillCap.position.set(0, 0.5, -0.72);
  leftGlassGroup.add(leftSillCap);

  const leftTopBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 6.08), corniceMat);
  leftTopBeam.position.set(0, 2.4, -0.72);
  leftGlassGroup.add(leftTopBeam);

  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(5.94, 1.84), glassPaneMat);
  glassPane.rotation.y = Math.PI / 2;
  glassPane.position.set(0, 1.44, -0.72);
  leftGlassGroup.add(glassPane);

  [-3.7, -1.71, 0.28, 2.28].forEach((mz) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.09), corniceMat);
    mullion.position.set(0, 1.44, mz);
    mullion.castShadow = true;
    leftGlassGroup.add(mullion);
  });
  stage.add(leftGlassGroup);

  // Left office low wooden credenza bookshelf with colorful books (kept low so the rear glass view stays open)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-6.85, 0, -3.08);
  const shelfWood = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.72 });
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.76, 0.36), shelfWood);
  cabinet.position.y = 0.38;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  shelfGroup.add(cabinet);
  const bookColors = [0x5c8d76, 0xb4654a, 0x557a95, 0xb68d40, 0x7e6b9e];
  bookColors.forEach((col, bi) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24 + (bi % 2) * 0.05, 0.22),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })
    );
    book.position.set(-0.36 + bi * 0.14, 0.88 + (bi % 2) * 0.025, 0);
    book.castShadow = true;
    shelfGroup.add(book);
  });
  const shelfShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7), shadowMat);
  shelfShadow.rotation.x = -Math.PI / 2;
  shelfShadow.position.y = 0.018;
  shelfGroup.add(shelfShadow);
  stage.add(shelfGroup);

  // Left office standing floor lamp
  const floorLamp = new THREE.Group();
  floorLamp.position.set(-6.88, 0, 1.48);
  const brassPoleMat = new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 0.45, metalness: 0.5 });
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 14), brassPoleMat);
  lampBase.position.y = 0.02;
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.48, 8), brassPoleMat);
  lampPole.position.y = 0.74;
  lampPole.castShadow = true;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.28, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfbf4e4,
      emissive: 0xfde6b8,
      emissiveIntensity: 0.35,
      roughness: 0.55,
    })
  );
  lampShade.position.y = 1.48;
  lampShade.castShadow = true;
  const lampShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), shadowMat);
  lampShadow.rotation.x = -Math.PI / 2;
  lampShadow.position.y = 0.018;
  floorLamp.add(lampBase, lampPole, lampShade, lampShadow);
  stage.add(floorLamp);

  // 2. OUTDOOR WORLD AROUND THE OFFICE (LEFT PARK + FRONT/SIDE PAVEMENTS + REAR ROAD + RIGHT COBBLESTONE PLAZA + BUILDINGS & PARKS)
  const outdoorPavingMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.95, metalness: 0.0 });
  const parkGrassMat = new THREE.MeshStandardMaterial({ color: 0xa4c989, roughness: 0.94, metalness: 0.0 });
  const parkPathMat = new THREE.MeshStandardMaterial({ color: 0xdfe5ec, roughness: 0.93 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xc5cfd9, roughness: 0.88 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x678f5c, roughness: 0.84 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x57804e, roughness: 0.82 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4d35, roughness: 0.85 });
  const indoorLeafMat = new THREE.MeshStandardMaterial({ color: 0x618264, roughness: 0.72 });
  const outdoorLeafMat = new THREE.MeshStandardMaterial({ color: 0x527a4f, roughness: 0.78 });
  const outdoorLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x6e9a62, roughness: 0.76 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.45, metalness: 0.55 });
  const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x9c6e44, roughness: 0.76 });

  const addParkTree = (x: number, z: number, scale = 1.0) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.14, 7), trunkMat);
    rootFlare.position.y = 0.07;
    rootFlare.castShadow = true;

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.78, 8), trunkMat);
    trunk.position.y = 0.48;
    trunk.castShadow = true;

    const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.34, 6), trunkMat);
    branchL.position.set(-0.11, 0.84, 0.04);
    branchL.rotation.z = 0.55;

    const canopyLow = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), outdoorLeafMat);
    canopyLow.position.set(0.02, 1.12, 0.02);
    canopyLow.castShadow = true;

    const canopyTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), outdoorLeafLightMat);
    canopyTop.position.set(-0.14, 1.36, -0.06);
    canopyTop.castShadow = true;

    const canopySide = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), outdoorLeafMat);
    canopySide.position.set(0.22, 1.04, 0.12);
    canopySide.castShadow = true;

    const disc = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), shadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.016;

    tree.add(rootFlare, trunk, branchL, canopyLow, canopyTop, canopySide, disc);
    stage.add(tree);
  };

  const addParkBench = (x: number, z: number, rotY = 0) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(x, 0, z);
    bGroup.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.34), benchWoodMat);
    seat.position.y = 0.42;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.3, 0.055), benchWoodMat);
    back.position.set(0, 0.64, -0.15);
    back.rotation.x = -0.12;
    back.castShadow = true;
    [-0.45, 0.45].forEach((bx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.32), ironMat);
      leg.position.set(bx, 0.21, 0);
      leg.castShadow = true;
      bGroup.add(leg);
    });
    const bShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), shadowMat);
    bShadow.rotation.x = -Math.PI / 2;
    bShadow.position.y = 0.018;
    bGroup.add(seat, back, bShadow);
    stage.add(bGroup);
  };

  const addStreetLamp = (x: number, z: number) => {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, z);
    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.14, 10), ironMat);
    sBase.position.y = 0.07;
    const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 2.05, 8), ironMat);
    sPole.position.y = 1.05;
    sPole.castShadow = true;
    const lanternGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.1, 0.24, 6),
      new THREE.MeshStandardMaterial({
        color: 0xfff5d6,
        emissive: 0xfcd378,
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    );
    lanternGlow.position.y = 2.16;
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 6), ironMat);
    lanternCap.position.y = 2.34;
    const sShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), shadowMat);
    sShadow.rotation.x = -Math.PI / 2;
    sShadow.position.y = 0.018;
    lamp.add(sBase, sPole, lanternGlow, lanternCap, sShadow);
    stage.add(lamp);
  };

  // Continuous outdoor walkway ground wrapping BOTH sides outside the office walls
  const rightOutdoorBase = new THREE.Mesh(new THREE.PlaneGeometry(28, 23.2), outdoorPavingMat);
  rightOutdoorBase.rotation.x = -Math.PI / 2;
  rightOutdoorBase.position.set(14, 0, 2.6);
  rightOutdoorBase.receiveShadow = true;
  stage.add(rightOutdoorBase);

  const leftFrontApron = new THREE.Mesh(new THREE.PlaneGeometry(17, 11.8), outdoorPavingMat);
  leftFrontApron.rotation.x = -Math.PI / 2;
  leftFrontApron.position.set(-8.5, 0.001, 8.18);
  leftFrontApron.receiveShadow = true;
  stage.add(leftFrontApron);

  const leftSideWalkway = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 6.4), outdoorPavingMat);
  leftSideWalkway.rotation.x = -Math.PI / 2;
  leftSideWalkway.position.set(-12.36, 0.001, -0.92);
  leftSideWalkway.receiveShadow = true;
  stage.add(leftSideWalkway);

  const leftRearWalkway = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 5.4), outdoorPavingMat);
  leftRearWalkway.rotation.x = -Math.PI / 2;
  leftRearWalkway.position.set(-8.75, 0.002, -6.42);
  leftRearWalkway.receiveShadow = true;
  stage.add(leftRearWalkway);

  // LEFT-SIDE NEIGHBORHOOD PARK immediately outside the left glass wall (x <= -8.42)
  const leftParkLawn = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 7.6), parkGrassMat);
  leftParkLawn.rotation.x = -Math.PI / 2;
  leftParkLawn.position.set(-12.75, 0.006, 0.25);
  leftParkLawn.receiveShadow = true;
  stage.add(leftParkLawn);

  const leftParkCurb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 7.6), curbMat);
  leftParkCurb.position.set(-8.45, 0.025, 0.25);
  leftParkCurb.receiveShadow = true;
  stage.add(leftParkCurb);

  // Winding stone stepping slabs through the left-side park
  [
    [-8.95, 2.55, 0.65, 0.44],
    [-9.42, 1.72, 0.68, 0.44],
    [-9.78, 0.84, 0.72, 0.46],
    [-9.56, -0.15, 0.68, 0.44],
    [-9.12, -1.12, 0.66, 0.44],
    [-8.88, -2.18, 0.64, 0.44],
  ].forEach(([sx, sz, sw, sd]) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.018, sd), parkPathMat);
    slab.position.set(sx, 0.013, sz);
    slab.receiveShadow = true;
    stage.add(slab);
  });

  // Low green border hedge right outside the front of the office & left sidewalk
  const frontHedge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.34), hedgeMat);
  frontHedge.position.set(-6.0, 0.14, 2.58);
  frontHedge.castShadow = true;
  frontHedge.receiveShadow = true;
  stage.add(frontHedge);

  addParkTree(-8.95, -2.95, 1.05);
  addParkTree(-10.1, -0.7, 1.15);
  addParkTree(-8.9, 1.9, 0.96);
  addParkTree(-10.55, 3.1, 1.08);
  addParkBench(-9.25, 0.32, Math.PI * 0.46);
  addStreetLamp(-8.22, -3.55);

  // Small park shrubs along the left park edge
  [
    [-8.78, -0.35, 0.22],
    [-8.82, 0.92, 0.25],
    [-9.65, 2.25, 0.24],
    [-7.35, 2.58, 0.22],
  ].forEach(([bx, bz, br]) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 0), bushMat);
    bush.position.set(bx, br * 0.72, bz);
    bush.castShadow = true;
    stage.add(bush);
  });

  // Sidewalk curb line beside the center card column's right edge
  const curbLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 14.2), curbMat);
  curbLine.position.set(2.74, 0.02, 2.1);
  curbLine.receiveShadow = true;
  stage.add(curbLine);

  // OLD-SCHOOL COBBLESTONE PAVING (Arnavut Kaldırımı) under the right-side waiting crowd
  const cobbleMortarCanvas = document.createElement('canvas');
  cobbleMortarCanvas.width = 256;
  cobbleMortarCanvas.height = 256;
  const mortarCtx = cobbleMortarCanvas.getContext('2d');
  if (mortarCtx) {
    mortarCtx.fillStyle = '#929ba6';
    mortarCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const gx = (i * 73) % 256;
      const gy = (i * 139) % 256;
      mortarCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(25,32,40,0.09)';
      mortarCtx.fillRect(gx, gy, 3, 3);
    }
  }
  const mortarTex = new THREE.CanvasTexture(cobbleMortarCanvas);
  mortarTex.colorSpace = THREE.SRGBColorSpace;
  mortarTex.wrapS = THREE.RepeatWrapping;
  mortarTex.wrapT = THREE.RepeatWrapping;
  mortarTex.repeat.set(16, 16);

  const cobbleBed = new THREE.Mesh(
    new THREE.PlaneGeometry(10.2, 9.2),
    new THREE.MeshStandardMaterial({ map: mortarTex, roughness: 0.96 })
  );
  cobbleBed.rotation.x = -Math.PI / 2;
  cobbleBed.position.set(7.92, 0.004, 0.6);
  cobbleBed.receiveShadow = true;
  stage.add(cobbleBed);

  // Beveled rounded cobblestone geometry rendered cleanly via a single InstancedMesh
  const stoneShape = new THREE.Shape();
  const sw = 0.145;
  const sd = 0.105;
  const sr = 0.032;
  stoneShape.moveTo(-sw + sr, -sd);
  stoneShape.lineTo(sw - sr, -sd);
  stoneShape.quadraticCurveTo(sw, -sd, sw, -sd + sr);
  stoneShape.lineTo(sw, sd - sr);
  stoneShape.quadraticCurveTo(sw, sd, sw - sr, sd);
  stoneShape.lineTo(-sw + sr, sd);
  stoneShape.quadraticCurveTo(-sw, sd, -sw, sd - sr);
  stoneShape.lineTo(-sw, -sd + sr);
  stoneShape.quadraticCurveTo(-sw, -sd, -sw + sr, -sd);

  const cobbleGeo = new THREE.ExtrudeGeometry(stoneShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  cobbleGeo.rotateX(-Math.PI / 2);

  const cobbleCols = 28;
  const cobbleRows = 32;
  const cobbleCount = cobbleCols * cobbleRows;
  const cobbleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.89,
    metalness: 0.04,
  });
  const cobbleInstanced = new THREE.InstancedMesh(cobbleGeo, cobbleMat, cobbleCount);
  cobbleInstanced.receiveShadow = true;

  const stonePalette = [
    new THREE.Color(0xcbd2da),
    new THREE.Color(0xbec6d0),
    new THREE.Color(0xd5dbe2),
    new THREE.Color(0xb3bcc7),
    new THREE.Color(0xc9c5bc),
    new THREE.Color(0xd2cec4),
  ];
  const dummy = new THREE.Object3D();
  let cIdx = 0;
  for (let r = 0; r < cobbleRows; r++) {
    const zBase = -3.72 + r * 0.275;
    const rowOffset = r % 2 === 0 ? 0 : 0.175;
    for (let c = 0; c < cobbleCols; c++) {
      const seedHash = Math.abs(Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233) * 43758.5453);
      const frac1 = seedHash % 1;
      const frac2 = (seedHash * 3.17) % 1;
      const xPos = 2.98 + c * 0.35 + rowOffset + (frac1 - 0.5) * 0.025;
      const zPos = zBase + (frac2 - 0.5) * 0.022;
      dummy.position.set(xPos, 0.004, zPos);
      dummy.rotation.set(0, (frac1 - 0.5) * 0.12, 0);
      dummy.scale.set(0.92 + frac1 * 0.16, 0.85 + frac2 * 0.3, 0.92 + frac2 * 0.16);
      dummy.updateMatrix();
      cobbleInstanced.setMatrixAt(cIdx, dummy.matrix);
      cobbleInstanced.setColorAt(cIdx, stonePalette[Math.floor(frac1 * stonePalette.length)]);
      cIdx++;
    }
  }
  cobbleInstanced.instanceMatrix.needsUpdate = true;
  if (cobbleInstanced.instanceColor) cobbleInstanced.instanceColor.needsUpdate = true;
  cobbleInstanced.computeBoundingSphere();
  stage.add(cobbleInstanced);

  // Street-side near & far curbs positioned cleanly BEHIND the z = -3.72 office back wall across the whole stage
  const streetCurb = new THREE.Mesh(new THREE.BoxGeometry(31.0, 0.07, 0.16), curbMat);
  streetCurb.position.set(1.5, 0.035, -4.08);
  streetCurb.receiveShadow = true;
  stage.add(streetCurb);

  const farCurb = new THREE.Mesh(new THREE.BoxGeometry(31.0, 0.06, 0.14), curbMat);
  farCurb.position.set(1.5, 0.03, -6.62);
  farCurb.receiveShadow = true;
  stage.add(farCurb);

  // Dark asphalt road running strictly BEHIND the office glass wall and sidewalk (z = -4.12 to -6.58)
  const asphaltRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(31.2, 2.46),
    new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.92 })
  );
  asphaltRoad.rotation.x = -Math.PI / 2;
  asphaltRoad.position.set(1.5, 0.012, -5.35);
  asphaltRoad.receiveShadow = true;
  stage.add(asphaltRoad);

  // Crisp dashed white road lane stripes along the asphalt behind the office & buildings
  const roadStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  for (let sx = -12.0; sx <= 14.5; sx += 1.35) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.09), roadStripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(sx, 0.016, -5.35);
    stage.add(stripe);
  }

  // Pedestrian zebra crosswalk near the right entrance corridor
  for (let cz = -6.18; cz <= -4.48; cz += 0.34) {
    const zebra = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.18), roadStripeMat);
    zebra.rotation.x = -Math.PI / 2;
    zebra.position.set(3.48, 0.017, cz);
    stage.add(zebra);
  }

  // Far-side sidewalk + green park strip behind the road across BOTH left and right sides
  const farSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(31.2, 1.35), parkPathMat);
  farSidewalk.rotation.x = -Math.PI / 2;
  farSidewalk.position.set(1.5, 0.014, -7.25);
  stage.add(farSidewalk);

  const farParkGrass = new THREE.Mesh(new THREE.PlaneGeometry(31.2, 3.2), parkGrassMat);
  farParkGrass.rotation.x = -Math.PI / 2;
  farParkGrass.position.set(1.5, 0.011, -8.85);
  farParkGrass.receiveShadow = true;
  stage.add(farParkGrass);

  // Left-side rear park grass clearing visible straight through the back office glass
  const leftRearParkPatch = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), parkGrassMat);
  leftRearParkPatch.rotation.x = -Math.PI / 2;
  leftRearParkPatch.position.set(-4.3, 0.015, -7.75);
  leftRearParkPatch.receiveShadow = true;
  stage.add(leftRearParkPatch);

  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7fa0b5,
    emissive: 0xf7e7be,
    emissiveIntensity: 0.18,
    roughness: 0.35,
  });

  const buildingSpecs = [
    // Left-rear town buildings visible across the street behind the office glass
    { x: -8.9, z: -7.78, w: 1.9, h: 2.1, d: 1.35, wall: 0xdfd0ba, trim: 0x6f5542, awning: 0x5c8d76 },
    { x: -6.8, z: -7.78, w: 1.8, h: 1.85, d: 1.32, wall: 0xd2dce0, trim: 0x4b5c66, awning: 0xb4433b },
    // Right-side street buildings
    { x: 3.7, z: -7.65, w: 1.85, h: 2.05, d: 1.35, wall: 0xd9b89c, trim: 0x8a5843, awning: 0xb4433b },
    { x: 5.75, z: -7.65, w: 2.05, h: 2.45, d: 1.4, wall: 0xc9d2d4, trim: 0x4b5c66, awning: 0x5c8d76 },
    { x: 8.65, z: -7.65, w: 1.95, h: 1.95, d: 1.35, wall: 0xe6d3a7, trim: 0x7c6438, awning: 0x557a95 },
    { x: 10.75, z: -7.65, w: 2.1, h: 2.15, d: 1.4, wall: 0xd8c3bd, trim: 0x6f4a45, awning: 0x8f5b42 },
  ];

  buildingSpecs.forEach((b) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, 0, b.z);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: b.wall, roughness: 0.88 })
    );
    body.position.y = b.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    bGroup.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(b.w + 0.12, 0.12, b.d + 0.12),
      new THREE.MeshStandardMaterial({ color: b.trim, roughness: 0.72 })
    );
    roof.position.y = b.h + 0.06;
    bGroup.add(roof);

    // Shopfront awning facing the asphalt street (+Z)
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(b.w * 0.78, 0.12, 0.34),
      new THREE.MeshStandardMaterial({ color: b.awning, roughness: 0.75 })
    );
    awning.position.set(0, 0.92, b.d / 2 + 0.15);
    awning.rotation.x = 0.24;
    bGroup.add(awning);

    // Upper-story windows
    [-b.w * 0.25, b.w * 0.25].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.44), windowGlassMat);
      win.position.set(wx, 1.56, b.d / 2 + 0.01);
      bGroup.add(win);
      if (b.h > 2.2) {
        const winTop = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), windowGlassMat);
        winTop.position.set(wx, 2.14, b.d / 2 + 0.01);
        bGroup.add(winTop);
      }
    });

    stage.add(bGroup);
  });

  // Right-side pocket park clearing between buildings 2 & 3 (x = 7.22)
  const rightPocketPark = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), parkGrassMat);
  rightPocketPark.rotation.x = -Math.PI / 2;
  rightPocketPark.position.set(7.22, 0.016, -7.75);
  rightPocketPark.receiveShadow = true;
  stage.add(rightPocketPark);
  addParkTree(7.22, -7.85, 1.04);

  // Right-side green park planter strip near the rear sidewalk edge + benches + lampposts
  const rightPlanterBed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.56), parkGrassMat);
  rightPlanterBed.position.set(4.55, 0.035, -3.76);
  rightPlanterBed.receiveShadow = true;
  stage.add(rightPlanterBed);

  addParkBench(6.25, -3.76, 0);
  addParkBench(-4.3, -7.15, 0);
  addStreetLamp(7.85, -3.88);
  addStreetLamp(-5.55, -6.9);

  // Outdoor park trees on both left rear clearing and right sidewalk curb
  addParkTree(4.18, -3.76, 0.98);
  addParkTree(5.05, -3.78, 0.82);
  addParkTree(9.15, -3.86, 1.06);
  addParkTree(-4.85, -7.65, 1.08);
  addParkTree(-3.45, -7.35, 0.96);

  // Potted indoor plants (left office)
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc27b5c, roughness: 0.78 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3f332b, roughness: 0.95 });
  [
    { x: -6.15, z: -2.72, scale: 1.0 },
    { x: -3.72, z: -3.1, scale: 0.85 },
  ].forEach(({ x, z, scale }) => {
    const plant = new THREE.Group();
    plant.position.set(x, 0, z);
    plant.scale.setScalar(scale);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.38, 12), potMat);
    pot.position.y = 0.18;
    pot.castShadow = true;
    pot.receiveShadow = true;
    plant.add(pot);

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12), soilMat);
    soil.position.y = 0.35;
    plant.add(soil);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.5, 8), trunkMat);
    trunk.position.y = 0.6;
    trunk.castShadow = true;
    plant.add(trunk);

    const crownMain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), indoorLeafMat);
    crownMain.position.set(0, 0.98, 0);
    crownMain.castShadow = true;
    plant.add(crownMain);

    const crownSide = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), indoorLeafMat);
    crownSide.position.set(0.16, 0.86, 0.08);
    crownSide.castShadow = true;
    plant.add(crownSide);

    const disc = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), shadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.015;
    plant.add(disc);

    stage.add(plant);
  });

  // Ofis Su Sebili (composite water dispenser with 19L damacana jug, hot/cold taps, drip tray & cup tube)
  const waterCooler = new THREE.Group();
  waterCooler.position.set(-4.48, 0, -3.18);
  waterCooler.rotation.y = 0.16;

  const coolerBodyMat = new THREE.MeshStandardMaterial({ color: 0xf9fafb, roughness: 0.38, metalness: 0.04 });
  const coolerTrimMat = new THREE.MeshStandardMaterial({ color: 0x2f353d, roughness: 0.45, metalness: 0.4 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e8, roughness: 0.22, metalness: 0.78 });
  const jugMat = new THREE.MeshStandardMaterial({
    color: 0x99d9f7,
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
    metalness: 0.08,
  });
  const waterCoreMat = new THREE.MeshStandardMaterial({
    color: 0x5ab7eb,
    transparent: true,
    opacity: 0.46,
    roughness: 0.18,
  });

  const coolerCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.36), coolerBodyMat);
  coolerCabinet.position.y = 0.46;
  coolerCabinet.castShadow = true;
  coolerCabinet.receiveShadow = true;
  waterCooler.add(coolerCabinet);

  const coolerTopCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 16), coolerBodyMat);
  coolerTopCollar.position.y = 0.945;
  waterCooler.add(coolerTopCollar);

  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.12), coolerTrimMat);
  dripTray.position.set(0, 0.54, 0.16);
  waterCooler.add(dripTray);

  const tapPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.025), chromeMat);
  tapPanel.position.set(0, 0.73, 0.18);
  waterCooler.add(tapPanel);

  // Cold (blue) and Hot (red) taps
  const coldTap = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.055, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 })
  );
  coldTap.position.set(-0.055, 0.72, 0.21);
  const hotTap = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.055, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  hotTap.position.set(0.055, 0.72, 0.21);
  waterCooler.add(coldTap, hotTap);

  // Cup dispenser tube mounted on the right side
  const cupTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 12), coolerBodyMat);
  cupTube.position.set(0.21, 0.72, 0.02);
  cupTube.castShadow = true;
  const cupCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.025, 12), coolerTrimMat);
  cupCap.position.set(0.21, 0.845, 0.02);
  waterCooler.add(cupTube, cupCap);

  // Translucent 19L damacana jug + water volume inside
  const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.07, 0.09, 14), jugMat);
  jugNeck.position.y = 1.005;
  const jugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.36, 16), jugMat);
  jugBody.position.y = 1.23;
  jugBody.castShadow = true;
  const waterFill = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.25, 14), waterCoreMat);
  waterFill.position.y = 1.18;
  const jugCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.145, 0.06, 14), jugMat);
  jugCrown.position.y = 1.44;
  waterCooler.add(jugNeck, jugBody, waterFill, jugCrown);

  const coolerShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), shadowMat);
  coolerShadow.rotation.x = -Math.PI / 2;
  coolerShadow.position.y = 0.018;
  waterCooler.add(coolerShadow);

  stage.add(waterCooler);

  return stage;
}

export function createConsultationDesk(shadowTex: THREE.CanvasTexture): THREE.Group {
  const desk = new THREE.Group();
  desk.position.set(DESK_POSITION.x, 0, DESK_POSITION.z);
  desk.rotation.y = -0.22;

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xb98d61,
    roughness: 0.62,
    metalness: 0.04,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x262626,
    roughness: 0.35,
    metalness: 0.55,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.25,
    metalness: 0.8,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xfffcf2,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const mugMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f5,
    roughness: 0.3,
    metalness: 0.05,
  });

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.085, 1.58), woodMat);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  desk.add(top);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 1.4), woodMat);
  apron.position.set(0.32, 0.55, 0);
  apron.castShadow = true;
  desk.add(apron);

  const legGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.74, 8);
  [
    [-0.36, -0.65],
    [0.36, -0.65],
    [-0.36, 0.65],
    [0.36, 0.65],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.37, lz);
    leg.castShadow = true;
    desk.add(leg);
  });

  // Open Laptop facing the seated consultant (-X)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 0.83, -0.04);
  laptopGroup.rotation.y = 0.12;

  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.4), metalMat);
  laptopBase.castShadow = true;
  laptopGroup.add(laptopBase);

  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.26, 0.4), metalMat);
  laptopLid.position.set(0.15, 0.13, 0);
  laptopLid.rotation.z = -0.22;
  laptopLid.castShadow = true;
  laptopGroup.add(laptopLid);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), screenMat);
  screen.position.set(0.135, 0.13, 0);
  screen.rotation.y = -Math.PI / 2;
  screen.rotation.x = 0.22;
  laptopGroup.add(screen);
  desk.add(laptopGroup);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.054, 0.13, 12), mugMat);
  mug.position.set(0.07, 0.89, 0.44);
  mug.castShadow = true;
  desk.add(mug);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  desk.add(shadow);

  return desk;
}

export function createSeatedConsultant(shadowTex: THREE.CanvasTexture): ConsultantRig {
  const root = new THREE.Group();
  root.position.set(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z);
  root.rotation.y = -0.22;

  const chairMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.72 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xeac2a4, roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x261f1b, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.88 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.48), chairMat);
  seat.position.set(-0.08, 0.44, 0);
  seat.castShadow = true;
  root.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.52, 0.46), chairMat);
  backrest.position.set(-0.29, 0.71, 0);
  backrest.castShadow = true;
  root.add(backrest);

  [
    [-0.27, -0.19],
    [0.11, -0.19],
    [-0.27, 0.19],
    [0.11, 0.19],
  ].forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.43, 8), chairMat);
    leg.position.set(cx, 0.215, cz);
    root.add(leg);
  });

  const thighs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.34), pantsMat);
  thighs.position.set(0.06, 0.53, 0);
  root.add(thighs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.48, 0.42), sweaterMat);
  torso.position.set(-0.08, 0.79, 0);
  torso.castShadow = true;
  root.add(torso);

  const headGroup = new THREE.Group();
  headGroup.position.set(-0.05, 1.14, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.1, 0.29), hairMat);
  hair.position.set(-0.02, 0.12, 0);
  headGroup.add(hair);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x191919, roughness: 0.3 });
  [-0.055, 0.055].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.032), eyeMat);
    eye.position.set(0.13, 0.02, ez);
    headGroup.add(eye);
  });

  root.add(headGroup);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.04, 0.94, -0.25);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), sweaterMat);
  leftArm.position.set(0.15, -0.06, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.04, 0.94, 0.25);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), sweaterMat);
  rightArm.position.set(0.15, -0.06, 0);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  root.add(rightArmPivot);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  return { root, headGroup, leftArmPivot, rightArmPivot };
}

export function createVisitorRig(
  seedKey: string,
  shadowTex: THREE.CanvasTexture,
  options?: { showBubbleSprite?: boolean }
): VisitorRig {
  const showBubbleSprite = options?.showBubbleSprite ?? true;
  const seed = hashString(seedKey);
  const jacketHex = VISITOR_COLORS[seed % VISITOR_COLORS.length];
  const skinHex = SKIN_TONES[(seed >> 2) % SKIN_TONES.length];
  const hairHex = HAIR_TONES[(seed >> 4) % HAIR_TONES.length];

  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketHex, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.74 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.45 });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0, 0.44, -0.095);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 0.12), pantsMat);
  leftLeg.position.y = -0.21;
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.13), shoeMat);
  leftShoe.position.set(-0.03, -0.4, 0);
  leftLegPivot.add(leftLeg, leftShoe);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0, 0.44, 0.095);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 0.12), pantsMat);
  rightLeg.position.y = -0.21;
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.13), shoeMat);
  rightShoe.position.set(-0.03, -0.4, 0);
  rightLegPivot.add(rightLeg, rightShoe);
  bodyGroup.add(rightLegPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.46, 0.38), jacketMat);
  torso.position.set(0, 0.69, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const hatColors = [0x2c2c2e, 0x7c3f34, 0x3b5249, 0x35465e, 0x8f6b3e];
  const scarfColors = [0xb4654a, 0x4f7572, 0xc7a356, 0x7e6b9e];
  const headStyle = seed % 6;
  const hatMat = new THREE.MeshStandardMaterial({
    color: hatColors[(seed >> 1) % hatColors.length],
    roughness: 0.72,
  });

  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.065, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.85 })
  );
  collar.position.set(0, 0.92, 0);
  bodyGroup.add(collar);

  // Occasional warm scarf around visitor neck
  if ((seed >> 5) % 4 === 0) {
    const scarfMat = new THREE.MeshStandardMaterial({
      color: scarfColors[(seed >> 3) % scarfColors.length],
      roughness: 0.82,
    });
    const scarfWrap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.075, 0.36), scarfMat);
    scarfWrap.position.set(0, 0.955, 0);
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.1), scarfMat);
    scarfTail.position.set(-0.145, 0.82, 0.07);
    bodyGroup.add(scarfWrap, scarfTail);
  }

  // Occasional backpack on visitor's back (+X in -X forward coords)
  if ((seed >> 6) % 5 === 0) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.34, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x5c4b3b, roughness: 0.78 })
    );
    pack.position.set(0.18, 0.71, 0);
    pack.castShadow = true;
    bodyGroup.add(pack);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.1, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  if (headStyle === 0) {
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), hairMat);
    hair.position.set(0.01, 0.118, 0);
    headGroup.add(hair);
  } else if (headStyle === 1) {
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), hairMat);
    hairTop.position.set(0.01, 0.118, 0);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), hairMat);
    bun.position.set(0.15, 0.1, 0);
    headGroup.add(hairTop, bun);
  } else if (headStyle === 2) {
    // Baseball cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), hatMat);
    cap.position.set(0, 0.125, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.25), hatMat);
    brim.position.set(-0.17, 0.085, 0);
    headGroup.add(cap, brim);
  } else if (headStyle === 3) {
    // Cozy knit beanie with cuff & pom-pom
    const beanie = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.13, 0.275), hatMat);
    beanie.position.set(0, 0.14, 0);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.055, 0.295), hatMat);
    cuff.position.set(0, 0.105, 0);
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.9 })
    );
    pom.position.set(0.01, 0.225, 0);
    headGroup.add(beanie, cuff, pom);
  } else if (headStyle === 4) {
    // Stylish wide-brim fedora / bucket hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.026, 14), hatMat);
    brim.position.set(0, 0.11, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.12, 12), hatMat);
    crown.position.set(0, 0.175, 0);
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.162, 0.162, 0.025, 12),
      new THREE.MeshStandardMaterial({ color: 0x191919, roughness: 0.6 })
    );
    ribbon.position.set(0, 0.132, 0);
    headGroup.add(brim, crown, ribbon);
  } else {
    // Hair + over-ear headphones
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), hairMat);
    hair.position.set(0.01, 0.118, 0);
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.31),
      new THREE.MeshStandardMaterial({ color: 0x242426, roughness: 0.45 })
    );
    band.position.set(0, 0.165, 0);
    headGroup.add(hair, band);
    [-0.145, 0.145].forEach((hz) => {
      const cup = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.095, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x242426, roughness: 0.4 })
      );
      cup.position.set(0, 0.01, hz);
      headGroup.add(cup);
    });
  }

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x191919, roughness: 0.3 });
  [-0.05, 0.05].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.028), eyeMat);
    eye.position.set(-0.125, 0.018, ez);
    headGroup.add(eye);
  });

  // Occasional glasses frame
  if ((seed >> 3) % 4 === 0) {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, roughness: 0.3 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 0.21), glassMat);
    bridge.position.set(-0.132, 0.022, 0);
    headGroup.add(bridge);
    [-0.055, 0.055].forEach((gz) => {
      const lens = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.048, 0.068),
        new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.25, metalness: 0.3 })
      );
      lens.position.set(-0.132, 0.018, gz);
      headGroup.add(lens);
    });
  }

  bodyGroup.add(headGroup);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 0.86, -0.245);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.1), jacketMat);
  leftArm.position.y = -0.16;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0, 0.86, 0.245);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.1), jacketMat);
  rightArm.position.y = -0.16;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  // Varied tangible prop held in visitor's right hand (letter envelope, folded paper, notebook, or cup)
  const propType = seed % 4;
  if (propType === 0) {
    // Sealed cream envelope with tiny terracotta wax dot
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.024),
      new THREE.MeshStandardMaterial({ color: 0xfffcf5, roughness: 0.65 })
    );
    env.position.set(-0.08, -0.34, 0.01);
    env.rotation.set(0.15, 0.35, -0.2);
    const seal = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.036, 0.028),
      new THREE.MeshStandardMaterial({ color: 0xb4654a, roughness: 0.45 })
    );
    seal.position.set(-0.08, -0.34, 0.014);
    seal.rotation.set(0.15, 0.35, -0.2);
    rightArmPivot.add(env, seal);
  } else if (propType === 1) {
    // Folded note sheet
    const note = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.78 })
    );
    note.position.set(-0.07, -0.34, 0);
    note.rotation.set(0.1, 0.2, 0.18);
    rightArmPivot.add(note);
  } else if (propType === 2) {
    // Pocket notebook
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.19, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x4f6d7a, roughness: 0.7 })
    );
    book.position.set(-0.07, -0.35, 0);
    book.rotation.y = 0.25;
    rightArmPivot.add(book);
  } else {
    // Warm coffee cup
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.04, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.5 })
    );
    cup.position.set(-0.07, -0.34, 0);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.054, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.4 })
    );
    lid.position.set(-0.07, -0.265, 0);
    rightArmPivot.add(cup, lid);
  }

  bodyGroup.add(rightArmPivot);

  // Subtle hover/focus ground ring under visitor
  const focusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 0.38, 20),
    new THREE.MeshBasicMaterial({
      color: 0x191919,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    })
  );
  focusRing.rotation.x = -Math.PI / 2;
  focusRing.position.y = 0.042;
  root.add(focusRing);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.032;
  root.add(shadow);

  // Tight invisible proxy hitbox matching torso/head profile so all 28 back-row heads stay reachable
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.23, 1.44, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.76;
  root.add(hitMesh);

  // Question / Reaction Speech Bubble Sprite (used for Left Queue slots — fixed world dimensions)
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 512;
  bubbleCanvas.height = 256;
  const bubbleTexture = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTexture.colorSpace = THREE.SRGBColorSpace;
  const spriteMat = new THREE.SpriteMaterial({
    map: bubbleTexture,
    transparent: true,
    depthWrite: false,
  });
  const bubbleSprite = new THREE.Sprite(spriteMat);
  bubbleSprite.scale.set(0.95, 0.47, 1);
  bubbleSprite.position.set(0, 1.66, 0);
  bubbleSprite.visible = showBubbleSprite;
  bodyGroup.add(bubbleSprite);

  const rig: VisitorRig = {
    root,
    bodyGroup,
    headGroup,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    hitMesh,
    focusRing,
    bubbleSprite,
    bubbleTexture,
    bubbleCanvas,
    currentMode: null,
    currentLabel: '',
  };

  if (showBubbleSprite) {
    updateVisitorBubble(rig, 'waiting', '?');
  }
  return rig;
}

export function createSecurityBarrierRig(
  shadowTex: THREE.CanvasTexture
): SecurityBarrierRig {
  const root = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.28,
    metalness: 0.78,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0xa21d26,
    roughness: 0.72,
    metalness: 0.05,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });

  // Two brass stanchions standing right beside the RIGHT border of the center card column
  const postX = SECURITY_GATE_POS.x;
  const postNorthZ = -0.48;
  const postSouthZ = 0.56;

  [postNorthZ, postSouthZ].forEach((pz) => {
    const post = new THREE.Group();
    post.position.set(postX, 0, pz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 14), brassMat);
    base.position.y = 0.025;
    base.castShadow = true;
    post.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.76, 10), brassMat);
    pole.position.y = 0.4;
    pole.castShadow = true;
    post.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), brassMat);
    finial.position.y = 0.8;
    finial.castShadow = true;
    post.add(finial);

    const pShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), shadowMat);
    pShadow.rotation.x = -Math.PI / 2;
    pShadow.position.y = 0.02;
    post.add(pShadow);

    root.add(post);
  });

  // Hinged Crimson Velvet Rope spanning between the two stanchions (rotates UP via -rotation.x)
  const ropePivot = new THREE.Group();
  ropePivot.position.set(postX, 0.74, postNorthZ);

  const ropeSpanZ = postSouthZ - postNorthZ;
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.15, ropeSpanZ * 0.35),
    new THREE.Vector3(0, -0.17, ropeSpanZ * 0.5),
    new THREE.Vector3(0, -0.15, ropeSpanZ * 0.65),
    new THREE.Vector3(0, 0, ropeSpanZ),
  ]);
  const ropeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(ropeCurve, 18, 0.032, 8, false),
    velvetMat
  );
  ropeMesh.castShadow = true;
  ropePivot.add(ropeMesh);

  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 10), brassMat);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(0, 0, ropeSpanZ - 0.02);
  ropePivot.add(clasp);

  root.add(ropePivot);

  // Stylized Security Guard standing on the right entrance beside the north stanchion,
  // angled slightly inward to compensate for the right-flank camera perspective
  const guardGroup = new THREE.Group();
  guardGroup.position.set(3.18, 0, -0.88);
  guardGroup.rotation.y = 1.18;

  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1b2433, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.85 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x8f1d24, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3b898, roughness: 0.58 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.42 });
  const shadesMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.2, metalness: 0.35 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 });

  [-0.1, 0.1].forEach((lz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.13), suitMat);
    leg.position.set(0, 0.24, lz);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.14), shoeMat);
    shoe.position.set(-0.03, 0.04, lz);
    guardGroup.add(leg, shoe);
  });

  // Broad security torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.5, 0.44), suitMat);
  torso.position.set(0, 0.71, 0);
  torso.castShadow = true;
  guardGroup.add(torso);

  // White shirt V & red tie on front (-X)
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.14), shirtMat);
  shirt.position.set(-0.142, 0.84, 0);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.045), tieMat);
  tie.position.set(-0.146, 0.82, 0);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 8), brassMat);
  badge.rotation.z = Math.PI / 2;
  badge.position.set(-0.15, 0.82, -0.12);
  guardGroup.add(shirt, tie, badge);

  const guardHeadGroup = new THREE.Group();
  guardHeadGroup.position.set(0, 1.14, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), skinMat);
  head.castShadow = true;
  guardHeadGroup.add(head);

  // Peaked security cap + silver emblem
  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.3), suitMat);
  capCrown.position.set(0.01, 0.13, 0);
  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.028, 0.26), shoeMat);
  capVisor.position.set(-0.18, 0.092, 0);
  const capBadge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.055), silverMat);
  capBadge.position.set(-0.15, 0.14, 0);
  guardHeadGroup.add(capCrown, capVisor, capBadge);

  // Dark sunglasses + tiny earpiece
  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.065, 0.22), shadesMat);
  shades.position.set(-0.132, 0.025, 0);
  const earpiece = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), silverMat);
  earpiece.position.set(0.01, -0.01, 0.14);
  guardHeadGroup.add(shades, earpiece);

  guardGroup.add(guardHeadGroup);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 0.88, -0.27);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.11), suitMat);
  leftArm.position.y = -0.17;
  leftArm.castShadow = true;
  const leftGlove = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.11), skinMat);
  leftGlove.position.y = -0.37;
  leftArmPivot.add(leftArm, leftGlove);
  guardGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0, 0.88, 0.27);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.11), suitMat);
  rightArm.position.y = -0.17;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  guardGroup.add(rightArmPivot);

  const gShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), shadowMat);
  gShadow.rotation.x = -Math.PI / 2;
  gShadow.position.y = 0.025;
  guardGroup.add(gShadow);

  root.add(guardGroup);

  return {
    root,
    guardGroup,
    guardHeadGroup,
    rightArmPivot,
    leftArmPivot,
    ropePivot,
  };
}

export function createBirdRig(variant: number): BirdRig {
  const root = new THREE.Group();
  const plumage = variant % 2 === 0 ? 0xf8fafc : 0xe2e8f0;
  const wingTipColor = variant % 2 === 0 ? 0x64748b : 0x475569;

  const bodyMat = new THREE.MeshStandardMaterial({ color: plumage, roughness: 0.72 });
  const wingMat = new THREE.MeshStandardMaterial({ color: wingTipColor, roughness: 0.68 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xe89c38, roughness: 0.45 });

  // Forward direction in local space is +X so lookAt/atan2 yaw aligns naturally
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bodyMat);
  torso.scale.set(1.7, 0.85, 0.95);
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bodyMat);
  head.position.set(0.14, 0.045, 0);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.065, 6), beakMat);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.21, 0.04, 0);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.08), wingMat);
  tail.position.set(-0.18, 0.02, 0);
  tail.rotation.z = 0.12;

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.05, 0);
  wingShape.lineTo(-0.07, 0);
  wingShape.lineTo(-0.04, 0.25);
  wingShape.lineTo(0.03, 0.21);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.012,
    bevelEnabled: false,
  });
  wingGeo.rotateX(Math.PI / 2);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(0.02, 0.03, -0.05);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.rotation.y = Math.PI;
  leftWing.castShadow = true;
  leftWingPivot.add(leftWing);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.02, 0.03, 0.05);
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.castShadow = true;
  rightWingPivot.add(rightWing);

  root.add(torso, head, beak, tail, leftWingPivot, rightWingPivot);
  return { root, leftWingPivot, rightWingPivot };
}

