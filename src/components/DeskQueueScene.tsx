import { useEffect, useRef, useState } from 'react';
import { Pause, Pencil, Play } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  clearVisitorSharedResources,
  CONSULTANT_POSITION,
  createBirdRig,
  createConsultationDesk,
  createDeskNameplate,
  createEnvironmentStage,
  createOfficeCertificates,
  createOfficeChair,
  createSeatedConsultant,
  createSecurityBarrierRig,
  createSoftShadowTexture,
  createVisitorRig,
  CROWD_FILL_ORDER,
  DESK_POSITION,
  disposeVisitorRig,
  LEFT_QUEUE_WAYPOINTS,
  RIGHT_CROWD_SLOTS,
  SECURITY_GATE_POS,
  worldToScreen,
  type BirdRig,
  type VisitorRig,
} from '../scene/deskQueueBuilders';
import type { CertificateTrio, CertificateVariant } from './CertificateModal';
import {
  ADVISOR_NAME_MAX_LENGTH,
  normalizeAdvisorName,
  type Dilemma,
  type VoteChoice,
} from '../utils/dilemmaLogic';

export interface VoteReactionEvent {
  dilemmaId: string;
  choice: VoteChoice;
  seq: number;
}

export interface CrowdDeliveryEvent {
  dilemmaId: string;
  crowdIndex: number;
  seq: number;
}

export interface CrowdGrowthToast {
  id: number;
  headline: string;
  tone: 'majority' | 'minority' | 'close';
}

export type ConsultantEntranceMode = 'waiting' | 'entering' | 'seated';

interface DeskQueueSceneProps {
  dilemmas: Dilemma[];
  officeQueue: Dilemma[];
  outsideQueue: Dilemma[];
  scrollCursor: number;
  activeIndex: number;
  isWheelSpinning: boolean;
  animationsPaused: boolean;
  advisorName: string;
  answeredCount: number;
  answeredIds?: readonly string[];
  crowdToast: CrowdGrowthToast | null;
  consultantEntranceMode: ConsultantEntranceMode;
  certificates: CertificateTrio;
  lastVoteEvent: VoteReactionEvent | null;
  crowdDeliveryEvent: CrowdDeliveryEvent | null;
  onJumpSteps: (delta: number) => void;
  onSelectFromCrowd: (dilemmaId: string, crowdIndex: number) => void;
  onCrowdTravelerReady?: (dilemmaId: string) => void;
  onSelectCertificate: (variant: CertificateVariant) => void;
  onToggleAnimations: () => void;
  onChangeAdvisorName: (name: string) => void;
}

interface DepartingVisitor {
  rig: VisitorRig;
  elapsed: number;
  duration: number;
  celebrating: boolean;
  exitCurve?: THREE.CatmullRomCurve3;
}

interface TravelingVisitor {
  dilemmaId: string;
  crowdIndex: number;
  rig: VisitorRig;
  curve: THREE.CatmullRomCurve3;
  elapsed: number;
  duration: number;
  notifiedReady?: boolean;
}

interface IncomingCrowdVisitor {
  crowdIndex: number;
  rig: VisitorRig;
  startX: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  targetScale: number;
  targetYaw: number;
  elapsed: number;
  duration: number;
  curve?: THREE.CatmullRomCurve3;
}

interface QueueWalkIn {
  curve: THREE.CatmullRomCurve3;
  elapsed: number;
  duration: number;
  endPos: THREE.Vector3;
}

interface HoveredPersonInfo {
  zone: 'queue' | 'crowd';
  slotOffset?: number;
  question: string;
  screenX: number;
  screenY: number;
  isFront: boolean;
}

const LEFT_QUEUE_COUNT = LEFT_QUEUE_WAYPOINTS.length;

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

