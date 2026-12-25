import * as THREE from 'three';
import {
  getCertificateBySlot,
  type CertificateMeta,
  type CertificateTrio,
  type CertificateVariant,
} from '../components/CertificateModal';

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
  bubbleSprite: THREE.Sprite | null;
  bubbleTexture: THREE.CanvasTexture | null;
  bubbleCanvas: HTMLCanvasElement | null;
  currentMode: BubbleMode | null;
  currentLabel: string;
}

export interface ConsultantRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
}

export interface DeskRig {
  group: THREE.Group;
  laptopLidPivot: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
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

// Sort crowd slots by proximity to the right security entrance gate so the initial small crowd
// clusters naturally near the office door and expands organically outward as answers accrue.
export const CROWD_FILL_ORDER: readonly number[] = RIGHT_CROWD_SLOTS.map((slot, idx) => ({
  idx,
  dist: Math.hypot((slot.x - 3.55) * 1.05, slot.z - 0.25),
}))
  .sort((a, b) => a.dist - b.dist)
  .map((entry) => entry.idx);

export const CROWD_RANK_BY_SLOT: readonly number[] = (() => {
  const ranks = new Array<number>(RIGHT_CROWD_SLOTS.length).fill(0);
  CROWD_FILL_ORDER.forEach((slotIdx, rank) => {
    ranks[slotIdx] = rank;
  });
  return ranks;
})();

export interface DeskNameplateHandle {
  group: THREE.Group;
  update: (advisorName: string) => void;
  dispose: () => void;
}

export interface CertificateHitTarget {
  variant: CertificateVariant;
  mesh: THREE.Mesh;
  frameGroup: THREE.Group;
}

export interface OfficeCertificatesHandle {
  group: THREE.Group;
  hitTargets: CertificateHitTarget[];
  update: (advisorName: string, answeredCount: number) => void;
  dispose: () => void;
}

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

const _projVec = new THREE.Vector3();

export function worldToScreen(
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number; visible: boolean } {
  _projVec.copy(worldPos).project(camera);
  const visible = _projVec.z >= -1 && _projVec.z <= 1;
  return {
    x: ((_projVec.x + 1) * 0.5) * width,
    y: ((-_projVec.y + 1) * 0.5) * height,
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
  if (!rig.bubbleCanvas || !rig.bubbleTexture) return;
  if (rig.currentMode === mode && rig.currentLabel === shortLabel) return;
  rig.currentMode = mode;
  rig.currentLabel = shortLabel;
  drawBubbleCanvas(rig.bubbleCanvas, mode, shortLabel);
  rig.bubbleTexture.needsUpdate = true;
}

export function disposeVisitorRig(rig: VisitorRig): void {
  (rig.focusRing.material as THREE.Material).dispose();
  if (rig.bubbleTexture) {
    rig.bubbleTexture.dispose();
  }
  if (rig.bubbleSprite) {
    (rig.bubbleSprite.material as THREE.Material).dispose();
  }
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

  const unitShadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const treeFlareGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.14, 7);
  const treeTrunkGeo = new THREE.CylinderGeometry(0.055, 0.085, 0.78, 8);
  const treeBranchGeo = new THREE.CylinderGeometry(0.025, 0.04, 0.34, 6);
  const canopyLowGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const canopyTopGeo = new THREE.DodecahedronGeometry(0.32, 0);
  const canopySideGeo = new THREE.DodecahedronGeometry(0.28, 0);
  const bushUnitGeo = new THREE.DodecahedronGeometry(1, 0);

  const benchSeatGeo = new THREE.BoxGeometry(1.18, 0.055, 0.34);
  const benchBackGeo = new THREE.BoxGeometry(1.18, 0.3, 0.055);
  const benchLegGeo = new THREE.BoxGeometry(0.07, 0.42, 0.32);

  const lampBaseGeo = new THREE.CylinderGeometry(0.1, 0.15, 0.14, 10);
  const lampPoleGeo = new THREE.CylinderGeometry(0.03, 0.042, 2.05, 8);
  const lanternGlowGeo = new THREE.CylinderGeometry(0.13, 0.1, 0.24, 6);
  const lanternCapGeo = new THREE.ConeGeometry(0.18, 0.14, 6);
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xfcd378,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });

  const addParkTree = (x: number, z: number, scale = 1.0) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const rootFlare = new THREE.Mesh(treeFlareGeo, trunkMat);
    rootFlare.position.y = 0.07;
    rootFlare.castShadow = true;

    const trunk = new THREE.Mesh(treeTrunkGeo, trunkMat);
    trunk.position.y = 0.48;
    trunk.castShadow = true;

    const branchL = new THREE.Mesh(treeBranchGeo, trunkMat);
    branchL.position.set(-0.11, 0.84, 0.04);
    branchL.rotation.z = 0.55;

    const canopyLow = new THREE.Mesh(canopyLowGeo, outdoorLeafMat);
    canopyLow.position.set(0.02, 1.12, 0.02);
    canopyLow.castShadow = true;

    const canopyTop = new THREE.Mesh(canopyTopGeo, outdoorLeafLightMat);
    canopyTop.position.set(-0.14, 1.36, -0.06);
    canopyTop.castShadow = true;

    const canopySide = new THREE.Mesh(canopySideGeo, outdoorLeafMat);
    canopySide.position.set(0.22, 1.04, 0.12);
    canopySide.castShadow = true;

    const disc = new THREE.Mesh(unitShadowPlaneGeo, shadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.scale.set(1.15, 1.15, 1);
    disc.position.y = 0.016;

    tree.add(rootFlare, trunk, branchL, canopyLow, canopyTop, canopySide, disc);
    stage.add(tree);
  };

  const addParkBench = (x: number, z: number, rotY = 0) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(x, 0, z);
    bGroup.rotation.y = rotY;
    const seat = new THREE.Mesh(benchSeatGeo, benchWoodMat);
    seat.position.y = 0.42;
    seat.castShadow = true;
    const back = new THREE.Mesh(benchBackGeo, benchWoodMat);
    back.position.set(0, 0.64, -0.15);
    back.rotation.x = -0.12;
    back.castShadow = true;
    [-0.45, 0.45].forEach((bx) => {
      const leg = new THREE.Mesh(benchLegGeo, ironMat);
      leg.position.set(bx, 0.21, 0);
      leg.castShadow = true;
      bGroup.add(leg);
    });
    const bShadow = new THREE.Mesh(unitShadowPlaneGeo, shadowMat);
    bShadow.rotation.x = -Math.PI / 2;
    bShadow.scale.set(1.4, 0.6, 1);
    bShadow.position.y = 0.018;
    bGroup.add(seat, back, bShadow);
    stage.add(bGroup);
  };

  const addStreetLamp = (x: number, z: number) => {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, z);
    const sBase = new THREE.Mesh(lampBaseGeo, ironMat);
    sBase.position.y = 0.07;
    const sPole = new THREE.Mesh(lampPoleGeo, ironMat);
    sPole.position.y = 1.05;
    sPole.castShadow = true;
    const lanternGlow = new THREE.Mesh(lanternGlowGeo, lanternGlowMat);
    lanternGlow.position.y = 2.16;
    const lanternCap = new THREE.Mesh(lanternCapGeo, ironMat);
    lanternCap.position.y = 2.34;
    const sShadow = new THREE.Mesh(unitShadowPlaneGeo, shadowMat);
    sShadow.rotation.x = -Math.PI / 2;
    sShadow.scale.set(0.6, 0.6, 1);
    sShadow.position.y = 0.018;
    lamp.add(sBase, sPole, lanternGlow, lanternCap, sShadow);
    stage.add(lamp);
  };

  // Continuous outdoor ground wrapping BOTH sides outside the office walls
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

  // LEFT-SIDE NEIGHBORHOOD PARK immediately outside the left glass wall (x <= -7.68)
  const leftParkLawn = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 6.1), parkGrassMat);
  leftParkLawn.rotation.x = -Math.PI / 2;
  leftParkLawn.position.set(-12.15, 0.005, -0.75);
  leftParkLawn.receiveShadow = true;
  stage.add(leftParkLawn);

  const leftParkCurb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 6.1), curbMat);
  leftParkCurb.position.set(-7.74, 0.02, -0.75);
  leftParkCurb.receiveShadow = true;
  stage.add(leftParkCurb);

  // Winding stone stepping slabs through the left-side park visible directly through the left glass wall
  [
    [-8.25, 1.85, 0.62, 0.42],
    [-8.55, 0.95, 0.66, 0.44],
    [-8.78, 0.05, 0.68, 0.44],
    [-8.58, -0.88, 0.64, 0.44],
    [-8.28, -1.85, 0.62, 0.42],
    [-8.08, -2.85, 0.60, 0.42],
  ].forEach(([sx, sz, sw, sd]) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.018, sd), parkPathMat);
    slab.position.set(sx, 0.013, sz);
    slab.receiveShadow = true;
    stage.add(slab);
  });

  // Low green border hedge right outside the front edge of the glass office
  const frontHedge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.3), hedgeMat);
  frontHedge.position.set(-6.15, 0.12, 2.52);
  frontHedge.castShadow = true;
  frontHedge.receiveShadow = true;
  stage.add(frontHedge);

  addParkTree(-8.35, -2.95, 1.02);
  addParkTree(-9.15, -0.72, 1.12);
  addParkTree(-8.42, 1.48, 0.94);
  addParkTree(-9.95, 2.75, 1.04);
  addParkBench(-8.45, 0.22, Math.PI * 0.48);
  addStreetLamp(-7.82, -3.52);

  // Small park shrubs along the left park edge (shared bush geometry)
  [
    [-8.08, -0.35, 0.2],
    [-8.12, 0.85, 0.22],
    [-9.15, 2.05, 0.22],
    [-7.35, 2.52, 0.2],
  ].forEach(([bx, bz, br]) => {
    const bush = new THREE.Mesh(bushUnitGeo, bushMat);
    bush.scale.setScalar(br);
    bush.position.set(bx, br * 0.72, bz);
    bush.castShadow = true;
    stage.add(bush);
  });

  // Sidewalk curb line beside the center card column's right edge
  const curbLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 14.2), curbMat);
  curbLine.position.set(2.74, 0.02, 2.1);
  curbLine.receiveShadow = true;
  stage.add(curbLine);

  // ORGANIC VARIED-SIZE FLAGSTONES OVER LUSH GREEN TURF/GRASS (matching user's stone paving reference)
  const grassBedCanvas = document.createElement('canvas');
  grassBedCanvas.width = 256;
  grassBedCanvas.height = 256;
  const grassCtx = grassBedCanvas.getContext('2d');
  if (grassCtx) {
    grassCtx.fillStyle = '#5f8645';
    grassCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const gx = (i * 73 + (i % 19) * 11) % 256;
      const gy = (i * 139 + (i % 23) * 7) % 256;
      grassCtx.fillStyle =
        i % 3 === 0 ? '#4d7137' : i % 3 === 1 ? '#739c56' : '#658d4b';
      grassCtx.fillRect(gx, gy, 3, 4);
    }
  }
  const grassBedTex = new THREE.CanvasTexture(grassBedCanvas);
  grassBedTex.colorSpace = THREE.SRGBColorSpace;
  grassBedTex.wrapS = THREE.RepeatWrapping;
  grassBedTex.wrapT = THREE.RepeatWrapping;
  grassBedTex.repeat.set(14, 14);
  const grassBedMat = new THREE.MeshStandardMaterial({ map: grassBedTex, roughness: 0.96 });

  // Build 3 irregular polygon flagstone shapes with single-step bevel for lean triangle count
  const buildFlagstoneGeo = (verts: Array<[number, number]>) => {
    const shape = new THREE.Shape();
    shape.moveTo(verts[0][0], verts[0][1]);
    for (let i = 1; i < verts.length; i++) {
      shape.lineTo(verts[i][0], verts[i][1]);
    }
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.014,
      bevelSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  const flagstoneGeos = [
    buildFlagstoneGeo([
      [-0.19, -0.12],
      [0.04, -0.15],
      [0.21, -0.07],
      [0.17, 0.13],
      [-0.08, 0.15],
      [-0.22, 0.04],
    ]),
    buildFlagstoneGeo([
      [-0.16, -0.15],
      [0.14, -0.13],
      [0.2, 0.05],
      [0.06, 0.16],
      [-0.18, 0.11],
    ]),
    buildFlagstoneGeo([
      [-0.21, -0.09],
      [-0.02, -0.16],
      [0.19, -0.11],
      [0.22, 0.08],
      [0.01, 0.15],
      [-0.18, 0.09],
    ]),
  ];

  const flagstoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.03,
  });

  const flagstonePalette = [
    new THREE.Color(0xc2b6aa), // warm weathered sandstone
    new THREE.Color(0xb6aaa0), // muted stone taupe
    new THREE.Color(0xccc2b6), // light limestone
    new THREE.Color(0xa9a29b), // natural river slate
    new THREE.Color(0xbab5ad), // soft grey-beige stone
    new THREE.Color(0xc8bcac), // warm buff slab
  ];

  // Collect all stone zones into 3 global InstancedMesh batches (3 draw calls total across entire scene!)
  const stoneBucketsMatrices: THREE.Matrix4[][] = [[], [], []];
  const stoneBucketsColors: THREE.Color[][] = [[], [], []];
  const stoneDummy = new THREE.Object3D();

  const collectOrganicStonePavingZone = (
    xMin: number,
    xMax: number,
    zMin: number,
    zMax: number,
    seedOffset: number
  ) => {
    const width = xMax - xMin;
    const depth = zMax - zMin;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;

    const turfBed = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), grassBedMat);
    turfBed.rotation.x = -Math.PI / 2;
    turfBed.position.set(cx, 0.006, cz);
    turfBed.receiveShadow = true;
    stage.add(turfBed);

    const stepX = 0.44;
    const stepZ = 0.36;
    const cols = Math.floor(width / stepX);
    const rows = Math.floor(depth / stepZ);

    for (let r = 0; r < rows; r++) {
      const zCenter = zMin + 0.22 + r * stepZ;
      const stagger = r % 2 === 0 ? 0 : stepX * 0.46;
      for (let c = 0; c < cols; c++) {
        const h1 = Math.abs(Math.sin((r + seedOffset) * 12.9898 + (c + 3) * 78.233) * 43758.5453);
        const f1 = h1 % 1;
        const f2 = (h1 * 3.17) % 1;
        const f3 = (h1 * 7.43) % 1;
        const xCenter = xMin + 0.24 + c * stepX + stagger + (f1 - 0.5) * 0.12;
        if (xCenter < xMin + 0.16 || xCenter > xMax - 0.16) continue;
        const zJitter = zCenter + (f2 - 0.5) * 0.09;
        if (zJitter < zMin + 0.14 || zJitter > zMax - 0.14) continue;

        const shapeIdx = Math.floor(f3 * flagstoneGeos.length) % flagstoneGeos.length;
        stoneDummy.position.set(xCenter, 0.008, zJitter);
        stoneDummy.rotation.set(0, (f1 - 0.5) * Math.PI * 1.4, 0);
        const sx = 0.68 + f2 * 0.58;
        const sz = 0.68 + f3 * 0.54;
        stoneDummy.scale.set(sx, 0.85 + f1 * 0.25, sz);
        stoneDummy.updateMatrix();
        stoneBucketsMatrices[shapeIdx].push(stoneDummy.matrix.clone());
        stoneBucketsColors[shapeIdx].push(
          flagstonePalette[Math.floor((f1 + f2 * 0.5) * flagstonePalette.length) % flagstonePalette.length]
        );
      }
    }
  };

  // Right-side waiting crowd organic stone-on-grass plaza (x: 2.92..11.8, z: -3.72..+5.3)
  collectOrganicStonePavingZone(2.92, 11.8, -3.72, 5.3, 11);

  // Left-side bottom-outside office organic stone terrace (x: -11.4..-1.1, z: 2.38..7.2)
  collectOrganicStonePavingZone(-11.4, -1.1, 2.38, 7.2, 57);

  // Stone border strip curving behind the front curb on the far-left edge connecting the office terrace to the park
  collectOrganicStonePavingZone(-11.4, -9.2, -3.72, 2.38, 89);

  flagstoneGeos.forEach((geo, idx) => {
    const mats = stoneBucketsMatrices[idx];
    if (mats.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, flagstoneMat, mats.length);
    inst.receiveShadow = true;
    for (let i = 0; i < mats.length; i++) {
      inst.setMatrixAt(i, mats[i]);
      inst.setColorAt(i, stoneBucketsColors[idx][i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    stage.add(inst);
  });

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

  // Crisp dashed white road lane stripes & crosswalks batched into single InstancedMesh draw calls
  const roadStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const stripePositions: number[] = [];
  for (let sx = -12.0; sx <= 14.5; sx += 1.35) {
    stripePositions.push(sx);
  }
  const stripeGeo = new THREE.PlaneGeometry(0.68, 0.09);
  stripeGeo.rotateX(-Math.PI / 2);
  const stripeInst = new THREE.InstancedMesh(stripeGeo, roadStripeMat, stripePositions.length);
  const roadDummy = new THREE.Object3D();
  stripePositions.forEach((sx, i) => {
    roadDummy.position.set(sx, 0.016, -5.35);
    roadDummy.rotation.set(0, 0, 0);
    roadDummy.scale.set(1, 1, 1);
    roadDummy.updateMatrix();
    stripeInst.setMatrixAt(i, roadDummy.matrix);
  });
  stripeInst.instanceMatrix.needsUpdate = true;
  stripeInst.computeBoundingSphere();
  stage.add(stripeInst);

  // Pedestrian zebra crosswalk near the right entrance corridor AND behind the office (instanced)
  const zebraCoords: Array<[number, number, number]> = [];
  for (let cz = -6.18; cz <= -4.48; cz += 0.34) {
    zebraCoords.push([3.48, cz, 1.0]);
    zebraCoords.push([-4.15, cz, 0.95]);
  }
  const zebraGeo = new THREE.PlaneGeometry(0.86, 0.18);
  zebraGeo.rotateX(-Math.PI / 2);
  const zebraInst = new THREE.InstancedMesh(zebraGeo, roadStripeMat, zebraCoords.length);
  zebraCoords.forEach(([zx, zz, sx], i) => {
    roadDummy.position.set(zx, 0.017, zz);
    roadDummy.scale.set(sx, 1, 1);
    roadDummy.updateMatrix();
    zebraInst.setMatrixAt(i, roadDummy.matrix);
  });
  zebraInst.instanceMatrix.needsUpdate = true;
  zebraInst.computeBoundingSphere();
  stage.add(zebraInst);

  // Far-side sidewalk + lush green CITY PARK ACROSS THE ROAD directly visible through the office glass walls
  const farSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(31.2, 0.72), parkPathMat);
  farSidewalk.rotation.x = -Math.PI / 2;
  farSidewalk.position.set(1.5, 0.014, -7.02);
  stage.add(farSidewalk);

  const farParkGrass = new THREE.Mesh(new THREE.PlaneGeometry(31.2, 4.4), parkGrassMat);
  farParkGrass.rotation.x = -Math.PI / 2;
  farParkGrass.position.set(1.5, 0.013, -9.45);
  farParkGrass.receiveShadow = true;
  stage.add(farParkGrass);

  // Dedicated wide open GREEN PARK directly across the road behind the office (x: -9.8..-1.8, z: -6.70..-10.6)
  const acrossStreetParkLawn = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 4.0), parkGrassMat);
  acrossStreetParkLawn.rotation.x = -Math.PI / 2;
  acrossStreetParkLawn.position.set(-5.65, 0.016, -8.68);
  acrossStreetParkLawn.receiveShadow = true;
  stage.add(acrossStreetParkLawn);

  // Curved cream-stone park walking path winding through the park across the road
  [
    [-4.15, -7.02, 0.78, 0.56],
    [-4.55, -7.42, 0.74, 0.44],
    [-5.18, -7.72, 0.84, 0.42],
    [-5.95, -7.88, 0.88, 0.42],
    [-6.78, -7.76, 0.82, 0.42],
    [-7.55, -7.52, 0.82, 0.42],
  ].forEach(([px, pz, pw, pd]) => {
    const pTile = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.018, pd), parkPathMat);
    pTile.position.set(px, 0.018, pz);
    pTile.receiveShadow = true;
    stage.add(pTile);
  });

  // Low decorative park wooden fence rails & instanced posts along the across-the-street park edge
  const parkFenceMat = new THREE.MeshStandardMaterial({ color: 0x8f6b47, roughness: 0.78 });
  const fencePostXs: number[] = [];
  for (let fx = -7.8; fx <= -2.4; fx += 0.9) {
    if (Math.abs(fx - -4.15) < 0.7) continue;
    fencePostXs.push(fx);
  }
  const fencePostInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.06, 0.34, 0.06),
    parkFenceMat,
    fencePostXs.length
  );
  fencePostInst.castShadow = true;
  fencePostXs.forEach((fx, i) => {
    roadDummy.position.set(fx, 0.17, -6.78);
    roadDummy.scale.set(1, 1, 1);
    roadDummy.updateMatrix();
    fencePostInst.setMatrixAt(i, roadDummy.matrix);
  });
  fencePostInst.instanceMatrix.needsUpdate = true;
  fencePostInst.computeBoundingSphere();
  stage.add(fencePostInst);

  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.04, 0.04), parkFenceMat);
  railLeft.position.set(-6.45, 0.27, -6.78);
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.04), parkFenceMat);
  railRight.position.set(-2.95, 0.27, -6.78);
  stage.add(railLeft, railRight);

  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7fa0b5,
    emissive: 0xf7e7be,
    emissiveIntensity: 0.18,
    roughness: 0.35,
  });

  const buildingSpecs = [
    // Left-rear town building set back behind the park corner so park grass & trees stay prominently visible
    { x: -9.85, z: -8.35, w: 1.95, h: 2.05, d: 1.35, wall: 0xdfd0ba, trim: 0x6f5542, awning: 0x5c8d76 },
    // Right-side street buildings
    { x: 3.7, z: -7.75, w: 1.85, h: 2.05, d: 1.35, wall: 0xd9b89c, trim: 0x8a5843, awning: 0xb4433b },
    { x: 5.75, z: -7.75, w: 2.05, h: 2.45, d: 1.4, wall: 0xc9d2d4, trim: 0x4b5c66, awning: 0x5c8d76 },
    { x: 8.65, z: -7.75, w: 1.95, h: 1.95, d: 1.35, wall: 0xe6d3a7, trim: 0x7c6438, awning: 0x557a95 },
    { x: 10.75, z: -7.75, w: 2.1, h: 2.15, d: 1.4, wall: 0xd8c3bd, trim: 0x6f4a45, awning: 0x8f5b42 },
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
  const rightPocketPark = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), parkGrassMat);
  rightPocketPark.rotation.x = -Math.PI / 2;
  rightPocketPark.position.set(7.22, 0.016, -7.85);
  rightPocketPark.receiveShadow = true;
  stage.add(rightPocketPark);
  addParkTree(7.22, -7.85, 1.04);

  // Right-side green park planter strip near the rear sidewalk edge + benches + lampposts
  const rightPlanterBed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.56), parkGrassMat);
  rightPlanterBed.position.set(4.55, 0.035, -3.76);
  rightPlanterBed.receiveShadow = true;
  stage.add(rightPlanterBed);

  addParkBench(6.25, -3.76, 0);
  addParkBench(-5.55, -7.35, 0);
  addStreetLamp(7.85, -3.88);
  addStreetLamp(-4.72, -6.92);

  // Outdoor park trees across the road behind the office (visible through the glass) & right sidewalk curb
  addParkTree(4.18, -3.76, 0.98);
  addParkTree(5.05, -3.78, 0.82);
  addParkTree(9.15, -3.86, 1.06);
  addParkTree(-7.1, -7.32, 1.06);
  addParkTree(-5.95, -8.35, 1.15);
  addParkTree(-4.65, -8.05, 1.02);
  addParkTree(-3.25, -7.25, 0.98);
  addParkTree(-2.75, -8.45, 1.08);

  // Flowering shrubs in the across-the-street park (shared bush geometry)
  [
    [-6.35, -7.22, 0.24],
    [-3.65, -7.52, 0.22],
    [-5.05, -7.12, 0.19],
  ].forEach(([bx, bz, br]) => {
    const bush = new THREE.Mesh(bushUnitGeo, bushMat);
    bush.scale.setScalar(br);
    bush.position.set(bx, br * 0.72, bz);
    bush.castShadow = true;
    stage.add(bush);
  });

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

function fitCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  fontWeight: string,
  maxSizePx: number,
  minSizePx: number,
  fontFamily: string
): number {
  let size = maxSizePx;
  while (size > minSizePx) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  ctx.font = `${fontWeight} ${minSizePx}px ${fontFamily}`;
  return minSizePx;
}

function drawDeskNameplateCanvas(
  canvas: HTMLCanvasElement,
  advisorName: string
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Brushed brass plate background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#E6C97D');
  grad.addColorStop(0.5, '#D4B263');
  grad.addColorStop(1, '#BC9746');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle recessed dark border
  ctx.strokeStyle = '#5F491C';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Corner pins
  const pins: Array<[number, number]> = [
    [28, 28],
    [w - 28, 28],
    [28, h - 28],
    [w - 28, h - 28],
  ];
  ctx.fillStyle = '#4A3815';
  pins.forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  const displayName = (advisorName.trim() || 'Danışman').toUpperCase();
  fitCanvasText(ctx, displayName, w - 68, '700', 68, 32, '"Lora", Georgia, serif');
  ctx.fillStyle = '#140F05';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayName, w / 2, h * 0.43);

  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#4A3611';
  ctx.fillText('DANIŞMAN', w / 2, h * 0.77);
}

export function createDeskNameplate(
  initialName: string,
  maxAnisotropy = 4
): DeskNameplateHandle {
  const group = new THREE.Group();
  // Placed cleanly on front edge of desk, angled slightly right-front toward camera and queue
  group.position.set(0.20, 0.8225, 0.60);
  group.rotation.y = 0.50;

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x4b3320,
    roughness: 0.55,
    metalness: 0.08,
  });

  // Solid triangular prism wooden stand whose front (+Z) sloped face tilts toward the elevated camera
  const standWidth = 0.56;
  const shape = new THREE.Shape();
  shape.moveTo(-0.085, 0);
  shape.lineTo(0.085, 0);
  shape.lineTo(0.015, 0.165);
  shape.lineTo(-0.045, 0.165);
  shape.closePath();

  const standGeo = new THREE.ExtrudeGeometry(shape, {
    depth: standWidth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  standGeo.translate(0, 0, -standWidth * 0.5);
  // Rotate -PI/2 so shape +X slope maps directly onto local +Z facing the camera
  standGeo.rotateY(-Math.PI / 2);

  const standMesh = new THREE.Mesh(standGeo, walnutMat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  group.add(standMesh);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  drawDeskNameplateCanvas(canvas, initialName);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  const plateMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.30,
    metalness: 0.36,
  });

  // Slope goes from (z=0.085, y=0) to (z=0.015, y=0.165): angle = atan2(0.07, 0.165) = 0.401 rad
  const slopeAngle = Math.atan2(0.07, 0.165);
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.155), plateMat);
  plateMesh.position.set(0, 0.088, 0.064);
  plateMesh.rotation.x = -slopeAngle;
  group.add(plateMesh);

  let lastName = initialName;

  return {
    group,
    update(advisorName: string) {
      if (advisorName === lastName) return;
      lastName = advisorName;
      drawDeskNameplateCanvas(canvas, advisorName);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
      plateMat.dispose();
      standGeo.dispose();
      walnutMat.dispose();
    },
  };
}

