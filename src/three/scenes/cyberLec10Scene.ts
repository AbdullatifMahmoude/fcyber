import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCleanMaterial,
  createRaySegment,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCrispLabelSprite,
  createHackerRig,
  createLaptop,
  createPadlock,
  createRouter,
  createServerRack,
  createShieldEmblem,
} from '../cyberModels';

const STAGES = [
  { key: '1', title: 'Footprinting', sub: 'WHOIS / OSINT', col: 0x3b82f6 },
  { key: '2', title: 'Scanning', sub: 'Ports & Hosts', col: 0x0ea5e9 },
  { key: '3', title: 'Enumeration', sub: 'Users & Shares', col: 0xf59e0b },
  { key: '4', title: 'Vuln Analysis', sub: 'Flaw Priority', col: 0xf97316 },
  { key: '5', title: 'System Hacking', sub: 'Gain / Persist / Clear', col: 0xdc2626 },
];

export const buildCyberLec10Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let activeStage = 0;
  let authorized = true;
  let beacon: THREE.Object3D | null = null;
  let positions: THREE.Vector3[] = [];

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0, 5.2, 9.8);
    }
    controls.target.set(0, 1.0, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    beacon = null;
    positions = [];

    // Ethical Scope & NDA Consent Ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.1, 0.08, 12, 64),
      createCleanMaterial(authorized ? 0x10b981 : 0xef4444, {
        emissive: authorized ? 0x059669 : 0x991b1b,
        emissiveIntensity: 0.35,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    root.add(ring);

    STAGES.forEach((s, idx) => {
      const x = (idx - 2) * 2.15;
      const z = Math.sin((idx / 4) * Math.PI) * -0.9;
      const active = idx === activeStage;
      const done = idx < activeStage;
      positions.push(new THREE.Vector3(x, 0, z));

      let prop: THREE.Object3D;
      if (idx === 0) prop = createLaptop({ screen: 'terminal', headline: 'OSINT', accent: s.col, scale: active ? 0.92 : 0.72 });
      else if (idx === 1) prop = createRouter({ color: active ? s.col : 0x334155, scale: active ? 0.95 : 0.75 });
      else if (idx === 2) prop = createServerRack({ state: active ? 'stressed' : 'healthy', units: 3, scale: active ? 0.78 : 0.62 });
      else if (idx === 3) prop = createHackerRig({ scale: active ? 0.72 : 0.56, withDish: true });
      else prop = createServerRack({ state: active ? 'compromised' : 'healthy', units: 4, scale: active ? 0.85 : 0.68 });

      prop.position.set(x, 0, z);
      prop.userData.pick = { kind: 'stage', stage: idx };
      root.add(prop);

      if (idx === 4 && active) {
        const backdoor = createPadlock({ locked: false, color: 0xef4444, scale: 0.55 });
        backdoor.position.set(x + 0.55, 0.25, z + 0.65);
        root.add(backdoor);
      }

      const l = createCrispLabelSprite(`${s.key}. ${s.title}`, s.sub, {
        bg: active ? '#0f172a' : done ? '#064e3b' : '#1e293b',
        accent: active ? `#${s.col.toString(16).padStart(6, '0')}` : done ? '#34d399' : '#64748b',
        width: 1.95,
        pick: { kind: 'stage', stage: idx },
      });
      l.position.set(x, idx === 4 ? 2.55 : idx === 2 ? 2.15 : 1.75, z);
      root.add(l);

      if (idx > 0) {
        const px = (idx - 1 - 2) * 2.15;
        const pz = Math.sin(((idx - 1) / 4) * Math.PI) * -0.9;
        root.add(createRaySegment(new THREE.Vector3(px + 0.45, 0.45, pz), new THREE.Vector3(x - 0.45, 0.45, z), 0.04, idx <= activeStage ? 0x38bdf8 : 0x475569, 0.82));
      }
    });

    // Floating Consent Shield or Illegal Red Padlock Beacon
    beacon = authorized
      ? createShieldEmblem({ color: 0x10b981, trim: 0xf1f5f9, scale: 0.42 })
      : createPadlock({ locked: true, color: 0xef4444, scale: 0.48 });
    root.add(beacon);

    const status = createCrispLabelSprite(
      authorized ? 'AUTHORIZED • WHITE HAT' : 'NO CONSENT • ILLEGAL!',
      authorized ? 'Signed Contract + NDA + Scope' : 'Egypt Cybercrime Law 175/2018',
      {
        bg: authorized ? '#064e3b' : '#7f1d1d',
        accent: authorized ? '#34d399' : '#f87171',
        width: 3.15,
      }
    );
    status.position.set(0, 3.35, 0);
    root.add(status);
  };

  const apply = (params: Record<string, unknown>) => {
    const ns = Math.max(0, Math.min(4, Number(params.chmStage ?? 0)));
    const na = Boolean(params.authorized ?? true);
    if (ns !== activeStage || na !== authorized) {
      activeStage = ns;
      authorized = na;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (beacon && positions[activeStage]) {
        const base = positions[activeStage];
        beacon.position.set(base.x, 2.85 + Math.sin(elapsed * 3) * 0.12, base.z + 0.55);
        beacon.rotation.y = elapsed * 1.1;
      }
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