export function DeskQueueScene({
  dilemmas,
  officeQueue,
  outsideQueue,
  scrollCursor,
  activeIndex,
  isWheelSpinning,
  animationsPaused,
  advisorName,
  answeredCount,
  answeredIds,
  crowdToast,
  consultantEntranceMode,
  certificates,
  lastVoteEvent,
  crowdDeliveryEvent,
  onJumpSteps,
  onSelectFromCrowd,
  onCrowdTravelerReady,
  onSelectCertificate,
  onToggleAnimations,
  onChangeAdvisorName,
}: DeskQueueSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const frontBubbleRef = useRef<HTMLDivElement | null>(null);
  const consultantTagRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hoveredPerson, setHoveredPerson] = useState<HoveredPersonInfo | null>(null);
  const [frontBubble, setFrontBubble] = useState<{
    text: string;
    mode: 'front' | 'voted_a' | 'voted_b';
  } | null>(null);
  const [cameraPitchDeg, setCameraPitchDeg] = useState<number>(28);
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>(advisorName);

  useEffect(() => {
    if (!isEditingTitle) {
      setTitleDraft(advisorName);
    }
  }, [advisorName, isEditingTitle]);

  const commitAdvisorName = () => {
    const clean = normalizeAdvisorName(titleDraft);
    setTitleDraft(clean);
    setIsEditingTitle(false);
    onChangeAdvisorName(clean);
  };

  const stateRef = useRef({
    dilemmas,
    officeQueue,
    outsideQueue,
    scrollCursor,
    activeIndex,
    isWheelSpinning,
    animationsPaused,
    advisorName,
    answeredCount,
    answeredIds: answeredIds ?? ([] as readonly string[]),
    consultantEntranceMode,
    certificates,
    lastVoteEvent,
    crowdDeliveryEvent,
    onJumpSteps,
    onSelectFromCrowd,
    onCrowdTravelerReady,
    onSelectCertificate,
    cameraPitchDeg,
  });

  stateRef.current = {
    dilemmas,
    officeQueue,
    outsideQueue,
    scrollCursor,
    activeIndex,
    isWheelSpinning,
    animationsPaused,
    advisorName,
    answeredCount,
    answeredIds: answeredIds ?? ([] as readonly string[]),
    consultantEntranceMode,
    certificates,
    lastVoteEvent,
    crowdDeliveryEvent,
    onJumpSteps,
    onSelectFromCrowd,
    onCrowdTravelerReady,
    onSelectCertificate,
    cameraPitchDeg,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = Math.max(container.clientWidth, 1024);
    const initHeight = Math.max(container.clientHeight, 640);
    renderer.setSize(initWidth, initHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xe6f1fb, 24, 54);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Elevated perspective camera controlled live via cameraPitchDeg
    const camera = new THREE.PerspectiveCamera(36, initWidth / initHeight, 0.1, 70);
    const cameraTarget = new THREE.Vector3(0, 0.35, 0);
    const cameraRadius = 13.8;
    const initRad = THREE.MathUtils.degToRad(stateRef.current.cameraPitchDeg);
    camera.position.set(
      0,
      cameraTarget.y + cameraRadius * Math.sin(initRad),
      cameraRadius * Math.cos(initRad)
    );
    camera.lookAt(cameraTarget);

    const hemi = new THREE.HemisphereLight(0xdceafe, 0xd8cfc2, 0.94);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.72);
    keyLight.position.set(-5.0, 9.5, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 1536, isSoftwareGl ? 1024 : 1536);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -13.5;
    keyLight.shadow.camera.right = 13.5;
    keyLight.shadow.camera.top = 9.5;
    keyLight.shadow.camera.bottom = -9.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfffbeb, 0.55);
    rimLight.position.set(7.5, 5.5, -5.5);
    scene.add(rimLight);

    const shadowTex = createSoftShadowTexture();
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const stage = createEnvironmentStage(shadowTex);
    const deskRig = createConsultationDesk(shadowTex);
    const deskNameplate = createDeskNameplate(stateRef.current.advisorName, maxAnisotropy);
    deskRig.group.add(deskNameplate.group);
    const officeCertificates = createOfficeCertificates(
      stateRef.current.advisorName,
      stateRef.current.answeredCount,
      stateRef.current.certificates,
      maxAnisotropy
    );
    const officeChair = createOfficeChair(shadowTex);
    const consultant = createSeatedConsultant(shadowTex);
    const securityBarrier = createSecurityBarrierRig(shadowTex);
    scene.add(
      stage,
      officeCertificates.group,
      deskRig.group,
      officeChair,
      consultant.root,
      securityBarrier.root
    );

    const certificateHitMeshes = officeCertificates.hitTargets.map((t) => t.mesh);
    let hoveredCertificate: CertificateVariant | null = null;

    // Clean entrance walk spline from the bottom-front open cobblestone doorway (right of the green hedge),
    // curving across the office rug past the desk front and floor lamp right into the waiting chair.
    const consultantWalkCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.35, 0, 4.95),
        new THREE.Vector3(-4.48, 0, 2.55),
        new THREE.Vector3(-5.18, 0, 1.82),
        new THREE.Vector3(-6.18, 0, 1.18),
        new THREE.Vector3(-6.68, 0, 0.36),
        new THREE.Vector3(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z),
      ],
      false,
      'centripetal',
      0.5
    );

    type EntrancePhase = 'waiting' | 'walk' | 'sit' | 'open_laptop' | 'seated';
    let lastRequestedEntranceMode: ConsultantEntranceMode = stateRef.current.consultantEntranceMode;
    let entrancePhase: EntrancePhase =
      stateRef.current.consultantEntranceMode === 'seated'
        ? 'seated'
        : stateRef.current.consultantEntranceMode === 'entering'
          ? 'walk'
          : 'waiting';
    let entranceElapsed = 0;

    const LAPTOP_CLOSED_ROT_Z = Math.PI / 2;
    const LAPTOP_OPEN_ROT_Z = -0.22;
    const SEATED_LEG_ROT_Z = Math.PI / 2 - 0.08;

    const applyConsultantWaitingState = () => {
      consultant.root.visible = false;
      consultant.root.position.set(-4.35, 0, 4.95);
      deskRig.laptopLidPivot.rotation.z = LAPTOP_CLOSED_ROT_Z;
      deskRig.screenMat.emissiveIntensity = 0.0;
    };

    const applyConsultantSeatedState = () => {
      consultant.root.visible = true;
      consultant.root.position.set(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z);
      consultant.root.rotation.y = -0.22;
      consultant.bodyGroup.position.y = 0;
      consultant.leftLegPivot.rotation.z = SEATED_LEG_ROT_Z;
      consultant.rightLegPivot.rotation.z = SEATED_LEG_ROT_Z;
      consultant.leftArmPivot.rotation.z = 0;
      consultant.rightArmPivot.rotation.z = 0;
      deskRig.laptopLidPivot.rotation.z = LAPTOP_OPEN_ROT_Z;
      deskRig.screenMat.emissiveIntensity = 0.44;
    };

    if (entrancePhase === 'waiting') {
      applyConsultantWaitingState();
    } else if (entrancePhase === 'seated') {
      applyConsultantSeatedState();
    } else {
      consultant.root.visible = true;
      consultant.root.position.set(-4.35, 0, 4.95);
      deskRig.laptopLidPivot.rotation.z = LAPTOP_CLOSED_ROT_Z;
      deskRig.screenMat.emissiveIntensity = 0.0;
    }

    // 5 graceful birds with randomized cross-sky spline routes across BOTH left park & right street/park
    interface BirdActor {
      rig: BirdRig;
      curve: THREE.CatmullRomCurve3;
      elapsed: number;
      duration: number;
      flapOffset: number;
    }

    function pickRandomBirdRoute(): THREE.CatmullRomCurve3 {
      const randRange = (min: number, max: number) => min + Math.random() * (max - min);
      const pattern = Math.floor(Math.random() * 4);
      const pts: THREE.Vector3[] = [];
      if (pattern === 0) {
        // Left park -> sweep over rear road/trees -> right street sky
        pts.push(
          new THREE.Vector3(randRange(-14, -11), randRange(2.9, 4.2), randRange(-2.5, 2.8)),
          new THREE.Vector3(randRange(-7.5, -4.2), randRange(3.2, 4.5), randRange(-6.2, -2.8)),
          new THREE.Vector3(randRange(-1.0, 2.5), randRange(3.3, 4.6), randRange(-5.8, -2.0)),
          new THREE.Vector3(randRange(5.0, 8.5), randRange(3.0, 4.3), randRange(-4.5, 0.8)),
          new THREE.Vector3(randRange(11.5, 14.5), randRange(2.9, 4.2), randRange(-5.5, 2.2))
        );
      } else if (pattern === 1) {
        // Right sky -> sweep over pocket park & glass office -> left park sky
        pts.push(
          new THREE.Vector3(randRange(11.5, 14.5), randRange(3.0, 4.3), randRange(-5.0, 1.5)),
          new THREE.Vector3(randRange(5.2, 8.2), randRange(3.2, 4.5), randRange(-3.2, 1.2)),
          new THREE.Vector3(randRange(-0.5, 2.2), randRange(3.4, 4.6), randRange(-6.0, -3.0)),
          new THREE.Vector3(randRange(-6.5, -3.5), randRange(3.1, 4.3), randRange(-4.8, -1.2)),
          new THREE.Vector3(randRange(-14, -11), randRange(2.9, 4.1), randRange(-3.0, 2.5))
        );
      } else if (pattern === 2) {
        // Left-side park meandering flight out toward rear horizon
        pts.push(
          new THREE.Vector3(randRange(-13.5, -10.5), randRange(2.8, 3.8), randRange(2.2, 4.5)),
          new THREE.Vector3(randRange(-10.2, -7.8), randRange(3.0, 4.1), randRange(-0.6, 1.8)),
          new THREE.Vector3(randRange(-8.2, -4.5), randRange(3.1, 4.2), randRange(-5.2, -3.2)),
          new THREE.Vector3(randRange(-4.5, -1.2), randRange(3.3, 4.4), randRange(-10.5, -8.2))
        );
      } else {
        // Right-side street & park sweep
        pts.push(
          new THREE.Vector3(randRange(3.2, 5.8), randRange(3.0, 4.0), randRange(-10.2, -8.2)),
          new THREE.Vector3(randRange(5.4, 8.8), randRange(2.9, 4.0), randRange(-5.2, -2.4)),
          new THREE.Vector3(randRange(6.8, 10.2), randRange(3.0, 4.1), randRange(-0.8, 2.6)),
          new THREE.Vector3(randRange(11.8, 14.5), randRange(3.1, 4.3), randRange(-2.5, 3.2))
        );
      }
      return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    }

    const birdActors: BirdActor[] = Array.from({ length: 5 }, (_, idx) => {
      const rig = createBirdRig(idx);
      const scale = 0.72 + (idx % 3) * 0.1;
      rig.root.scale.setScalar(scale);
      const curve = pickRandomBirdRoute();
      const duration = 13 + idx * 2.1;
      const elapsed = (idx / 5) * duration;
      const startPos = curve.getPoint(elapsed / duration);
      rig.root.position.copy(startPos);
      scene.add(rig.root);
      return { rig, curve, elapsed, duration, flapOffset: idx * 1.37 };
    });

    const _birdPos = new THREE.Vector3();
    const _birdAhead = new THREE.Vector3();
    const _curvePos = new THREE.Vector3();
    const _curveAhead = new THREE.Vector3();
    const _desiredIds = new Set<string>();
    const _previousOutsidePos = new Map<string, { x: number; z: number }>();
    const _activeCrowdWalkers: Array<{ x: number; z: number }> = [];
    let cachedViewportW = initWidth;
    let cachedViewportH = initHeight;
    let cachedListRef: readonly Dilemma[] | null = null;
    let cachedOfficeRef: readonly Dilemma[] | null = null;
    let cachedOutsideRef: readonly Dilemma[] | null = null;
    let cachedAnsweredRef: readonly string[] | null = null;
    let cachedOfficeKey = '';
    let cachedOutsideKey = '';
    let cachedOutsideIdSet = new Set<string>();
    let cachedAnsweredIdSet = new Set<string>();
    let interactablesDirty = false;

    // Strict 1-to-1 mapping: every visible outside character corresponds to ONE real outsideQueue dilemma.
    // No duplicates, no invented replacements, no arbitrary counts.
    const outsideSlotById = new Map<string, number>();
    const outsideIdBySlot: Array<string | null> = new Array(RIGHT_CROWD_SLOTS.length).fill(null);
    const crowdRigs: Array<VisitorRig | null> = new Array(RIGHT_CROWD_SLOTS.length).fill(null);
    const pendingOutsideOrigins = new Map<string, { x: number; z: number }>();
    let lastOutsideKey = '';
    let lastOfficeKey = '';

    const crowdJostles = RIGHT_CROWD_SLOTS.map(() => ({
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      bumpTimer: 0,
      bumpYaw: 0,
    }));

    // Left office queue state (0..4 real officeQueue dilemmas)
    const queueVisitors = new Map<string, VisitorRig>();
    const queueWalkIns = new Map<string, QueueWalkIn>();
    const departingVisitors: DepartingVisitor[] = [];
    const incomingCrowdVisitors: IncomingCrowdVisitor[] = [];
    let travelingVisitor: TravelingVisitor | null = null;
    const queueSlotInfo = new Map<
      string,
      { slotOffset: number; dilemmaIndex: number; question: string }
    >();

    function getMaxVisibleRightX(aspectRatio: number): number {
      const halfSpan = Math.tan(THREE.MathUtils.degToRad(36 * 0.5)) * cameraRadius * aspectRatio;
      return Math.max(3.9, halfSpan - 0.45);
    }

    let currentMaxRightX = getMaxVisibleRightX(initWidth / initHeight);

    const interactables: THREE.Mesh[] = [];
    function rebuildInteractables() {
      interactables.length = 0;
      for (const rig of queueVisitors.values()) {
        interactables.push(rig.hitMesh);
      }
      for (let c = 0; c < crowdRigs.length; c++) {
        const rig = crowdRigs[c];
        if (rig && rig.root.visible) {
          interactables.push(rig.hitMesh);
        }
      }
    }

    function findEmptyVisibleOutsideSlot(): number {
      for (let r = 0; r < CROWD_FILL_ORDER.length; r++) {
        const slotIdx = CROWD_FILL_ORDER[r];
        if (
          outsideIdBySlot[slotIdx] === null &&
          RIGHT_CROWD_SLOTS[slotIdx].x <= currentMaxRightX
        ) {
          return slotIdx;
        }
      }
      for (let r = 0; r < CROWD_FILL_ORDER.length; r++) {
        const slotIdx = CROWD_FILL_ORDER[r];
        if (outsideIdBySlot[slotIdx] === null) {
          return slotIdx;
        }
      }
      return -1;
    }

    function removeIncomingForSlot(slotIdx: number) {
      for (let i = incomingCrowdVisitors.length - 1; i >= 0; i--) {
        if (incomingCrowdVisitors[i].crowdIndex === slotIdx) {
          scene.remove(incomingCrowdVisitors[i].rig.root);
          disposeVisitorRig(incomingCrowdVisitors[i].rig);
          incomingCrowdVisitors.splice(i, 1);
        }
      }
    }

    function syncOutsideCrowd(
      targetOutside: readonly Dilemma[],
      allowWalkIn: boolean
    ) {
      const desiredIds = new Set(targetOutside.map((d) => d.id));
      let changed = false;

      // 1. Vacate any slot whose real dilemma left outsideQueue (answered or moved into office)
      for (let c = 0; c < outsideIdBySlot.length; c++) {
        const occupantId = outsideIdBySlot[c];
        if (occupantId && !desiredIds.has(occupantId)) {
          outsideSlotById.delete(occupantId);
          outsideIdBySlot[c] = null;
          removeIncomingForSlot(c);
          const rig = crowdRigs[c];
          if (rig) {
            scene.remove(rig.root);
            disposeVisitorRig(rig);
            crowdRigs[c] = null;
          }
          changed = true;
        }
      }

      // 2. Assign each real waiting dilemma that lacks a spot into an empty visible slot
      for (let i = 0; i < targetOutside.length; i++) {
        const item = targetOutside[i];
        // Never duplicate someone currently mid-walk to the desk
        if (travelingVisitor && travelingVisitor.dilemmaId === item.id) {
          continue;
        }
        const existingSlot = outsideSlotById.get(item.id);
        if (existingSlot !== undefined) {
          const rig = crowdRigs[existingSlot];
          const slot = RIGHT_CROWD_SLOTS[existingSlot];
          if (rig && slot) {
            const shouldShow = slot.x <= currentMaxRightX;
            if (rig.root.visible !== shouldShow) {
              rig.root.visible = shouldShow;
              changed = true;
            }
          }
          continue;
        }

        const slotIdx = findEmptyVisibleOutsideSlot();
        if (slotIdx === -1) break;

        const slot = RIGHT_CROWD_SLOTS[slotIdx];
        outsideSlotById.set(item.id, slotIdx);
        outsideIdBySlot[slotIdx] = item.id;
        removeIncomingForSlot(slotIdx);

        const origin = pendingOutsideOrigins.get(item.id);
        pendingOutsideOrigins.delete(item.id);

        const rig = createVisitorRig(item.id, shadowTex, {
          showBubbleSprite: false,
          castShadow: slotIdx < 40,
        });
        rig.hitMesh.userData = {
          zone: 'crowd',
          crowdIndex: slotIdx,
          dilemmaId: item.id,
        };
        rig.root.scale.setScalar(slot.scale);

        if (!allowWalkIn) {
          rig.root.position.set(slot.x, 0, slot.z);
          rig.root.rotation.y = slot.yawBias;
          rig.root.visible = slot.x <= currentMaxRightX;
          scene.add(rig.root);
          crowdRigs[slotIdx] = rig;
        } else {
          const startX = origin ? origin.x : Math.max(currentMaxRightX + 0.8, 7.65 - slot.z * 0.42);
          const startZ = origin
            ? origin.z
            : THREE.MathUtils.clamp(slot.z + ((slotIdx % 3) - 1) * 0.18, -1.25, 4.5);
          rig.root.position.set(startX, 0, startZ);
          rig.root.visible = true;
          scene.add(rig.root);
          crowdRigs[slotIdx] = null;

          let walkOutCurve: THREE.CatmullRomCurve3 | undefined;
          let walkDuration = 1.55;
          if (origin) {
            const distFromGate = Math.hypot(slot.x - 3.75, slot.z + 0.1);
            const pts: THREE.Vector3[] = [
              new THREE.Vector3(startX, 0, startZ),
              new THREE.Vector3(startX + 0.55, 0, THREE.MathUtils.clamp(startZ - 0.38, -0.78, 0.25)),
              new THREE.Vector3(-2.55, 0, -0.68),
              new THREE.Vector3(0.25, 0, -0.52),
              new THREE.Vector3(SECURITY_GATE_POS.x, 0, SECURITY_GATE_POS.z),
            ];
            if (distFromGate > 0.65) {
              pts.push(new THREE.Vector3(3.75, 0, -0.1));
            }
            pts.push(new THREE.Vector3(slot.x, 0, slot.z));
            walkOutCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
            walkDuration = Math.min(2.15, 1.55 + distFromGate * 0.09);
            walkOutCurve.getPoint(0.04, _curveAhead);
            rig.root.rotation.y = Math.atan2(_curveAhead.z - startZ, -(_curveAhead.x - startX));
          } else {
            rig.root.rotation.y = Math.atan2(slot.z - startZ, -(slot.x - startX));
          }

          incomingCrowdVisitors.push({
            crowdIndex: slotIdx,
            rig,
            startX,
            startZ,
            targetX: slot.x,
            targetZ: slot.z,
            targetScale: slot.scale,
            targetYaw: slot.yawBias,
            elapsed: 0,
            duration: walkDuration,
            curve: walkOutCurve,
          });
        }
        changed = true;
      }

      if (changed) {
        rebuildInteractables();
      }
    }

    syncOutsideCrowd(stateRef.current.outsideQueue, false);
    lastOutsideKey = stateRef.current.outsideQueue.map((d) => d.id).join('|');

    let lastHandledCursor = stateRef.current.scrollCursor;
    let lastHandledVoteSeq = stateRef.current.lastVoteEvent?.seq ?? 0;
    let lastHandledDeliverySeq = stateRef.current.crowdDeliveryEvent?.seq ?? 0;
    let frontCelebrateTimer = 0;
    let frontCelebrateChoice: VoteChoice | null = null;
    let guardOpenTimer = 0;
    let ropeLiftAmount = 0;

    let hoveredTarget:
      | { zone: 'queue'; dilemmaId: string }
      | { zone: 'crowd'; crowdIndex: number }
      | null = null;

    function getOrCreateQueueVisitor(
      dilemmaId: string,
      spawnX: number,
      spawnZ: number
    ): VisitorRig {
      let rig = queueVisitors.get(dilemmaId);
      if (!rig) {
        rig = createVisitorRig(dilemmaId, shadowTex, {
          showBubbleSprite: false,
        });
        rig.root.position.set(spawnX, 0, spawnZ);
        rig.hitMesh.userData = {
          zone: 'queue',
          dilemmaId,
        };
        scene.add(rig.root);
        queueVisitors.set(dilemmaId, rig);
        rebuildInteractables();
      }
      return rig;
    }

    function syncQueueInitial() {
      const { officeQueue: office, dilemmas: fullList } = stateRef.current;
      if (office.length === 0) {
        rebuildInteractables();
        return;
      }
      queueSlotInfo.clear();
      for (let slot = 0; slot < Math.min(LEFT_QUEUE_COUNT, office.length); slot++) {
        const item = office[slot];
        const idxInFull = fullList.findIndex((d) => d.id === item.id);
        const wp = LEFT_QUEUE_WAYPOINTS[slot];
        const rig = getOrCreateQueueVisitor(item.id, wp.x, wp.z);
        rig.root.position.set(wp.x, 0, wp.z);
        const lookTarget = slot === 0 ? DESK_POSITION : LEFT_QUEUE_WAYPOINTS[slot - 1];
        const dx = lookTarget.x - wp.x;
        const dz = lookTarget.z - wp.z;
        rig.root.rotation.y = Math.atan2(dz, -dx);

        queueSlotInfo.set(item.id, {
          slotOffset: slot,
          dilemmaIndex: idxInFull >= 0 ? idxInFull : slot,
          question: item.question,
        });
        if (rig.bubbleSprite) rig.bubbleSprite.visible = false;
      }
      rebuildInteractables();
    }

    syncQueueInitial();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const headProjPos = new THREE.Vector3();
    let lastRaycastMs = 0;

    function getHoveredHeadProjection(
      rig: VisitorRig,
      zone: 'queue' | 'crowd'
    ): { screenX: number; screenY: number } {
      const w = cachedViewportW;
      const h = cachedViewportH;
      headProjPos.set(
        rig.root.position.x,
        rig.root.position.y + 1.72 * rig.root.scale.y,
        rig.root.position.z
      );
      const screen = worldToScreen(headProjPos, camera, w, h);
      const colHalf = Math.min(270, w * 0.27);
      const colLeft = w / 2 - colHalf;
      const colRight = w / 2 + colHalf;
      const clampedX =
        zone === 'crowd'
          ? Math.max(colRight + 128, Math.min(w - 130, screen.x))
          : Math.max(130, Math.min(colLeft - 128, screen.x));
      const clampedY = Math.max(96, Math.min(h - 30, screen.y));
      return { screenX: clampedX, screenY: clampedY };
    }

    function computeHoveredInfoFromHit(
      hitObject: THREE.Object3D
    ): HoveredPersonInfo | null {
      const { dilemmas: list } = stateRef.current;
      if (list.length === 0) return null;

      const data = hitObject.userData as {
        zone?: 'queue' | 'crowd';
        dilemmaId?: string;
        crowdIndex?: number;
      };

      if (data.zone === 'crowd' && typeof data.crowdIndex === 'number') {
        const rig = crowdRigs[data.crowdIndex];
        const boundId = outsideIdBySlot[data.crowdIndex];
        if (!rig || !rig.root.visible || !boundId) return null;
        const item = stateRef.current.outsideQueue.find((d) => d.id === boundId);
        if (!item) return null;
        const { screenX, screenY } = getHoveredHeadProjection(rig, 'crowd');
        return {
          zone: 'crowd',
          question: item.question,
          screenX,
          screenY,
          isFront: false,
        };
      }

      if (data.zone === 'queue' && data.dilemmaId) {
        const info = queueSlotInfo.get(data.dilemmaId);
        const rig = queueVisitors.get(data.dilemmaId);
        if (!info || !rig) return null;
        const { screenX, screenY } = getHoveredHeadProjection(rig, 'queue');
        return {
          zone: 'queue',
          slotOffset: info.slotOffset,
          question: info.question,
          screenX,
          screenY,
          isFront: info.slotOffset === 0,
        };
      }

      return null;
    }

    function updatePointerFromEvent(e: PointerEvent | MouseEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    let needsPausedRender = true;
    let lastPausedSnap = '';

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 40) return;
      lastRaycastMs = now;

      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);

      // Check framed office certificates first so hovering switches cursor to zoom-in magnifying glass
      const certHits = raycaster.intersectObjects(certificateHitMeshes, false);
      if (certHits.length > 0) {
        const variant = certHits[0].object.userData.certificateVariant as CertificateVariant | undefined;
        if (variant) {
          hoveredCertificate = variant;
          if (hoveredTarget !== null) {
            hoveredTarget = null;
            setHoveredPerson(null);
          }
          renderer.domElement.style.cursor = 'zoom-in';
          needsPausedRender = true;
          return;
        }
      }
      if (hoveredCertificate !== null) {
        hoveredCertificate = null;
        needsPausedRender = true;
      }

      const hits = raycaster.intersectObjects(interactables, false);

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const data = hitObj.userData as {
          zone?: 'queue' | 'crowd';
          dilemmaId?: string;
          crowdIndex?: number;
        };
        const info = computeHoveredInfoFromHit(hitObj);
        if (info) {
          if (data.zone === 'crowd' && typeof data.crowdIndex === 'number') {
            hoveredTarget = { zone: 'crowd', crowdIndex: data.crowdIndex };
          } else if (data.zone === 'queue' && data.dilemmaId) {
            hoveredTarget = { zone: 'queue', dilemmaId: data.dilemmaId };
          }
          setHoveredPerson(info);
          renderer.domElement.style.cursor = 'pointer';
          needsPausedRender = true;
          return;
        }
      }

      if (hoveredTarget !== null) {
        hoveredTarget = null;
        setHoveredPerson(null);
        renderer.domElement.style.cursor = 'default';
        needsPausedRender = true;
      } else {
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handlePointerLeave = () => {
      if (hoveredCertificate !== null) {
        hoveredCertificate = null;
        needsPausedRender = true;
      }
      if (hoveredTarget !== null) {
        hoveredTarget = null;
        setHoveredPerson(null);
        needsPausedRender = true;
      }
      renderer.domElement.style.cursor = 'default';
    };

    const handleClick = (e: MouseEvent) => {
      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);

      const certHits = raycaster.intersectObjects(certificateHitMeshes, false);
      if (certHits.length > 0) {
        const variant = certHits[0].object.userData.certificateVariant as CertificateVariant | undefined;
        if (variant) {
          hoveredCertificate = null;
          needsPausedRender = true;
          stateRef.current.onSelectCertificate(variant);
          return;
        }
      }

      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length === 0) return;

      const { dilemmas: list } = stateRef.current;
      if (list.length === 0) return;

      const data = hits[0].object.userData as {
        zone?: 'queue' | 'crowd';
        dilemmaId?: string;
        crowdIndex?: number;
      };

      if (data.zone === 'crowd' && typeof data.crowdIndex === 'number') {
        const boundId = outsideIdBySlot[data.crowdIndex];
        if (!boundId) return;
        const targetItem = stateRef.current.outsideQueue.find((d) => d.id === boundId);
        if (!targetItem) return;
        hoveredTarget = null;
        setHoveredPerson(null);
        needsPausedRender = true;
        stateRef.current.onSelectFromCrowd(targetItem.id, data.crowdIndex);
        return;
      }

      if (data.zone === 'queue' && data.dilemmaId) {
        const info = queueSlotInfo.get(data.dilemmaId);
        if (!info) return;
        const stepDelta = info.dilemmaIndex - stateRef.current.activeIndex;
        if (stepDelta !== 0) {
          stateRef.current.onJumpSteps(stepDelta);
        } else {
          frontCelebrateTimer = Math.max(frontCelebrateTimer, 0.7);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      cachedViewportW = w;
      cachedViewportH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      currentMaxRightX = getMaxVisibleRightX(camera.aspect);
      let visibilityChanged = false;
      for (let c = 0; c < crowdRigs.length; c++) {
        const rig = crowdRigs[c];
        if (!rig || !outsideIdBySlot[c]) continue;
        const shouldShow = RIGHT_CROWD_SLOTS[c].x <= currentMaxRightX;
        if (rig.root.visible !== shouldShow) {
          rig.root.visible = shouldShow;
          visibilityChanged = true;
        }
      }
      if (visibilityChanged) {
        rebuildInteractables();
      }
      needsPausedRender = true;
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let animElapsedSec = 0;
    let lastScrollStepMs = 0;
    let wasPaused = stateRef.current.animationsPaused;
    let lastFrontBubbleKey = '';
    let smoothBubbleX = 0;
    let smoothBubbleY = 0;
    let hasSmoothBubblePos = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function launchCrowdTraveler(dilemmaId: string, crowdIndex: number) {
      const slotIdx = outsideSlotById.get(dilemmaId) ?? crowdIndex;
      const crowdSlot = RIGHT_CROWD_SLOTS[slotIdx];
      if (!crowdSlot) return;

      // Finish/remove any in-flight traveler cleanly
      if (travelingVisitor) {
        scene.remove(travelingVisitor.rig.root);
        disposeVisitorRig(travelingVisitor.rig);
        travelingVisitor = null;
      }

      // Remove any existing queue rig for this same dilemma so we never duplicate a person
      const existingQueueRig = queueVisitors.get(dilemmaId);
      if (existingQueueRig) {
        if (existingQueueRig.bubbleSprite) existingQueueRig.bubbleSprite.visible = false;
        scene.remove(existingQueueRig.root);
        disposeVisitorRig(existingQueueRig);
        queueVisitors.delete(dilemmaId);
      }

      // Vacate their outside spot without spawning any fake replacement stranger
      outsideSlotById.delete(dilemmaId);
      if (outsideIdBySlot[slotIdx] === dilemmaId) {
        outsideIdBySlot[slotIdx] = null;
      }
      removeIncomingForSlot(slotIdx);
      const oldCrowdRig = crowdRigs[slotIdx];
      const liveStartX = oldCrowdRig ? oldCrowdRig.root.position.x : crowdSlot.x;
      const liveStartZ = oldCrowdRig ? oldCrowdRig.root.position.z : crowdSlot.z;
      if (oldCrowdRig) {
        scene.remove(oldCrowdRig.root);
        disposeVisitorRig(oldCrowdRig);
        crowdRigs[slotIdx] = null;
      }
      rebuildInteractables();

      const walkerRig = createVisitorRig(dilemmaId, shadowTex, {
        showBubbleSprite: false,
      });
      walkerRig.root.position.set(liveStartX, 0, liveStartZ);
      walkerRig.root.scale.setScalar(crowdSlot.scale);
      walkerRig.hitMesh.userData = {
        zone: 'queue',
        dilemmaId,
      };
      scene.add(walkerRig.root);

      const weavePts = buildCrowdWeavePoints(liveStartX, liveStartZ);
      const curve = new THREE.CatmullRomCurve3(
        [
          ...weavePts,
          new THREE.Vector3(0.2, 0, -0.35),
          new THREE.Vector3(-2.9, 0, 0.12),
          new THREE.Vector3(-5.38, 0, 0.72),
          new THREE.Vector3(-5.20, 0, -0.32),
          new THREE.Vector3(LEFT_QUEUE_WAYPOINTS[0].x, 0, LEFT_QUEUE_WAYPOINTS[0].z),
        ],
        false,
        'centripetal',
        0.5
      );
      curve.getPoint(0.04, _curveAhead);
      walkerRig.root.rotation.y = Math.atan2(
        _curveAhead.z - liveStartZ,
        -(_curveAhead.x - liveStartX)
      );

      const crowdDist = Math.hypot(
        liveStartX - SECURITY_GATE_POS.x,
        liveStartZ - SECURITY_GATE_POS.z
      );
      travelingVisitor = {
        dilemmaId,
        crowdIndex: slotIdx,
        rig: walkerRig,
        curve,
        elapsed: 0,
        duration: Math.min(1.85, 1.35 + crowdDist * 0.08),
        notifiedReady: false,
      };
    }

    function buildCrowdWeavePoints(startX: number, startZ: number): THREE.Vector3[] {
      const pts: THREE.Vector3[] = [new THREE.Vector3(startX, 0, startZ)];
      const distToGate = Math.hypot(startX - 3.48, startZ - 0.04);
      if (distToGate > 2.2) {
        const sign = Math.round(startX * 10 + startZ * 7) % 2 === 0 ? 1 : -1;
        pts.push(
          new THREE.Vector3(
            THREE.MathUtils.lerp(startX, 3.48, 0.36),
            0,
            THREE.MathUtils.lerp(startZ, 0.04, 0.36) + sign * 0.38
          ),
          new THREE.Vector3(
            THREE.MathUtils.lerp(startX, 3.48, 0.7),
            0,
            THREE.MathUtils.lerp(startZ, 0.04, 0.7) - sign * 0.3
          )
        );
      }
      if (Math.hypot(startX - 3.48, startZ - 0.04) > 0.65) {
        pts.push(new THREE.Vector3(3.48, 0, 0.04));
      }
      pts.push(new THREE.Vector3(SECURITY_GATE_POS.x, 0, SECURITY_GATE_POS.z));
      return pts;
    }

    function settleAllActiveMotionsForPause() {
      for (let i = incomingCrowdVisitors.length - 1; i >= 0; i--) {
        const inc = incomingCrowdVisitors[i];
        const slot = RIGHT_CROWD_SLOTS[inc.crowdIndex];
        if (slot && outsideIdBySlot[inc.crowdIndex]) {
          inc.rig.root.position.set(slot.x, 0, slot.z);
          inc.rig.root.scale.setScalar(slot.scale);
          inc.rig.root.rotation.y = slot.yawBias;
          inc.rig.root.visible = slot.x <= currentMaxRightX;
          inc.rig.leftLegPivot.rotation.z = 0;
          inc.rig.rightLegPivot.rotation.z = 0;
          inc.rig.leftArmPivot.rotation.z = 0;
          inc.rig.rightArmPivot.rotation.z = 0;
          inc.rig.bodyGroup.position.y = 0;
          crowdRigs[inc.crowdIndex] = inc.rig;
        } else {
          scene.remove(inc.rig.root);
          disposeVisitorRig(inc.rig);
        }
      }
      incomingCrowdVisitors.length = 0;

      if (travelingVisitor) {
        scene.remove(travelingVisitor.rig.root);
        disposeVisitorRig(travelingVisitor.rig);
        travelingVisitor = null;
      }

      for (let i = departingVisitors.length - 1; i >= 0; i--) {
        const dep = departingVisitors[i];
        scene.remove(dep.rig.root);
        disposeVisitorRig(dep.rig);
      }
      departingVisitors.length = 0;
      queueWalkIns.clear();
      syncOutsideCrowd(stateRef.current.outsideQueue, false);
      rebuildInteractables();

      for (let c = 0; c < crowdJostles.length; c++) {
        crowdJostles[c].x = 0;
        crowdJostles[c].z = 0;
        crowdJostles[c].vx = 0;
        crowdJostles[c].vz = 0;
        crowdJostles[c].bumpTimer = 0;
        crowdJostles[c].bumpYaw = 0;
      }
      guardOpenTimer = 0;
      ropeLiftAmount = 0;
      frontCelebrateTimer = 0;
      frontCelebrateChoice = null;
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const {
        dilemmas: list,
        officeQueue: targetOfficeQueue,
        outsideQueue: targetOutsideQueue,
        scrollCursor: cursor,
        isWheelSpinning: spinning,
        animationsPaused: paused,
        advisorName: curAdvisorName,
        answeredCount: curAnsweredCount,
        answeredIds: curAnsweredIds,
        lastVoteEvent: voteEv,
        crowdDeliveryEvent: deliveryEv,
        cameraPitchDeg: targetPitchDeg,
      } = stateRef.current;

      const listRefChanged = list !== cachedListRef;
      if (listRefChanged) cachedListRef = list;

      if (targetOfficeQueue !== cachedOfficeRef) {
        cachedOfficeRef = targetOfficeQueue;
        cachedOfficeKey = targetOfficeQueue.map((d) => d.id).join('|');
      }
      if (targetOutsideQueue !== cachedOutsideRef) {
        cachedOutsideRef = targetOutsideQueue;
        cachedOutsideKey = targetOutsideQueue.map((d) => d.id).join('|');
        cachedOutsideIdSet = new Set(targetOutsideQueue.map((d) => d.id));
      }
      if (curAnsweredIds !== cachedAnsweredRef) {
        cachedAnsweredRef = curAnsweredIds;
        cachedAnsweredIdSet = new Set(curAnsweredIds);
      }

      const officeKey = cachedOfficeKey;
      const outsideKey = cachedOutsideKey;
      const officeChanged = officeKey !== lastOfficeKey;

      const pitchRad = THREE.MathUtils.degToRad(targetPitchDeg);
      const desiredCamY = cameraTarget.y + cameraRadius * Math.sin(pitchRad);
      const desiredCamZ = cameraRadius * Math.cos(pitchRad);
      const camMoving =
        Math.abs(camera.position.y - desiredCamY) > 0.002 ||
        Math.abs(camera.position.z - desiredCamZ) > 0.002;

      const pausedSnap = paused
        ? `${cursor}:${list.length}:${officeKey}:${outsideKey}:${spinning}:${targetPitchDeg.toFixed(2)}:${curAdvisorName}:${curAnsweredCount}:${stateRef.current.consultantEntranceMode}:${hoveredCertificate ?? 'none'}:${deliveryEv?.seq ?? 0}:${voteEv?.seq ?? 0}:${hoveredTarget ? (hoveredTarget.zone === 'crowd' ? `c${hoveredTarget.crowdIndex}` : `q${hoveredTarget.dilemmaId}`) : 'none'}:${lastFrontBubbleKey}`
        : '';

      if (!paused) {
        animElapsedSec += delta;
        needsPausedRender = true;
      } else {
        if (!wasPaused || pausedSnap !== lastPausedSnap || camMoving) {
          needsPausedRender = true;
        }
        if (!wasPaused) {
          settleAllActiveMotionsForPause();
        }
      }
      wasPaused = paused;
      lastPausedSnap = pausedSnap;

      if (paused && !needsPausedRender) {
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 60);
        } else {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }

      const elapsedSec = animElapsedSec;

      // Sync personalized desk nameplate & framed wall certificates (cheap no-op unless changed)
      deskNameplate.update(curAdvisorName);
      officeCertificates.update(curAdvisorName, curAnsweredCount);

      // Apply live user-adjusted camera pitch angle smoothly around focal target
      if (camMoving) {
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamY, 12, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamZ, 12, delta);
        camera.lookAt(cameraTarget);
      }

      const dampAngle = (current: number, target: number, lambda: number, dt: number): number => {
        const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
        return THREE.MathUtils.damp(current, current + diff, lambda, dt);
      };

      // Snapshot real outside positions (including live mid-walk positions) only when office composition changes
      // so anyone moving into the office walks smoothly from where they actually are without per-frame Map churn
      _previousOutsidePos.clear();
      if (!paused && !spinning && (officeChanged || cursor !== lastHandledCursor)) {
        for (const [id, slotIdx] of outsideSlotById.entries()) {
          const inFlight = incomingCrowdVisitors.find((inc) => inc.crowdIndex === slotIdx);
          if (inFlight) {
            _previousOutsidePos.set(id, {
              x: inFlight.rig.root.position.x,
              z: inFlight.rig.root.position.z,
            });
            continue;
          }
          const slot = RIGHT_CROWD_SLOTS[slotIdx];
          if (slot) {
            _previousOutsidePos.set(id, {
              x: slot.x + crowdJostles[slotIdx].x,
              z: slot.z + crowdJostles[slotIdx].z,
            });
          }
        }
      }

      // Trigger crowd-to-desk walk when user clicks someone on the right (instant when paused)
      if (deliveryEv && deliveryEv.seq !== lastHandledDeliverySeq) {
        lastHandledDeliverySeq = deliveryEv.seq;
        if (!paused) {
          launchCrowdTraveler(deliveryEv.dilemmaId, deliveryEv.crowdIndex);
        }
      }

      const remapCrossCenterT = (rawT: number): number => {
        if (rawT <= 0.38) return (rawT / 0.38) * 0.28;
        if (rawT <= 0.62) return 0.28 + ((rawT - 0.38) / 0.24) * 0.44;
        return 0.72 + ((rawT - 0.62) / 0.38) * 0.28;
      };

      // 1. Advance incoming real outside visitors walking along curved doorway/gate path or right-edge arrival
      for (let i = incomingCrowdVisitors.length - 1; i >= 0; i--) {
        const inc = incomingCrowdVisitors[i];
        inc.elapsed += delta;
        const rawT = Math.min(1, inc.elapsed / inc.duration);

        if (inc.curve) {
          const u = remapCrossCenterT(rawT);
          inc.curve.getPoint(u, _curvePos);
          inc.curve.getPoint(Math.min(1, u + 0.035), _curveAhead);
          inc.rig.root.position.copy(_curvePos);
          const cdx = _curveAhead.x - _curvePos.x;
          const cdz = _curveAhead.z - _curvePos.z;
          if (Math.hypot(cdx, cdz) > 0.001) {
            inc.rig.root.rotation.y = dampAngle(
              inc.rig.root.rotation.y,
              Math.atan2(cdz, -cdx),
              7.5,
              delta
            );
          }
          // Scale gently from office scale (1.0) down to crowd slot scale as they walk outside
          inc.rig.root.scale.setScalar(THREE.MathUtils.lerp(1.0, inc.targetScale, rawT));
        } else {
          const easedT =
            rawT < 0.8
              ? (rawT / 0.8) * 0.88
              : 0.88 + 0.12 * Math.sin(((rawT - 0.8) / 0.2) * (Math.PI / 2));
          inc.rig.root.position.x = THREE.MathUtils.lerp(inc.startX, inc.targetX, easedT);
          inc.rig.root.position.z = THREE.MathUtils.lerp(inc.startZ, inc.targetZ, easedT);
          const sdx = inc.targetX - inc.rig.root.position.x;
          const sdz = inc.targetZ - inc.rig.root.position.z;
          if (Math.hypot(sdx, sdz) > 0.04) {
            inc.rig.root.rotation.y = dampAngle(
              inc.rig.root.rotation.y,
              Math.atan2(sdz, -sdx),
              6.5,
              delta
            );
          }
        }

        const walkCycle = elapsedSec * 7.2 + inc.crowdIndex * 0.7;
        inc.rig.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.42;
        inc.rig.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.42;
        inc.rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.28;
        inc.rig.rightArmPivot.rotation.z = Math.sin(walkCycle) * 0.28;
        inc.rig.bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.032;

        if (rawT >= 1) {
          const occupantId = outsideIdBySlot[inc.crowdIndex];
          if (!occupantId) {
            scene.remove(inc.rig.root);
            disposeVisitorRig(inc.rig);
          } else {
            const oldRig = crowdRigs[inc.crowdIndex];
            if (oldRig) {
              scene.remove(oldRig.root);
              disposeVisitorRig(oldRig);
            }
            inc.rig.root.position.set(inc.targetX, 0, inc.targetZ);
            inc.rig.root.scale.setScalar(inc.targetScale);
            inc.rig.root.rotation.y = inc.targetYaw;
            inc.rig.root.visible = RIGHT_CROWD_SLOTS[inc.crowdIndex].x <= currentMaxRightX;
            inc.rig.leftLegPivot.rotation.z = 0;
            inc.rig.rightLegPivot.rotation.z = 0;
            inc.rig.leftArmPivot.rotation.z = 0;
            inc.rig.rightArmPivot.rotation.z = 0;
            inc.rig.bodyGroup.position.y = 0;
            inc.rig.hitMesh.userData = {
              zone: 'crowd',
              crowdIndex: inc.crowdIndex,
              dilemmaId: occupantId,
            };
            crowdRigs[inc.crowdIndex] = inc.rig;
          }
          incomingCrowdVisitors.splice(i, 1);
          interactablesDirty = true;
        }
      }

      // 2. Advance active traveling crowd visitor along the calm left-around-the-queue path
      if (travelingVisitor) {
        travelingVisitor.elapsed += delta;
        const rawT = Math.min(1, travelingVisitor.elapsed / travelingVisitor.duration);
        const u = remapCrossCenterT(rawT);
        travelingVisitor.curve.getPoint(u, _curvePos);
        travelingVisitor.curve.getPoint(Math.min(1, u + 0.03), _curveAhead);

        travelingVisitor.rig.root.position.copy(_curvePos);
        travelingVisitor.rig.root.scale.setScalar(
          THREE.MathUtils.lerp(travelingVisitor.rig.root.scale.x, 1.0, Math.min(1, delta * 5))
        );
        const dx = _curveAhead.x - _curvePos.x;
        const dz = _curveAhead.z - _curvePos.z;
        if (Math.hypot(dx, dz) > 0.001) {
          travelingVisitor.rig.root.rotation.y = dampAngle(
            travelingVisitor.rig.root.rotation.y,
            Math.atan2(dz, -dx),
            7.2,
            delta
          );
        }

        const walkCycle = elapsedSec * 7.8;
        travelingVisitor.rig.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.44;
        travelingVisitor.rig.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.44;
        travelingVisitor.rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.30;
        travelingVisitor.rig.rightArmPivot.rotation.z = -0.35 + Math.sin(walkCycle) * 0.16;
        travelingVisitor.rig.bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.038;

        // Flip the active question card right as the clicked visitor steps clearly into the office
        if (!travelingVisitor.notifiedReady && rawT >= 0.72) {
          travelingVisitor.notifiedReady = true;
          stateRef.current.onCrowdTravelerReady?.(travelingVisitor.dilemmaId);
        }

        if (rawT >= 1) {
          const arrived = travelingVisitor;
          travelingVisitor = null;
          arrived.rig.root.scale.setScalar(1.0);
          queueVisitors.set(arrived.dilemmaId, arrived.rig);
          interactablesDirty = true;
        }
      }

      // 3. Left 4-person queue sync (calmed during rapid scrolling; instant snap when animations are paused)
      if (paused) {
        if (cursor !== lastHandledCursor) {
          lastHandledCursor = cursor;
        }
        if (voteEv && voteEv.seq !== lastHandledVoteSeq) {
          lastHandledVoteSeq = voteEv.seq;
        }
        _desiredIds.clear();
        if (officeChanged || listRefChanged) {
          queueSlotInfo.clear();
        }

        for (let slot = 0; slot < Math.min(LEFT_QUEUE_COUNT, targetOfficeQueue.length); slot++) {
          const item = targetOfficeQueue[slot];
          const idxInFull = list.findIndex((d) => d.id === item.id);
          _desiredIds.add(item.id);
          queueSlotInfo.set(item.id, {
            slotOffset: slot,
            dilemmaIndex: idxInFull >= 0 ? idxInFull : slot,
            question: item.question,
          });
          const target = LEFT_QUEUE_WAYPOINTS[slot];
          const rig = getOrCreateQueueVisitor(item.id, target.x, target.z);
          rig.root.position.set(target.x, 0, target.z);
          const lookTarget = slot === 0 ? DESK_POSITION : LEFT_QUEUE_WAYPOINTS[slot - 1];
          rig.root.rotation.y = Math.atan2(lookTarget.z - target.z, -(lookTarget.x - target.x));

          const isHovered =
            hoveredTarget?.zone === 'queue' && hoveredTarget.dilemmaId === item.id;
          rig.root.scale.setScalar(isHovered ? 1.07 : 1.0);
          (rig.focusRing.material as THREE.MeshBasicMaterial).opacity = isHovered
            ? 0.55
            : slot === 0
              ? 0.25
              : 0;
          if (rig.bubbleSprite) rig.bubbleSprite.visible = false;
          rig.leftLegPivot.rotation.z = 0;
          rig.rightLegPivot.rotation.z = 0;
          rig.leftArmPivot.rotation.z = 0;
          rig.rightArmPivot.rotation.z = 0;
          rig.bodyGroup.position.y = 0;
        }

        for (const [id, rig] of queueVisitors.entries()) {
          if (!_desiredIds.has(id)) {
            if (rig.bubbleSprite) rig.bubbleSprite.visible = false;
            queueWalkIns.delete(id);
            queueVisitors.delete(id);
            scene.remove(rig.root);
            disposeVisitorRig(rig);
            interactablesDirty = true;
          }
        }
        lastOfficeKey = officeKey;
      } else if (!spinning) {
        let isRapidScroll = false;
        if (cursor !== lastHandledCursor || officeChanged) {
          const stepMagnitude = Math.abs(cursor - lastHandledCursor);
          const msSincePrevStep = now - lastScrollStepMs;
          lastScrollStepMs = now;
          isRapidScroll =
            stepMagnitude > 1 || msSincePrevStep < 460 || queueWalkIns.size >= 1;
          guardOpenTimer = Math.max(guardOpenTimer, 1.85);
          if (cursor !== lastHandledCursor) {
            frontCelebrateTimer = 0;
            frontCelebrateChoice = null;
            lastHandledCursor = cursor;
          }
          lastOfficeKey = officeKey;
        }

        if (voteEv && voteEv.seq !== lastHandledVoteSeq) {
          lastHandledVoteSeq = voteEv.seq;
          frontCelebrateTimer = 1.5;
          frontCelebrateChoice = voteEv.choice;
        }

        if (frontCelebrateTimer > 0) {
          frontCelebrateTimer = Math.max(0, frontCelebrateTimer - delta);
        }

        _desiredIds.clear();
        if (officeChanged || listRefChanged) {
          queueSlotInfo.clear();
        }

        for (let slot = 0; slot < Math.min(LEFT_QUEUE_COUNT, targetOfficeQueue.length); slot++) {
          const item = targetOfficeQueue[slot];
          _desiredIds.add(item.id);
          if (officeChanged || listRefChanged) {
            const idxInFull = list.findIndex((d) => d.id === item.id);
            queueSlotInfo.set(item.id, {
              slotOffset: slot,
              dilemmaIndex: idxInFull >= 0 ? idxInFull : slot,
              question: item.question,
            });
          }

          if (travelingVisitor && travelingVisitor.dilemmaId === item.id) {
            continue;
          }

          const alreadyExists = queueVisitors.has(item.id);
          const originPos = _previousOutsidePos.get(item.id);
          const target = LEFT_QUEUE_WAYPOINTS[slot];
          const rig = getOrCreateQueueVisitor(
            item.id,
            originPos ? originPos.x : isRapidScroll ? target.x + 1.25 : 3.35,
            originPos ? originPos.z : isRapidScroll ? target.z - 0.15 : 0.04
          );
          const prevX = rig.root.position.x;
          const prevZ = rig.root.position.z;

          // ALWAYS walk the real visitor smoothly in from their actual outside spot (even during multi-step scrolling!)
          if (!alreadyExists && originPos) {
            const endPos = new THREE.Vector3(target.x, 0, target.z);
            const isAlreadyInsideOffice = originPos.x < 1.0;
            const entryPts = isAlreadyInsideOffice
              ? [
                  new THREE.Vector3(originPos.x, 0, originPos.z),
                  new THREE.Vector3(
                    (originPos.x + target.x) * 0.5,
                    0,
                    Math.min(originPos.z, target.z) - 0.15
                  ),
                  endPos.clone(),
                ]
              : [
                  ...buildCrowdWeavePoints(originPos.x, originPos.z),
                  new THREE.Vector3(0.25, 0, 0.45),
                  new THREE.Vector3(-2.45, 0, 0.85),
                  new THREE.Vector3(-3.05, 0, 1.12),
                  endPos.clone(),
                ];
            const entryCurve = new THREE.CatmullRomCurve3(
              entryPts,
              false,
              'centripetal',
              0.5
            );
            entryCurve.getPoint(0.04, _curveAhead);
            rig.root.rotation.y = Math.atan2(
              _curveAhead.z - originPos.z,
              -(_curveAhead.x - originPos.x)
            );
            const crowdDist = Math.hypot(
              originPos.x - SECURITY_GATE_POS.x,
              originPos.z - SECURITY_GATE_POS.z
            );
            const duration = isAlreadyInsideOffice
              ? 0.9
              : Math.min(2.1, (isRapidScroll ? 1.25 : 1.5) + crowdDist * 0.09);
            queueWalkIns.set(item.id, {
              curve: entryCurve,
              elapsed: 0,
              duration,
              endPos,
            });
          }

          const activeWalkIn = queueWalkIns.get(item.id);
          let isWalking = false;

          if (activeWalkIn) {
            activeWalkIn.elapsed += delta;
            if (
              Math.abs(activeWalkIn.endPos.x - target.x) > 0.05 ||
              Math.abs(activeWalkIn.endPos.z - target.z) > 0.05
            ) {
              activeWalkIn.endPos.set(target.x, 0, target.z);
              const pts = activeWalkIn.curve.points;
              pts[pts.length - 1].copy(activeWalkIn.endPos);
            }
            const t = Math.min(1, activeWalkIn.elapsed / activeWalkIn.duration);
            const u = activeWalkIn.curve.points.length >= 4 ? remapCrossCenterT(t) : t;
            activeWalkIn.curve.getPoint(u, _curvePos);
            activeWalkIn.curve.getPoint(Math.min(1, u + 0.04), _curveAhead);
            rig.root.position.copy(_curvePos);
            const wdx = _curveAhead.x - _curvePos.x;
            const wdz = _curveAhead.z - _curvePos.z;
            if (Math.hypot(wdx, wdz) > 0.001) {
              rig.root.rotation.y = dampAngle(
                rig.root.rotation.y,
                Math.atan2(wdz, -wdx),
                7.5,
                delta
              );
            }
            isWalking = t < 1;
            if (t >= 1) {
              queueWalkIns.delete(item.id);
            }
          } else {
            rig.root.position.x = THREE.MathUtils.damp(prevX, target.x, 3.8, delta);
            rig.root.position.z = THREE.MathUtils.damp(prevZ, target.z, 3.8, delta);

            const lookTarget = slot === 0 ? DESK_POSITION : LEFT_QUEUE_WAYPOINTS[slot - 1];
            const dx = lookTarget.x - rig.root.position.x;
            const dz = lookTarget.z - rig.root.position.z;
            rig.root.rotation.y = dampAngle(
              rig.root.rotation.y,
              Math.atan2(dz, -dx),
              5.2,
              delta
            );

            const moveDist = Math.hypot(target.x - prevX, target.z - prevZ);
            isWalking = moveDist > 0.04;
          }

          const isHovered =
            hoveredTarget?.zone === 'queue' && hoveredTarget.dilemmaId === item.id;

          const targetScale = isHovered ? 1.07 : 1.0;
          const nextScale = THREE.MathUtils.damp(rig.root.scale.x, targetScale, 8, delta);
          rig.root.scale.setScalar(nextScale);

          const ringMat = rig.focusRing.material as THREE.MeshBasicMaterial;
          ringMat.opacity = THREE.MathUtils.damp(
            ringMat.opacity,
            isHovered ? 0.55 : slot === 0 ? 0.25 : 0,
            8,
            delta
          );

          if (rig.bubbleSprite) rig.bubbleSprite.visible = false;

          if (isWalking) {
            const walkCycle = elapsedSec * 6.8;
            rig.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.42;
            rig.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.42;
            rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.3;
            rig.rightArmPivot.rotation.z = Math.sin(walkCycle) * 0.3;
            rig.bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.032;
          } else {
            rig.leftLegPivot.rotation.z = THREE.MathUtils.damp(rig.leftLegPivot.rotation.z, 0, 6, delta);
            rig.rightLegPivot.rotation.z = THREE.MathUtils.damp(rig.rightLegPivot.rotation.z, 0, 6, delta);
            rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(rig.leftArmPivot.rotation.z, 0, 6, delta);
            rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(rig.rightArmPivot.rotation.z, 0, 6, delta);

            if (slot === 0 && frontCelebrateTimer > 0) {
              const hop = Math.abs(Math.sin(elapsedSec * 5.8)) * 0.08;
              rig.bodyGroup.position.y = hop;
              rig.rightArmPivot.rotation.z = -0.65 + Math.sin(elapsedSec * 7.5) * 0.16;
              rig.leftArmPivot.rotation.z = 0.65 - Math.sin(elapsedSec * 7.5) * 0.16;
            } else {
              rig.bodyGroup.position.y = Math.sin(elapsedSec * 1.5 + slot * 0.9) * 0.012;
            }
          }
        }

        // Unified exit routing for anyone leaving officeQueue:
        // - Answered visitors celebrate walking LEFT off-screen (even when cursor stays 0 after archiving!)
        // - Unanswered visitors moved to outsideQueue walk visibly RIGHT along the rear lane through the gate
        for (const [id, rig] of queueVisitors.entries()) {
          if (!_desiredIds.has(id)) {
            if (rig.bubbleSprite) rig.bubbleSprite.visible = false;
            queueWalkIns.delete(id);
            queueVisitors.delete(id);
            interactablesDirty = true;

            if (cachedAnsweredIdSet.has(id)) {
              frontCelebrateTimer = 0;
              frontCelebrateChoice = null;
              const exitCurve = new THREE.CatmullRomCurve3(
                [
                  rig.root.position.clone(),
                  new THREE.Vector3(-5.35, 0, 0.92),
                  new THREE.Vector3(-6.85, 0, 1.08),
                  new THREE.Vector3(-8.65, 0, 1.18),
                ],
                false,
                'centripetal',
                0.5
              );
              departingVisitors.push({
                rig,
                elapsed: 0,
                duration: 2.15,
                celebrating: true,
                exitCurve,
              });
            } else if (cachedOutsideIdSet.has(id)) {
              pendingOutsideOrigins.set(id, {
                x: rig.root.position.x,
                z: rig.root.position.z,
              });
              scene.remove(rig.root);
              disposeVisitorRig(rig);
            } else if (isRapidScroll && departingVisitors.length >= 2) {
              scene.remove(rig.root);
              disposeVisitorRig(rig);
            } else {
              const pos0 = rig.root.position.clone();
              const turnOutCurve = new THREE.CatmullRomCurve3(
                [
                  pos0,
                  new THREE.Vector3(pos0.x + 0.65, 0, pos0.z - 0.14),
                  new THREE.Vector3(-2.35, 0, pos0.z * 0.55),
                  new THREE.Vector3(-0.75, 0, 0.35),
                ],
                false,
                'centripetal',
                0.5
              );
              departingVisitors.push({
                rig,
                elapsed: 0,
                duration: isRapidScroll ? 0.95 : 1.25,
                celebrating: false,
                exitCurve: turnOutCurve,
              });
            }
          }
        }
      } else if (travelingVisitor) {
        // While spinning + traveling, step remaining 3 queue people calmly 1 step backward (stop legs once settled)
        for (const [id, rig] of queueVisitors.entries()) {
          const info = queueSlotInfo.get(id);
          const nextSlot = Math.min(LEFT_QUEUE_COUNT - 1, (info?.slotOffset ?? 0) + 1);
          const target = LEFT_QUEUE_WAYPOINTS[nextSlot];
          const prevX = rig.root.position.x;
          const prevZ = rig.root.position.z;
          if (rig.bubbleSprite) rig.bubbleSprite.visible = false;
          rig.root.position.x = THREE.MathUtils.damp(prevX, target.x, 3.6, delta);
          rig.root.position.z = THREE.MathUtils.damp(prevZ, target.z, 3.6, delta);

          const lookTarget = nextSlot === 0 ? DESK_POSITION : LEFT_QUEUE_WAYPOINTS[nextSlot - 1];
          const dx = lookTarget.x - rig.root.position.x;
          const dz = lookTarget.z - rig.root.position.z;
          rig.root.rotation.y = THREE.MathUtils.damp(
            rig.root.rotation.y,
            Math.atan2(dz, -dx),
            5.0,
            delta
          );

          const remainingDist = Math.hypot(target.x - rig.root.position.x, target.z - rig.root.position.z);
          if (remainingDist > 0.035) {
            const walkCycle = elapsedSec * 6.5;
            rig.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.35;
            rig.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.35;
            rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.24;
            rig.rightArmPivot.rotation.z = Math.sin(walkCycle) * 0.24;
            rig.bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.028;
          } else {
            rig.leftLegPivot.rotation.z = THREE.MathUtils.damp(rig.leftLegPivot.rotation.z, 0, 7, delta);
            rig.rightLegPivot.rotation.z = THREE.MathUtils.damp(rig.rightLegPivot.rotation.z, 0, 7, delta);
            rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(rig.leftArmPivot.rotation.z, 0, 7, delta);
            rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(rig.rightArmPivot.rotation.z, 0, 7, delta);
            rig.bodyGroup.position.y = THREE.MathUtils.damp(rig.bodyGroup.position.y, 0, 7, delta);
          }
        }
      }

      // Sync outside plaza strictly to the exact real outsideQueue dilemmas AFTER office exits record pendingOutsideOrigins
      if (!spinning && outsideKey !== lastOutsideKey) {
        lastOutsideKey = outsideKey;
        syncOutsideCrowd(targetOutsideQueue, !paused);
      }

      // 4. Departing visitors: voted visitors walk around the desk and out off the left screen edge;
      // pushed-back tail visitors turn around immediately and walk calmly behind the center card column
      for (let i = departingVisitors.length - 1; i >= 0; i--) {
        const dep = departingVisitors[i];
        dep.elapsed += delta;
        const t = Math.min(1, dep.elapsed / dep.duration);
        const walkCycle = elapsedSec * 6.8;

        if (dep.exitCurve) {
          dep.exitCurve.getPoint(t, _curvePos);
          dep.exitCurve.getPoint(Math.min(1, t + 0.04), _curveAhead);
          dep.rig.root.position.copy(_curvePos);
          const dx = _curveAhead.x - _curvePos.x;
          const dz = _curveAhead.z - _curvePos.z;
          if (Math.hypot(dx, dz) > 0.001) {
            dep.rig.root.rotation.y = dampAngle(
              dep.rig.root.rotation.y,
              Math.atan2(dz, -dx),
              dep.celebrating ? 6.5 : 14.0,
              delta
            );
          }
          if (dep.celebrating) {
            dep.rig.rightArmPivot.rotation.z = -0.45 + Math.sin(elapsedSec * 6.5) * 0.12;
            dep.rig.leftArmPivot.rotation.z = 0.3 - Math.sin(elapsedSec * 6.5) * 0.12;
            dep.rig.root.scale.setScalar(1);
          } else {
            dep.rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.28;
            dep.rig.rightArmPivot.rotation.z = Math.sin(walkCycle) * 0.28;
            const scaleFade = Math.max(0.01, 1 - Math.max(0, (t - 0.78) / 0.22));
            dep.rig.root.scale.setScalar(scaleFade);
          }
        } else {
          dep.rig.root.rotation.y = THREE.MathUtils.damp(
            dep.rig.root.rotation.y,
            -Math.PI * 0.88,
            10,
            delta
          );
          dep.rig.root.position.x += delta * 1.15;
          dep.rig.root.position.z -= delta * 0.45;
          dep.rig.leftArmPivot.rotation.z = -Math.sin(walkCycle) * 0.28;
          dep.rig.rightArmPivot.rotation.z = Math.sin(walkCycle) * 0.28;
          const scaleFade = Math.max(0.01, 1 - Math.max(0, (t - 0.78) / 0.22));
          dep.rig.root.scale.setScalar(scaleFade);
        }
        dep.rig.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.42;
        dep.rig.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.42;
        dep.rig.bodyGroup.position.y =
          Math.abs(Math.sin(walkCycle)) * (dep.celebrating ? 0.045 : 0.032);

        if (dep.elapsed >= dep.duration) {
          scene.remove(dep.rig.root);
          disposeVisitorRig(dep.rig);
          departingVisitors.splice(i, 1);
        }
      }

      // 5. Right-Side Security Guard lifting the crimson velvet rope when any walker approaches/crosses the gate
      if (guardOpenTimer > 0) {
        guardOpenTimer = Math.max(0, guardOpenTimer - delta);
      }
      const travelerAtGate =
        travelingVisitor !== null &&
        travelingVisitor.rig.root.position.x >= 2.0 &&
        travelingVisitor.rig.root.position.x <= 4.15;
      let walkInAtGate = false;
      for (const [wId] of queueWalkIns.entries()) {
        const wRig = queueVisitors.get(wId);
        if (wRig && wRig.root.position.x >= 2.0 && wRig.root.position.x <= 4.15) {
          walkInAtGate = true;
          break;
        }
      }
      if (!walkInAtGate) {
        for (let i = 0; i < incomingCrowdVisitors.length; i++) {
          const inc = incomingCrowdVisitors[i];
          if (
            inc.curve &&
            inc.rig.root.position.x >= 2.0 &&
            inc.rig.root.position.x <= 4.15
          ) {
            walkInAtGate = true;
            break;
          }
        }
      }
      const wantsRopeOpen = guardOpenTimer > 0 || travelerAtGate || walkInAtGate;

      ropeLiftAmount = THREE.MathUtils.damp(ropeLiftAmount, wantsRopeOpen ? 1 : 0, 8.0, delta);
      securityBarrier.ropePivot.rotation.x = -0.98 * ropeLiftAmount;
      securityBarrier.leftArmPivot.rotation.z = -0.15 - 1.38 * ropeLiftAmount;
      securityBarrier.rightArmPivot.rotation.z = 0.08 + 0.14 * ropeLiftAmount;
      securityBarrier.guardHeadGroup.rotation.y =
        Math.sin(elapsedSec * 0.9) * 0.06 + 0.16 * ropeLiftAmount;

      // Collect any active walkers threading through the right-side crowd (reused array to avoid GC churn)
      _activeCrowdWalkers.length = 0;
      if (travelingVisitor && travelingVisitor.rig.root.position.x > 2.85) {
        _activeCrowdWalkers.push({
          x: travelingVisitor.rig.root.position.x,
          z: travelingVisitor.rig.root.position.z,
        });
      }
      for (const wId of queueWalkIns.keys()) {
        const wRig = queueVisitors.get(wId);
        if (wRig && wRig.root.position.x > 2.85) {
          _activeCrowdWalkers.push({
            x: wRig.root.position.x,
            z: wRig.root.position.z,
          });
        }
      }
      for (let i = 0; i < incomingCrowdVisitors.length; i++) {
        const inc = incomingCrowdVisitors[i];
        if (inc.curve && inc.rig.root.position.x > 2.85) {
          _activeCrowdWalkers.push({
            x: inc.rig.root.position.x,
            z: inc.rig.root.position.z,
          });
        }
      }
      const activeCrowdWalkers = _activeCrowdWalkers;

      // 6. Update Right Outside Crowd (paused cleanly when animationsPaused; calmer sway & gentler parting otherwise)
      for (let c = 0; c < crowdRigs.length; c++) {
        const rig = crowdRigs[c];
        if (!rig || !rig.root.visible) continue;
        const slot = RIGHT_CROWD_SLOTS[c];
        const isHovered =
          hoveredTarget?.zone === 'crowd' && hoveredTarget.crowdIndex === c;

        if (paused) {
          rig.root.position.set(slot.x, 0, slot.z);
          rig.bodyGroup.rotation.z = 0;
          rig.bodyGroup.position.y = 0;
          rig.headGroup.rotation.y = 0;
          rig.leftLegPivot.rotation.z = 0;
          rig.rightLegPivot.rotation.z = 0;
          rig.leftArmPivot.rotation.z = 0;
          rig.rightArmPivot.rotation.z = -0.14;
          rig.root.scale.setScalar(isHovered ? slot.scale * 1.1 : slot.scale);
          (rig.focusRing.material as THREE.MeshBasicMaterial).opacity = isHovered ? 0.65 : 0.0;
          continue;
        }

        const jostle = crowdJostles[c];
        const hasJostleActivity =
          activeCrowdWalkers.length > 0 ||
          Math.abs(jostle.x) > 0.0005 ||
          Math.abs(jostle.z) > 0.0005 ||
          Math.abs(jostle.vx) > 0.0005 ||
          Math.abs(jostle.vz) > 0.0005 ||
          jostle.bumpTimer > 0;

        if (hasJostleActivity) {
          for (let w = 0; w < activeCrowdWalkers.length; w++) {
            const walker = activeCrowdWalkers[w];
            const curX = slot.x + jostle.x;
            const curZ = slot.z + jostle.z;
            const dx = curX - walker.x;
            const dz = curZ - walker.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 0.78) {
              const safeDist = Math.max(0.08, dist);
              const nx = dx / safeDist;
              const nz = dz / safeDist;
              const push = ((0.78 - dist) / 0.78) * 3.1;
              jostle.vx += (nx * 0.65 + (c % 2 === 0 ? 0.35 : -0.35)) * push * delta;
              jostle.vz += (nz * 1.05 + (nz >= 0 ? 0.2 : -0.2)) * push * delta;
              jostle.bumpTimer = 0.38;
              jostle.bumpYaw = THREE.MathUtils.clamp(
                Math.atan2(walker.z - curZ, -(walker.x - curX)) * 0.35,
                -0.42,
                0.42
              );
            }
          }

          // Spring bystanders smoothly back to their standing slot once the walker passes
          const fx = -jostle.x * 14 - jostle.vx * 6.8;
          const fz = -jostle.z * 14 - jostle.vz * 6.8;
          jostle.vx += fx * delta;
          jostle.vz += fz * delta;
          jostle.x = THREE.MathUtils.clamp(jostle.x + jostle.vx * delta, -0.30, 0.30);
          jostle.z = THREE.MathUtils.clamp(jostle.z + jostle.vz * delta, -0.30, 0.30);
          if (jostle.bumpTimer > 0) {
            jostle.bumpTimer = Math.max(0, jostle.bumpTimer - delta);
          }

          rig.root.position.set(slot.x + jostle.x, 0, slot.z + jostle.z);
          rig.bodyGroup.rotation.z = THREE.MathUtils.damp(
            rig.bodyGroup.rotation.z,
            THREE.MathUtils.clamp(-jostle.vx * 0.06, -0.14, 0.14),
            10,
            delta
          );

          const moveSpeed = Math.hypot(jostle.vx, jostle.vz);
          if (moveSpeed > 0.16) {
            const stepPhase = elapsedSec * 10 + c;
            rig.leftLegPivot.rotation.z = Math.sin(stepPhase) * 0.18;
            rig.rightLegPivot.rotation.z = -Math.sin(stepPhase) * 0.18;
          } else {
            rig.leftLegPivot.rotation.z = THREE.MathUtils.damp(rig.leftLegPivot.rotation.z, 0, 8, delta);
            rig.rightLegPivot.rotation.z = THREE.MathUtils.damp(rig.rightLegPivot.rotation.z, 0, 8, delta);
          }
        } else {
          if (jostle.x !== 0 || jostle.z !== 0) {
            jostle.x = 0;
            jostle.z = 0;
            jostle.vx = 0;
            jostle.vz = 0;
            rig.root.position.set(slot.x, 0, slot.z);
          }
          if (rig.bodyGroup.rotation.z !== 0) rig.bodyGroup.rotation.z = 0;
          if (rig.leftLegPivot.rotation.z !== 0) rig.leftLegPivot.rotation.z = 0;
          if (rig.rightLegPivot.rotation.z !== 0) rig.rightLegPivot.rotation.z = 0;
        }

        const targetScale = isHovered ? slot.scale * 1.11 : slot.scale;
        if (Math.abs(rig.root.scale.x - targetScale) > 0.001) {
          rig.root.scale.setScalar(THREE.MathUtils.damp(rig.root.scale.x, targetScale, 9, delta));
        }

        const swayY = Math.sin(elapsedSec * 1.15 + slot.phase) * 0.013;
        rig.bodyGroup.position.y = swayY;
        const baseHeadYaw = Math.sin(elapsedSec * 0.72 + slot.phase * 1.7) * 0.045;
        rig.headGroup.rotation.y =
          jostle.bumpTimer > 0 ? jostle.bumpYaw : baseHeadYaw;

        if (isHovered) {
          rig.leftArmPivot.rotation.z = 0.45 + Math.sin(elapsedSec * 4.5) * 0.1;
          rig.rightArmPivot.rotation.z = -0.55 - Math.sin(elapsedSec * 4.5) * 0.1;
        } else {
          if (Math.abs(rig.leftArmPivot.rotation.z) > 0.002) {
            rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(rig.leftArmPivot.rotation.z, 0, 6, delta);
          }
          if (Math.abs(rig.rightArmPivot.rotation.z + 0.14) > 0.002) {
            rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(rig.rightArmPivot.rotation.z, -0.14, 6, delta);
          }
        }

        const ringMat = rig.focusRing.material as THREE.MeshBasicMaterial;
        const targetRingOpacity = isHovered ? 0.65 : 0.0;
        if (Math.abs(ringMat.opacity - targetRingOpacity) > 0.002) {
          ringMat.opacity = THREE.MathUtils.damp(
            ringMat.opacity,
            targetRingOpacity,
            8,
            delta
          );
        }
      }

      // Subtle hover zoom pop on the 3 framed wall certificates
      for (let t = 0; t < officeCertificates.hitTargets.length; t++) {
        const target = officeCertificates.hitTargets[t];
        const isCertHovered = hoveredCertificate === target.variant;
        const desiredScale = isCertHovered ? 1.08 : 1.0;
        const desiredZ = isCertHovered ? 0.095 : 0.032;
        if (paused) {
          target.frameGroup.scale.setScalar(desiredScale);
          target.frameGroup.position.z = desiredZ;
        } else {
          const nextScale = THREE.MathUtils.damp(target.frameGroup.scale.x, desiredScale, 12, delta);
          target.frameGroup.scale.setScalar(nextScale);
          target.frameGroup.position.z = THREE.MathUtils.damp(target.frameGroup.position.z, desiredZ, 12, delta);
        }
      }

      // Consultant entrance choreography triggered right after submitting advisor name
      const requestedMode = stateRef.current.consultantEntranceMode;
      if (requestedMode !== lastRequestedEntranceMode) {
        lastRequestedEntranceMode = requestedMode;
        if (requestedMode === 'waiting') {
          entrancePhase = 'waiting';
          entranceElapsed = 0;
          applyConsultantWaitingState();
        } else if (requestedMode === 'entering') {
          if (paused) {
            entrancePhase = 'seated';
            applyConsultantSeatedState();
          } else {
            entrancePhase = 'walk';
            entranceElapsed = 0;
            consultant.root.visible = true;
            consultant.root.position.set(-4.35, 0, 4.95);
            deskRig.laptopLidPivot.rotation.z = LAPTOP_CLOSED_ROT_Z;
            deskRig.screenMat.emissiveIntensity = 0.0;
          }
        } else if (requestedMode === 'seated') {
          entrancePhase = 'seated';
          applyConsultantSeatedState();
        }
      }

      if (paused) {
        if (entrancePhase === 'waiting') {
          applyConsultantWaitingState();
        } else {
          entrancePhase = 'seated';
          applyConsultantSeatedState();
        }
        consultant.headGroup.rotation.z = 0;
        consultant.leftArmPivot.rotation.z = 0;
        consultant.rightArmPivot.rotation.z = 0;
        securityBarrier.ropePivot.rotation.x = 0;
        securityBarrier.leftArmPivot.rotation.z = -0.15;
        securityBarrier.rightArmPivot.rotation.z = 0.08;
        securityBarrier.guardHeadGroup.rotation.y = 0;
      } else {
        if (entrancePhase === 'walk') {
          entranceElapsed += delta;
          const walkDuration = 2.4;
          const t = Math.min(1, entranceElapsed / walkDuration);
          consultantWalkCurve.getPoint(t, _curvePos);
          consultantWalkCurve.getPoint(Math.min(1, t + 0.04), _curveAhead);
          consultant.root.position.copy(_curvePos);
          const wdx = _curveAhead.x - _curvePos.x;
          const wdz = _curveAhead.z - _curvePos.z;
          if (Math.hypot(wdx, wdz) > 0.001) {
            const targetYaw = Math.atan2(-wdz, wdx);
            const yawDiff = Math.atan2(
              Math.sin(targetYaw - consultant.root.rotation.y),
              Math.cos(targetYaw - consultant.root.rotation.y)
            );
            consultant.root.rotation.y = THREE.MathUtils.damp(
              consultant.root.rotation.y,
              consultant.root.rotation.y + yawDiff,
              10,
              delta
            );
          }
          const walkCycle = entranceElapsed * 8.4;
          consultant.leftLegPivot.rotation.z = Math.sin(walkCycle) * 0.44;
          consultant.rightLegPivot.rotation.z = -Math.sin(walkCycle) * 0.44;
          consultant.leftArmPivot.rotation.z = -Math.PI * 0.44 + Math.sin(walkCycle) * 0.25;
          consultant.rightArmPivot.rotation.z = -Math.PI * 0.44 - Math.sin(walkCycle) * 0.25;
          consultant.bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.036;
          consultant.headGroup.rotation.z = 0;
          if (t >= 1) {
            entrancePhase = 'sit';
            entranceElapsed = 0;
          }
        } else if (entrancePhase === 'sit') {
          entranceElapsed += delta;
          const sitDuration = 0.65;
          const t = Math.min(1, entranceElapsed / sitDuration);
          const eased = 1 - Math.pow(1 - t, 3);
          consultant.root.position.set(CONSULTANT_POSITION.x, 0, CONSULTANT_POSITION.z);
          const sitYawDiff = Math.atan2(
            Math.sin(-0.22 - consultant.root.rotation.y),
            Math.cos(-0.22 - consultant.root.rotation.y)
          );
          consultant.root.rotation.y = THREE.MathUtils.damp(
            consultant.root.rotation.y,
            consultant.root.rotation.y + sitYawDiff,
            11,
            delta
          );
          consultant.leftLegPivot.rotation.z = THREE.MathUtils.lerp(0, SEATED_LEG_ROT_Z, eased);
          consultant.rightLegPivot.rotation.z = THREE.MathUtils.lerp(0, SEATED_LEG_ROT_Z, eased);
          consultant.leftArmPivot.rotation.z = THREE.MathUtils.lerp(-Math.PI * 0.4, 0, eased);
          consultant.rightArmPivot.rotation.z = THREE.MathUtils.lerp(-Math.PI * 0.4, 0, eased);
          consultant.bodyGroup.position.y = -0.05 * Math.sin(eased * Math.PI);
          if (t >= 1) {
            entrancePhase = 'open_laptop';
            entranceElapsed = 0;
          }
        } else if (entrancePhase === 'open_laptop') {
          entranceElapsed += delta;
          const openDuration = 0.95;
          const t = Math.min(1, entranceElapsed / openDuration);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          consultant.bodyGroup.position.y = 0;
          consultant.leftLegPivot.rotation.z = SEATED_LEG_ROT_Z;
          consultant.rightLegPivot.rotation.z = SEATED_LEG_ROT_Z;
          // Reach gently upward toward laptop edge as lid swings up & screen lights up
          const reach = Math.sin(t * Math.PI) * 0.42;
          consultant.leftArmPivot.rotation.z = 0.08 + reach * 0.65;
          consultant.rightArmPivot.rotation.z = 0.08 + reach * 0.9;
          deskRig.laptopLidPivot.rotation.z = THREE.MathUtils.lerp(
            LAPTOP_CLOSED_ROT_Z,
            LAPTOP_OPEN_ROT_Z,
            eased
          );
          deskRig.screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.0, 0.52, eased);
          if (t >= 1) {
            entrancePhase = 'seated';
            entranceElapsed = 0;
          }
        } else if (entrancePhase === 'seated') {
          consultant.headGroup.rotation.z = Math.sin(elapsedSec * 1.4) * 0.035;
          consultant.leftArmPivot.rotation.z = Math.sin(elapsedSec * 5.2) * 0.04;
          consultant.rightArmPivot.rotation.z = -Math.sin(elapsedSec * 5.2) * 0.04;
          deskRig.laptopLidPivot.rotation.z = LAPTOP_OPEN_ROT_Z;
          deskRig.screenMat.emissiveIntensity = 0.44;
        }

        // 7. Advance graceful cross-sky birds along randomized spline routes (paused cleanly when animationsPaused)
        for (let b = 0; b < birdActors.length; b++) {
          const bird = birdActors[b];
          bird.elapsed += delta;
          let t = bird.elapsed / bird.duration;
          if (t >= 1) {
            bird.curve = pickRandomBirdRoute();
            bird.elapsed = 0;
            bird.duration = 12 + Math.random() * 8;
            t = 0;
          }
          bird.curve.getPoint(t, _birdPos);
          bird.curve.getPoint(Math.min(1, t + 0.025), _birdAhead);
          bird.rig.root.position.copy(_birdPos);

          const bdx = _birdAhead.x - _birdPos.x;
          const bdz = _birdAhead.z - _birdPos.z;
          const bdy = _birdAhead.y - _birdPos.y;
          const targetYaw = Math.atan2(-bdz, bdx);
          bird.rig.root.rotation.y = THREE.MathUtils.damp(
            bird.rig.root.rotation.y,
            targetYaw,
            6,
            delta
          );
          bird.rig.root.rotation.z = THREE.MathUtils.clamp(bdy * 1.4, -0.22, 0.22);

          // Alternate rhythmic wingbeats with calm glides
          const glideCycle = Math.sin(elapsedSec * 0.75 + bird.flapOffset);
          const flapAmp = glideCycle > -0.35 ? 0.58 : 0.08;
          const flap = Math.sin(elapsedSec * 9.5 + bird.flapOffset * 2.0) * flapAmp;
          bird.rig.leftWingPivot.rotation.x = flap;
          bird.rig.rightWingPivot.rotation.x = -flap;
        }
      }

      // Keep crisp vector DOM speech bubble pinned above the front visitor (slot 0)
      // using damped GPU subpixel translate3d so bobbing & queue transitions are silky-smooth
      const frontItem = !spinning ? (targetOfficeQueue[0] ?? null) : null;
      const frontRig = frontItem ? queueVisitors.get(frontItem.id) : undefined;
      const isHoveringFront =
        frontItem !== null &&
        hoveredTarget?.zone === 'queue' &&
        hoveredTarget.dilemmaId === frontItem.id;

      if (frontItem && frontRig && frontRig.root.visible) {
        const bubbleMode: 'front' | 'voted_a' | 'voted_b' =
          frontCelebrateTimer > 0 && frontCelebrateChoice
            ? frontCelebrateChoice === 'A'
              ? 'voted_a'
              : 'voted_b'
            : 'front';
        const bubbleText = bubbleMode === 'front' ? frontItem.question : '✓';
        const nextKey = `${bubbleMode}:${bubbleText}`;
        if (nextKey !== lastFrontBubbleKey) {
          lastFrontBubbleKey = nextKey;
          setFrontBubble({ text: bubbleText, mode: bubbleMode });
        }

        if (frontBubbleRef.current) {
          if (isHoveringFront) {
            frontBubbleRef.current.style.opacity = '0';
          } else {
            const w = cachedViewportW;
            const h = cachedViewportH;
            headProjPos.set(
              frontRig.root.position.x,
              frontRig.root.position.y + 1.56 * frontRig.root.scale.y,
              frontRig.root.position.z
            );
            const screen = worldToScreen(headProjPos, camera, w, h);
            const smoothFloatPx = paused ? 0 : Math.sin(elapsedSec * 1.9) * 3.4;
            const targetX = screen.x;
            const targetY = screen.y + smoothFloatPx;
            if (!hasSmoothBubblePos || paused) {
              smoothBubbleX = targetX;
              smoothBubbleY = targetY;
              hasSmoothBubblePos = true;
            } else {
              smoothBubbleX = THREE.MathUtils.damp(smoothBubbleX, targetX, 14, delta);
              smoothBubbleY = THREE.MathUtils.damp(smoothBubbleY, targetY, 14, delta);
            }
            frontBubbleRef.current.style.transform = `translate3d(${smoothBubbleX.toFixed(2)}px, ${smoothBubbleY.toFixed(2)}px, 0) translate(-50%, -100%)`;
            frontBubbleRef.current.style.opacity = '1';
          }
        }
      } else {
        if (lastFrontBubbleKey !== '') {
          lastFrontBubbleKey = '';
          setFrontBubble(null);
        }
        hasSmoothBubblePos = false;
        if (frontBubbleRef.current) {
          frontBubbleRef.current.style.opacity = '0';
        }
      }

      // Keep floating DOM speech bubble pinned above hovered character
      if (hoveredTarget && bubbleRef.current) {
        let activeRig: VisitorRig | undefined;
        if (hoveredTarget.zone === 'crowd') {
          activeRig = crowdRigs[hoveredTarget.crowdIndex] ?? undefined;
        } else {
          activeRig = queueVisitors.get(hoveredTarget.dilemmaId);
        }
        if (activeRig && activeRig.root.visible) {
          const pos = getHoveredHeadProjection(activeRig, hoveredTarget.zone);
          bubbleRef.current.style.transform = `translate3d(${pos.screenX.toFixed(2)}px, ${pos.screenY.toFixed(2)}px, 0) translate(-50%, -100%)`;
        }
      }

      // Pin crisp advisor name tag directly above the live consultant's head (follows walk-in & sit!)
      if (consultantTagRef.current) {
        if (!consultant.root.visible) {
          consultantTagRef.current.style.opacity = '0';
        } else {
          const w = cachedViewportW;
          const h = cachedViewportH;
          headProjPos.set(
            consultant.root.position.x - 0.04,
            1.50 + consultant.bodyGroup.position.y,
            consultant.root.position.z
          );
          const tagScreen = worldToScreen(headProjPos, camera, w, h);
          if (tagScreen.visible && tagScreen.x > 24 && tagScreen.x < w / 2 - 220) {
            consultantTagRef.current.style.transform = `translate3d(${tagScreen.x.toFixed(2)}px, ${tagScreen.y.toFixed(2)}px, 0) translate(-50%, -100%)`;
            consultantTagRef.current.style.opacity = '1';
          } else {
            consultantTagRef.current.style.opacity = '0';
          }
        }
      }

      if (interactablesDirty) {
        interactablesDirty = false;
        rebuildInteractables();
      }

      renderer.render(scene, camera);
      if (paused) {
        needsPausedRender = false;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.InstancedMesh).isInstancedMesh) {
          (obj as THREE.InstancedMesh).dispose();
        }
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
        if ((obj as THREE.Sprite).isSprite) {
          const sprite = obj as THREE.Sprite;
          sprite.material.map?.dispose();
          sprite.material.dispose();
        }
      });

      deskNameplate.dispose();
      officeCertificates.dispose();
      clearVisitorSharedResources();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      {/* Full-Viewport Flanking 3D Stage on Desktop (>=1024px) */}
      <div
        className="fixed inset-0 z-0 hidden lg:block"
        aria-label="Sol danışma masası, güvenlik noktası ve sağ bekleyen kalabalık 3D sahnesi"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#C7E0F6] via-[#E2EFFB] to-[#F2F7FC]"
        />
        <div
          ref={mountRef}
          data-testid="desk-queue-canvas"
          className="relative z-10 h-full w-full"
        />

        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute top-4 left-6 z-20 flex max-w-[calc(50vw-295px)] items-center gap-2 text-xs text-[#5C5850]"
        >
          {isEditingTitle ? (
            <input
              type="text"
              autoFocus
              maxLength={ADVISOR_NAME_MAX_LENGTH}
              value={titleDraft}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitAdvisorName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitAdvisorName();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setTitleDraft(advisorName);
                  setIsEditingTitle(false);
                }
              }}
              aria-label="Danışman adını düzenle"
              data-testid="office-title-input"
              className="w-36 rounded border border-[#191919] bg-white px-2 py-0.5 text-xs font-medium text-[#191919] focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setTitleDraft(advisorName);
                setIsEditingTitle(true);
              }}
              data-testid="office-title-button"
              title="Adını düzenlemek için tıkla"
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 font-medium text-[#191919] transition-colors hover:bg-[#EAE5D9]/80 focus-visible:outline-2 focus-visible:outline-[#191919]"
            >
              <span className="truncate">{advisorName}</span>
              <Pencil
                className="h-3 w-3 shrink-0 text-[#5C5850] opacity-85 transition-opacity group-hover:text-[#191919] group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          )}
          <span aria-hidden="true">·</span>
          <span className="shrink-0">Danışma Ofisi</span>
          <span className="hidden xl:inline" aria-hidden="true">·</span>
          <span
            data-testid="office-queue-count"
            className="hidden shrink-0 tabular-nums xl:inline"
          >
            {officeQueue.length} içeride
          </span>
          <span className="hidden 2xl:inline" aria-hidden="true">·</span>
          <span className="hidden shrink-0 tabular-nums 2xl:inline">
            {answeredCount} karar
          </span>
        </div>

        <div className="pointer-events-none absolute top-4 right-6 z-20 flex max-w-[calc(50vw-295px)] flex-col items-end gap-1.5 text-right text-xs text-[#5C5850]">
          <div className="flex items-center justify-end gap-2">
            <span className="truncate font-medium text-[#191919]">Dışarıda Bekleyenler</span>
            <span aria-hidden="true">·</span>
            <span
              data-testid="outside-crowd-count"
              className="shrink-0 font-semibold tabular-nums text-[#191919]"
            >
              {outsideQueue.length} kişi
            </span>
          </div>
          {crowdToast && (
            <p
              key={crowdToast.id}
              data-testid="crowd-growth-toast"
              className={`max-w-[280px] rounded-md border bg-[#FBF9F5]/95 px-2.5 py-1 text-[11.5px] font-medium leading-snug shadow-xs ${
                crowdToast.tone === 'majority'
                  ? 'border-[#C2D8CC] text-[#2F5B46]'
                  : crowdToast.tone === 'minority'
                    ? 'border-[#CFC5DE] text-[#513E73]'
                    : 'border-[#DED9CF] text-[#4B4740]'
              }`}
            >
              {crowdToast.headline}
            </p>
          )}
        </div>

        {/* Live Camera Angle Picker + Animation Pause Toggle */}
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute bottom-4 left-6 z-20 flex w-[238px] flex-col gap-1.5 rounded-lg border border-[#D8D4CB] bg-[#FDFBF7]/95 px-3 py-2 text-xs shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="camera-pitch-slider" className="font-medium text-[#191919]">
              Bakış Açısı
            </label>
            <span
              data-testid="camera-angle-readout"
              className="font-semibold tabular-nums text-[#191919]"
            >
              {cameraPitchDeg}°
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Açıyı düşür"
              onClick={() => setCameraPitchDeg((v) => Math.max(10, v - 1))}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#D8D4CB] bg-white text-xs font-semibold text-[#191919] hover:border-[#191919]"
            >
              −
            </button>
            <input
              id="camera-pitch-slider"
              type="range"
              min={10}
              max={60}
              step={1}
              value={cameraPitchDeg}
              onChange={(e) => setCameraPitchDeg(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[#191919]"
            />
            <button
              type="button"
              aria-label="Açıyı yükselt"
              onClick={() => setCameraPitchDeg((v) => Math.min(60, v + 1))}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#D8D4CB] bg-white text-xs font-semibold text-[#191919] hover:border-[#191919]"
            >
              +
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] tabular-nums text-[#6B6B6B]">
            <span>
              Y: {(0.35 + 13.8 * Math.sin((cameraPitchDeg * Math.PI) / 180)).toFixed(1)} · Z:{' '}
              {(13.8 * Math.cos((cameraPitchDeg * Math.PI) / 180)).toFixed(1)}
            </span>
            {cameraPitchDeg !== 28 && (
              <button
                type="button"
                onClick={() => setCameraPitchDeg(28)}
                className="font-medium text-[#191919] underline underline-offset-2"
              >
                Sıfırla
              </button>
            )}
          </div>
          <div className="mt-0.5 border-t border-[#E6E2D8] pt-1.5">
            <button
              type="button"
              onClick={onToggleAnimations}
              aria-pressed={animationsPaused}
              data-testid="toggle-animations-button"
              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#191919] ${
                animationsPaused
                  ? 'border-[#191919] bg-[#191919] text-white'
                  : 'border-[#D8D4CB] bg-white text-[#191919] hover:border-[#191919]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {animationsPaused ? (
                  <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{animationsPaused ? 'Animasyonları başlat' : 'Animasyonları durdur'}</span>
              </span>
            </button>
          </div>
        </div>

        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#F7F4EE] text-xs text-[#6B6B6B]">
            3D sahne yeniden yükleniyor...
          </div>
        )}
      </div>

      {/* Crisp floating name tag pinned above the seated consultant */}
      <div
        ref={consultantTagRef}
        data-testid="consultant-name-tag"
        className="pointer-events-none fixed top-0 left-0 z-10 hidden will-change-transform lg:block"
        style={{ opacity: 0 }}
      >
        <div className="rounded-md border border-[#CFC7B7] bg-[#FBF9F5]/95 px-2 py-0.5 text-[10.5px] font-semibold tracking-[-0.01em] text-[#191919] shadow-xs">
          {advisorName}
        </div>
      </div>

      {/* Crisp Vector DOM Speech Bubble above the front visitor at the desk */}
      {frontBubble && (
        <div
          ref={frontBubbleRef}
          data-testid="front-visitor-bubble"
          className="pointer-events-none fixed top-0 left-0 z-10 hidden pb-2 transition-opacity duration-200 ease-out will-change-transform lg:block"
          style={{ opacity: 0 }}
        >
          <div
            className={`relative rounded-lg border-[1.5px] px-2.5 py-1 shadow-xs ${
              frontBubble.mode === 'voted_a'
                ? 'border-[#3E745B] bg-[#EDF5F0] text-[#2F5B46]'
                : frontBubble.mode === 'voted_b'
                  ? 'border-[#65508A] bg-[#F2EEF8] text-[#513E73]'
                  : 'max-w-[114px] border-[#191919] bg-white text-[#0A0A0A]'
            }`}
          >
            <p className="truncate text-center text-[11.5px] font-bold leading-tight tracking-[-0.01em] antialiased">
              {frontBubble.text}
            </p>
            <div
              aria-hidden="true"
              className={`absolute -bottom-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r-[1.5px] border-b-[1.5px] ${
                frontBubble.mode === 'voted_a'
                  ? 'border-[#3E745B] bg-[#EDF5F0]'
                  : frontBubble.mode === 'voted_b'
                    ? 'border-[#65508A] bg-[#F2EEF8]'
                    : 'border-[#191919] bg-white'
              }`}
            />
          </div>
        </div>
      )}

      {/* Projected Floating Speech Bubble Overlay above hovered character */}
      {hoveredPerson && (
        <div
          ref={bubbleRef}
          data-testid="crowd-hover-bubble"
          className="pointer-events-none fixed top-0 left-0 z-20 hidden w-[236px] pb-2.5 will-change-transform lg:block"
          style={{
            transform: `translate3d(${hoveredPerson.screenX.toFixed(2)}px, ${hoveredPerson.screenY.toFixed(2)}px, 0) translate(-50%, -100%)`,
          }}
        >
          <div className="relative rounded-lg border border-[#191919] bg-white px-3 py-2 text-left shadow-sm">
            <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-medium text-[#6B6B6B]">
              <span>
                {hoveredPerson.zone === 'queue'
                  ? hoveredPerson.isFront
                    ? 'Masadaki Kişi'
                    : 'Sırada Bekleyen'
                  : 'Dışarıda Bekleyen'}
              </span>
              <span className="text-[#191919]">
                {hoveredPerson.zone === 'queue'
                  ? hoveredPerson.isFront
                    ? 'Odak Soru'
                    : 'Tıkla · Masaya al'
                  : 'Tıkla · İçeri al'}
              </span>
            </div>
            <p className="line-clamp-3 font-serif text-[12.5px] leading-[1.35] text-[#191919]">
              {hoveredPerson.question}
            </p>
            <div
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b border-[#191919] bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
}

interface MobileQueueStripProps {
  dilemmasCount: number;
  scrollCursor: number;
  activeIndex: number;
  onJumpSteps: (delta: number) => void;
}

export function MobileQueueStrip({
  dilemmasCount,
  scrollCursor,
  onJumpSteps,
}: MobileQueueStripProps) {
  const visibleQueueCount = Math.min(4, dilemmasCount);

  return (
    <section
      aria-label="Danışma sırası"
      className="w-full shrink-0 border-t border-[#E5E3DD] bg-[#F7F4EE] lg:hidden"
      data-testid="desk-queue-mobile"
    >
      <div className="flex h-[64px] items-center justify-between gap-3 px-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#191919]">Masa Önü Sırası</p>
          <p className="truncate text-[11px] text-[#6B6B6B]">
            Sıradakine dokun ve masaya al
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="Danışma sırası">
          <span
            aria-hidden="true"
            className="mr-1 inline-flex h-7 w-6 items-center justify-center rounded bg-[#B98D61] text-[10px] font-medium text-white"
          >
            M
          </span>
          {Array.from({ length: visibleQueueCount }).map((_, slot) => {
            const isFront = slot === 0;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  if (slot > 0) onJumpSteps(slot);
                }}
                aria-label={isFront ? 'Masadaki kişi' : `${slot + 1}. sıradaki kişi`}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  isFront
                    ? 'border-[#191919] bg-[#191919] text-white'
                    : 'border-[#CBC7BD] bg-white text-[#444444]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${isFront ? 'bg-white' : 'bg-[#8A857C]'}`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