function drawCertificateCanvas(
  canvas: HTMLCanvasElement,
  meta: CertificateMeta,
  advisorName: string,
  answeredCount: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Richer parchment paper background so wall plaques never wash out under daylight
  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  paperGrad.addColorStop(0, '#F7F0DE');
  paperGrad.addColorStop(1, '#E6D9BA');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  // Double engraved frame borders
  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.strokeStyle = 'rgba(25, 25, 25, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Top crest seal
  ctx.fillStyle = meta.accent;
  ctx.beginPath();
  ctx.arc(w / 2, 100, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F7F0DE';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, 100, 15, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#4A463E';
  ctx.fillText(meta.kicker, w / 2, 162);

  // Wrap funny title cleanly onto 2 lines for maximum wall legibility
  const words = meta.title.split(' ');
  const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
  fitCanvasText(ctx, line1, w - 82, '700', 40, 26, '"Lora", Georgia, serif');
  ctx.fillStyle = '#111111';
  ctx.fillText(line1, w / 2, 212);
  if (line2) {
    fitCanvasText(ctx, line2, w - 82, '700', 40, 26, '"Lora", Georgia, serif');
    ctx.fillText(line2, w / 2, 256);
  }

  // Hairline divider
  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, 294);
  ctx.lineTo(w * 0.78, 294);
  ctx.stroke();

  // Prominent advisor name
  const displayName = advisorName.trim() || 'Danışman';
  fitCanvasText(ctx, displayName, w - 72, '700', 76, 36, '"Lora", Georgia, serif');
  ctx.fillStyle = '#0D0D0D';
  ctx.fillText(displayName, w / 2, 364);

  // Witty wall subtitle / dynamic decision counter
  const subtitle = meta.getWallSubtitle(answeredCount);
  fitCanvasText(ctx, subtitle, w - 80, '700', 29, 22, '"Plus Jakarta Sans", system-ui, sans-serif');
  ctx.fillStyle = meta.accent;
  ctx.fillText(subtitle, w / 2, 434);

  // Decorative signature line
  ctx.strokeStyle = 'rgba(25, 25, 25, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 502);
  ctx.lineTo(w - 88, 502);
  ctx.stroke();

  ctx.font = 'italic 22px "Lora", Georgia, serif';
  ctx.fillStyle = '#3F3B34';
  ctx.fillText(meta.signature, w / 2, 480);

  // Wax seal at bottom with certificate initials
  ctx.fillStyle = meta.sealColor;
  ctx.beginPath();
  ctx.arc(w / 2, 578, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E6C97D';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, 578, 23, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FCF8EE';
  ctx.font = '700 22px "Lora", Georgia, serif';
  ctx.fillText(meta.sealInitials, w / 2, 580);
}

export function createOfficeCertificates(
  initialName: string,
  initialAnsweredCount: number,
  certificates: CertificateTrio,
  maxAnisotropy = 4
): OfficeCertificatesHandle {
  const group = new THREE.Group();
  // Mounted neatly inside the middle bay of the back glass wall (mullions at -5.92 and -4.28),
  // elevated clear of the seated consultant and water cooler while keeping the park visible around it.
  group.position.set(-5.10, 1.80, -3.59);

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x573b26,
    roughness: 0.62,
    metalness: 0.06,
  });
  const backingMat = new THREE.MeshStandardMaterial({
    color: 0xe5dcc9,
    roughness: 0.9,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x2a2018,
    roughness: 0.5,
    metalness: 0.14,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.35,
    metalness: 0.65,
  });

  // Slim gallery mounting panel spanning inside the back bay
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.82, 0.045), backingMat);
  panel.castShadow = true;
  panel.receiveShadow = true;
  group.add(panel);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.04, 0.065), walnutMat);
  topRail.position.y = 0.415;
  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.04, 0.065), walnutMat);
  bottomRail.position.y = -0.415;
  group.add(topRail, bottomRail);

  const specs: Array<{
    variant: CertificateVariant;
    x: number;
    y: number;
    w: number;
    h: number;
  }> = [
    { variant: 'left', x: -0.49, y: -0.01, w: 0.44, h: 0.60 },
    { variant: 'center', x: 0, y: 0.01, w: 0.47, h: 0.65 },
    { variant: 'right', x: 0.49, y: -0.01, w: 0.44, h: 0.60 },
  ];

  const certs: Array<{
    variant: CertificateVariant;
    canvas: HTMLCanvasElement;
    texture: THREE.CanvasTexture;
    material: THREE.MeshStandardMaterial;
  }> = [];
  const hitTargets: CertificateHitTarget[] = [];

  specs.forEach((spec) => {
    const frameGroup = new THREE.Group();
    frameGroup.position.set(spec.x, spec.y, 0.032);

    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.045, spec.h + 0.045, 0.025),
      frameMat
    );
    outerFrame.castShadow = true;
    frameGroup.add(outerFrame);

    const goldBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w + 0.016, spec.h + 0.016),
      goldTrimMat
    );
    goldBorder.position.z = 0.0135;
    frameGroup.add(goldBorder);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 660;
    const meta = getCertificateBySlot(certificates, spec.variant);
    drawCertificateCanvas(canvas, meta, initialName, initialAnsweredCount);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

    // Use matte paper material so sunlight doesn't wash out certificate ink
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.92,
      metalness: 0.0,
    });

    const paper = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.h), material);
    paper.position.z = 0.015;
    paper.userData = { zone: 'certificate', certificateVariant: spec.variant };
    frameGroup.add(paper);

    // Generous invisible hit plane slightly in front of each frame for crisp hover/click targeting
    const hitMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w + 0.06, spec.h + 0.06),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.z = 0.03;
    hitMesh.userData = { zone: 'certificate', certificateVariant: spec.variant };
    frameGroup.add(hitMesh);

    group.add(frameGroup);
    certs.push({ variant: spec.variant, canvas, texture, material });
    hitTargets.push({ variant: spec.variant, mesh: hitMesh, frameGroup });
  });

  let lastName = initialName;
  let lastCount = initialAnsweredCount;

  return {
    group,
    hitTargets,
    update(advisorName: string, answeredCount: number) {
      if (advisorName === lastName && answeredCount === lastCount) return;
      lastName = advisorName;
      lastCount = answeredCount;
      certs.forEach((cert) => {
        const meta = getCertificateBySlot(certificates, cert.variant);
        drawCertificateCanvas(cert.canvas, meta, advisorName, answeredCount);
        cert.texture.needsUpdate = true;
      });
    },
    dispose() {
      certs.forEach((cert) => {
        cert.texture.dispose();
        cert.material.dispose();
      });
      hitTargets.forEach((target) => {
        target.mesh.geometry.dispose();
        (target.mesh.material as THREE.Material).dispose();
      });
      walnutMat.dispose();
      backingMat.dispose();
      frameMat.dispose();
      goldTrimMat.dispose();
    },
  };
}

export function createConsultationDesk(shadowTex: THREE.CanvasTexture): DeskRig {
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
  const keyboardMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d32,
    roughness: 0.72,
    metalness: 0.12,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xfffcf2,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.0,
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

  // Hinged Laptop facing the seated consultant (-X) so lid starts closed flat and swings open
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 0.833, -0.04);
  laptopGroup.rotation.y = 0.12;

  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.4), metalMat);
  laptopBase.castShadow = true;
  laptopGroup.add(laptopBase);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.32), keyboardMat);
  keyboard.position.set(0.02, 0.013, 0);
  laptopGroup.add(keyboard);

  // Hinge pivot on the rear (+X) edge of the laptop base:
  // rotation.z = +PI/2 folds lid flat down onto the keyboard; rotation.z = -0.22 opens it toward consultant
  const laptopLidPivot = new THREE.Group();
  laptopLidPivot.position.set(0.155, 0.011, 0);
  laptopLidPivot.rotation.z = Math.PI / 2;

  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.26, 0.4), metalMat);
  laptopLid.position.set(0, 0.13, 0);
  laptopLid.castShadow = true;
  laptopLidPivot.add(laptopLid);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), screenMat);
  screen.position.set(-0.0115, 0.13, 0);
  screen.rotation.y = -Math.PI / 2;
  laptopLidPivot.add(screen);

  laptopGroup.add(laptopLidPivot);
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

  return { group: desk, laptopLidPivot, screenMat };
}

export function createOfficeChair(shadowTex: THREE.CanvasTexture): THREE.Group {
  const chair = new THREE.Group();
  chair.position.set(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z);
  chair.rotation.y = -0.22;

  const chairMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.72 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.48), chairMat);
  seat.position.set(-0.08, 0.44, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chair.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.52, 0.46), chairMat);
  backrest.position.set(-0.29, 0.71, 0);
  backrest.castShadow = true;
  chair.add(backrest);

  [
    [-0.27, -0.19],
    [0.11, -0.19],
    [-0.27, 0.19],
    [0.11, 0.19],
  ].forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.43, 8), chairMat);
    leg.position.set(cx, 0.215, cz);
    leg.castShadow = true;
    chair.add(leg);
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.42,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.06, 0.022, 0);
  chair.add(shadow);

  return chair;
}

export function createSeatedConsultant(shadowTex: THREE.CanvasTexture): ConsultantRig {
  const root = new THREE.Group();
  root.position.set(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z);
  root.rotation.y = -0.22;

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xeac2a4, roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x261f1b, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.48 });

  // Articulated legs: straight down when walking (rotZ = 0), bent forward onto chair when seated (rotZ = +PI/2)
  const makeLegPivot = (zOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(-0.05, 0.49, zOffset);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.13), pantsMat);
    leg.position.y = -0.21;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.075, 0.14), shoeMat);
    shoe.position.set(0.035, -0.42, 0);
    pivot.add(leg, shoe);
    return pivot;
  };

  const leftLegPivot = makeLegPivot(-0.10);
  const rightLegPivot = makeLegPivot(0.10);
  // Default seated posture
  leftLegPivot.rotation.z = Math.PI / 2 - 0.08;
  rightLegPivot.rotation.z = Math.PI / 2 - 0.08;
  bodyGroup.add(leftLegPivot, rightLegPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.48, 0.42), sweaterMat);
  torso.position.set(-0.08, 0.79, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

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

  bodyGroup.add(headGroup);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.04, 0.94, -0.25);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), sweaterMat);
  leftArm.position.set(0.15, -0.06, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.04, 0.94, 0.25);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), sweaterMat);
  rightArm.position.set(0.15, -0.06, 0);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  bodyGroup.add(rightArmPivot);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.48,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  return {
    root,
    bodyGroup,
    headGroup,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
  };
}

interface VisitorSharedResources {
  legGeo: THREE.BoxGeometry;
  shoeGeo: THREE.BoxGeometry;
  torsoGeo: THREE.BoxGeometry;
  collarGeo: THREE.BoxGeometry;
  scarfWrapGeo: THREE.BoxGeometry;
  scarfTailGeo: THREE.BoxGeometry;
  packGeo: THREE.BoxGeometry;
  headGeo: THREE.BoxGeometry;
  hairGeo: THREE.BoxGeometry;
  bunGeo: THREE.SphereGeometry;
  capGeo: THREE.BoxGeometry;
  brimGeo: THREE.BoxGeometry;
  beanieGeo: THREE.BoxGeometry;
  cuffGeo: THREE.BoxGeometry;
  pomGeo: THREE.SphereGeometry;
  fedoraBrimGeo: THREE.CylinderGeometry;
  fedoraCrownGeo: THREE.CylinderGeometry;
  fedoraRibbonGeo: THREE.CylinderGeometry;
  headbandGeo: THREE.BoxGeometry;
  earCupGeo: THREE.BoxGeometry;
  eyeGeo: THREE.BoxGeometry;
  glassesBridgeGeo: THREE.BoxGeometry;
  glassesLensGeo: THREE.BoxGeometry;
  armGeo: THREE.BoxGeometry;
  envGeo: THREE.BoxGeometry;
  sealGeo: THREE.BoxGeometry;
  noteGeo: THREE.BoxGeometry;
  bookGeo: THREE.BoxGeometry;
  cupGeo: THREE.CylinderGeometry;
  cupLidGeo: THREE.CylinderGeometry;
  focusRingGeo: THREE.RingGeometry;
  shadowGeo: THREE.PlaneGeometry;
  hitGeo: THREE.CylinderGeometry;
  hitMat: THREE.MeshBasicMaterial;
  mats: Map<string, THREE.MeshStandardMaterial>;
  shadowMatCache: WeakMap<THREE.Texture, THREE.MeshBasicMaterial>;
}

let cachedVisitorResources: VisitorSharedResources | null = null;

function getVisitorSharedResources(): VisitorSharedResources {
  if (cachedVisitorResources) return cachedVisitorResources;
  cachedVisitorResources = {
    legGeo: new THREE.BoxGeometry(0.13, 0.38, 0.12),
    shoeGeo: new THREE.BoxGeometry(0.19, 0.075, 0.13),
    torsoGeo: new THREE.BoxGeometry(0.26, 0.46, 0.38),
    collarGeo: new THREE.BoxGeometry(0.28, 0.065, 0.32),
    scarfWrapGeo: new THREE.BoxGeometry(0.3, 0.075, 0.36),
    scarfTailGeo: new THREE.BoxGeometry(0.05, 0.22, 0.1),
    packGeo: new THREE.BoxGeometry(0.14, 0.34, 0.28),
    headGeo: new THREE.BoxGeometry(0.25, 0.25, 0.25),
    hairGeo: new THREE.BoxGeometry(0.28, 0.09, 0.28),
    bunGeo: new THREE.SphereGeometry(0.08, 10, 8),
    capGeo: new THREE.BoxGeometry(0.28, 0.09, 0.28),
    brimGeo: new THREE.BoxGeometry(0.12, 0.028, 0.25),
    beanieGeo: new THREE.BoxGeometry(0.275, 0.13, 0.275),
    cuffGeo: new THREE.BoxGeometry(0.295, 0.055, 0.295),
    pomGeo: new THREE.SphereGeometry(0.055, 8, 8),
    fedoraBrimGeo: new THREE.CylinderGeometry(0.23, 0.24, 0.026, 14),
    fedoraCrownGeo: new THREE.CylinderGeometry(0.145, 0.16, 0.12, 12),
    fedoraRibbonGeo: new THREE.CylinderGeometry(0.162, 0.162, 0.025, 12),
    headbandGeo: new THREE.BoxGeometry(0.05, 0.05, 0.31),
    earCupGeo: new THREE.BoxGeometry(0.075, 0.095, 0.04),
    eyeGeo: new THREE.BoxGeometry(0.028, 0.036, 0.028),
    glassesBridgeGeo: new THREE.BoxGeometry(0.02, 0.014, 0.21),
    glassesLensGeo: new THREE.BoxGeometry(0.022, 0.048, 0.068),
    armGeo: new THREE.BoxGeometry(0.11, 0.36, 0.1),
    envGeo: new THREE.BoxGeometry(0.18, 0.12, 0.024),
    sealGeo: new THREE.BoxGeometry(0.036, 0.036, 0.028),
    noteGeo: new THREE.BoxGeometry(0.14, 0.18, 0.02),
    bookGeo: new THREE.BoxGeometry(0.15, 0.19, 0.04),
    cupGeo: new THREE.CylinderGeometry(0.052, 0.04, 0.14, 10),
    cupLidGeo: new THREE.CylinderGeometry(0.056, 0.054, 0.025, 10),
    focusRingGeo: new THREE.RingGeometry(0.3, 0.38, 20),
    shadowGeo: new THREE.PlaneGeometry(0.78, 0.78),
    hitGeo: new THREE.CylinderGeometry(0.24, 0.23, 1.44, 8),
    hitMat: new THREE.MeshBasicMaterial({ visible: false }),
    mats: new Map(),
    shadowMatCache: new WeakMap(),
  };
  return cachedVisitorResources;
}

export function clearVisitorSharedResources(): void {
  cachedVisitorResources = null;
}

function getSharedStandardMat(
  res: VisitorSharedResources,
  color: number,
  roughness: number,
  metalness = 0
): THREE.MeshStandardMaterial {
  const key = `${color}:${roughness}:${metalness}`;
  let mat = res.mats.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    res.mats.set(key, mat);
  }
  return mat;
}

function getSharedShadowMat(
  res: VisitorSharedResources,
  shadowTex: THREE.CanvasTexture
): THREE.MeshBasicMaterial {
  let mat = res.shadowMatCache.get(shadowTex);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    });
    res.shadowMatCache.set(shadowTex, mat);
  }
  return mat;
}

export function createVisitorRig(
  seedKey: string,
  shadowTex: THREE.CanvasTexture,
  options?: { showBubbleSprite?: boolean; castShadow?: boolean }
): VisitorRig {
  const res = getVisitorSharedResources();
  const showBubbleSprite = options?.showBubbleSprite ?? true;
  const shouldCastShadow = options?.castShadow ?? true;
  const seed = hashString(seedKey);
  const jacketHex = VISITOR_COLORS[seed % VISITOR_COLORS.length];
  const skinHex = SKIN_TONES[(seed >> 2) % SKIN_TONES.length];
  const hairHex = HAIR_TONES[(seed >> 4) % HAIR_TONES.length];

  const jacketMat = getSharedStandardMat(res, jacketHex, 0.78);
  const skinMat = getSharedStandardMat(res, skinHex, 0.58);
  const hairMat = getSharedStandardMat(res, hairHex, 0.74);
  const pantsMat = getSharedStandardMat(res, 0x34363a, 0.88);
  const shoeMat = getSharedStandardMat(res, 0x1d1d1f, 0.45);

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0, 0.44, -0.095);
  const leftLeg = new THREE.Mesh(res.legGeo, pantsMat);
  leftLeg.position.y = -0.21;
  leftLeg.castShadow = shouldCastShadow;
  const leftShoe = new THREE.Mesh(res.shoeGeo, shoeMat);
  leftShoe.position.set(-0.03, -0.4, 0);
  leftLegPivot.add(leftLeg, leftShoe);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0, 0.44, 0.095);
  const rightLeg = new THREE.Mesh(res.legGeo, pantsMat);
  rightLeg.position.y = -0.21;
  rightLeg.castShadow = shouldCastShadow;
  const rightShoe = new THREE.Mesh(res.shoeGeo, shoeMat);
  rightShoe.position.set(-0.03, -0.4, 0);
  rightLegPivot.add(rightLeg, rightShoe);
  bodyGroup.add(rightLegPivot);

  const torso = new THREE.Mesh(res.torsoGeo, jacketMat);
  torso.position.set(0, 0.69, 0);
  torso.castShadow = shouldCastShadow;
  bodyGroup.add(torso);

  const hatColors = [0x2c2c2e, 0x7c3f34, 0x3b5249, 0x35465e, 0x8f6b3e];
  const scarfColors = [0xb4654a, 0x4f7572, 0xc7a356, 0x7e6b9e];
  const headStyle = seed % 6;
  const hatMat = getSharedStandardMat(res, hatColors[(seed >> 1) % hatColors.length], 0.72);

  const collar = new THREE.Mesh(res.collarGeo, getSharedStandardMat(res, 0xf7f4ee, 0.85));
  collar.position.set(0, 0.92, 0);
  bodyGroup.add(collar);

  if ((seed >> 5) % 4 === 0) {
    const scarfMat = getSharedStandardMat(res, scarfColors[(seed >> 3) % scarfColors.length], 0.82);
    const scarfWrap = new THREE.Mesh(res.scarfWrapGeo, scarfMat);
    scarfWrap.position.set(0, 0.955, 0);
    const scarfTail = new THREE.Mesh(res.scarfTailGeo, scarfMat);
    scarfTail.position.set(-0.145, 0.82, 0.07);
    bodyGroup.add(scarfWrap, scarfTail);
  }

  if ((seed >> 6) % 5 === 0) {
    const pack = new THREE.Mesh(res.packGeo, getSharedStandardMat(res, 0x5c4b3b, 0.78));
    pack.position.set(0.18, 0.71, 0);
    pack.castShadow = shouldCastShadow;
    bodyGroup.add(pack);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.1, 0);

  const head = new THREE.Mesh(res.headGeo, skinMat);
  head.castShadow = shouldCastShadow;
  headGroup.add(head);

  if (headStyle === 0) {
    const hair = new THREE.Mesh(res.hairGeo, hairMat);
    hair.position.set(0.01, 0.118, 0);
    headGroup.add(hair);
  } else if (headStyle === 1) {
    const hairTop = new THREE.Mesh(res.hairGeo, hairMat);
    hairTop.position.set(0.01, 0.118, 0);
    const bun = new THREE.Mesh(res.bunGeo, hairMat);
    bun.position.set(0.15, 0.1, 0);
    headGroup.add(hairTop, bun);
  } else if (headStyle === 2) {
    const cap = new THREE.Mesh(res.capGeo, hatMat);
    cap.position.set(0, 0.125, 0);
    const brim = new THREE.Mesh(res.brimGeo, hatMat);
    brim.position.set(-0.17, 0.085, 0);
    headGroup.add(cap, brim);
  } else if (headStyle === 3) {
    const beanie = new THREE.Mesh(res.beanieGeo, hatMat);
    beanie.position.set(0, 0.14, 0);
    const cuff = new THREE.Mesh(res.cuffGeo, hatMat);
    cuff.position.set(0, 0.105, 0);
    const pom = new THREE.Mesh(res.pomGeo, getSharedStandardMat(res, 0xf4efe6, 0.9));
    pom.position.set(0.01, 0.225, 0);
    headGroup.add(beanie, cuff, pom);
  } else if (headStyle === 4) {
    const brim = new THREE.Mesh(res.fedoraBrimGeo, hatMat);
    brim.position.set(0, 0.11, 0);
    const crown = new THREE.Mesh(res.fedoraCrownGeo, hatMat);
    crown.position.set(0, 0.175, 0);
    const ribbon = new THREE.Mesh(res.fedoraRibbonGeo, getSharedStandardMat(res, 0x191919, 0.6));
    ribbon.position.set(0, 0.132, 0);
    headGroup.add(brim, crown, ribbon);
  } else {
    const hair = new THREE.Mesh(res.hairGeo, hairMat);
    hair.position.set(0.01, 0.118, 0);
    const band = new THREE.Mesh(res.headbandGeo, getSharedStandardMat(res, 0x242426, 0.45));
    band.position.set(0, 0.165, 0);
    headGroup.add(hair, band);
    const cupMat = getSharedStandardMat(res, 0x242426, 0.4);
    [-0.145, 0.145].forEach((hz) => {
      const cup = new THREE.Mesh(res.earCupGeo, cupMat);
      cup.position.set(0, 0.01, hz);
      headGroup.add(cup);
    });
  }

  const eyeMat = getSharedStandardMat(res, 0x191919, 0.3);
  [-0.05, 0.05].forEach((ez) => {
    const eye = new THREE.Mesh(res.eyeGeo, eyeMat);
    eye.position.set(-0.125, 0.018, ez);
    headGroup.add(eye);
  });

  if ((seed >> 3) % 4 === 0) {
    const glassMat = getSharedStandardMat(res, 0x1b1b1e, 0.3);
    const lensMat = getSharedStandardMat(res, 0x262930, 0.25, 0.3);
    const bridge = new THREE.Mesh(res.glassesBridgeGeo, glassMat);
    bridge.position.set(-0.132, 0.022, 0);
    headGroup.add(bridge);
    [-0.055, 0.055].forEach((gz) => {
      const lens = new THREE.Mesh(res.glassesLensGeo, lensMat);
      lens.position.set(-0.132, 0.018, gz);
      headGroup.add(lens);
    });
  }

  bodyGroup.add(headGroup);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 0.86, -0.245);
  const leftArm = new THREE.Mesh(res.armGeo, jacketMat);
  leftArm.position.y = -0.16;
  leftArm.castShadow = shouldCastShadow;
  leftArmPivot.add(leftArm);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0, 0.86, 0.245);
  const rightArm = new THREE.Mesh(res.armGeo, jacketMat);
  rightArm.position.y = -0.16;
  rightArm.castShadow = shouldCastShadow;
  rightArmPivot.add(rightArm);

  const propType = seed % 4;
  if (propType === 0) {
    const env = new THREE.Mesh(res.envGeo, getSharedStandardMat(res, 0xfffcf5, 0.65));
    env.position.set(-0.08, -0.34, 0.01);
    env.rotation.set(0.15, 0.35, -0.2);
    const seal = new THREE.Mesh(res.sealGeo, getSharedStandardMat(res, 0xb4654a, 0.45));
    seal.position.set(-0.08, -0.34, 0.014);
    seal.rotation.set(0.15, 0.35, -0.2);
    rightArmPivot.add(env, seal);
  } else if (propType === 1) {
    const note = new THREE.Mesh(res.noteGeo, getSharedStandardMat(res, 0xf7f2e7, 0.78));
    note.position.set(-0.07, -0.34, 0);
    note.rotation.set(0.1, 0.2, 0.18);
    rightArmPivot.add(note);
  } else if (propType === 2) {
    const book = new THREE.Mesh(res.bookGeo, getSharedStandardMat(res, 0x4f6d7a, 0.7));
    book.position.set(-0.07, -0.35, 0);
    book.rotation.y = 0.25;
    rightArmPivot.add(book);
  } else {
    const cup = new THREE.Mesh(res.cupGeo, getSharedStandardMat(res, 0xf6efe2, 0.5));
    cup.position.set(-0.07, -0.34, 0);
    const lid = new THREE.Mesh(res.cupLidGeo, getSharedStandardMat(res, 0x2a2a2c, 0.4));
    lid.position.set(-0.07, -0.265, 0);
    rightArmPivot.add(cup, lid);
  }

  bodyGroup.add(rightArmPivot);

  const focusRing = new THREE.Mesh(
    res.focusRingGeo,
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

  const shadow = new THREE.Mesh(res.shadowGeo, getSharedShadowMat(res, shadowTex));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.032;
  root.add(shadow);

  const hitMesh = new THREE.Mesh(res.hitGeo, res.hitMat);
  hitMesh.position.y = 0.76;
  root.add(hitMesh);

  let bubbleSprite: THREE.Sprite | null = null;
  let bubbleTexture: THREE.CanvasTexture | null = null;
  let bubbleCanvas: HTMLCanvasElement | null = null;

  if (showBubbleSprite) {
    bubbleCanvas = document.createElement('canvas');
    bubbleCanvas.width = 512;
    bubbleCanvas.height = 256;
    bubbleTexture = new THREE.CanvasTexture(bubbleCanvas);
    bubbleTexture.colorSpace = THREE.SRGBColorSpace;
    const spriteMat = new THREE.SpriteMaterial({
      map: bubbleTexture,
      transparent: true,
      depthWrite: false,
    });
    bubbleSprite = new THREE.Sprite(spriteMat);
    bubbleSprite.scale.set(0.95, 0.47, 1);
    bubbleSprite.position.set(0, 1.66, 0);
    bodyGroup.add(bubbleSprite);
  }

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

