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
  createFirewallAppliance,
  createIotSensor,
  createLaptop,
  createOtpFob,
  createPadlock,
  createSecurityGate,
  createServerRack,
  createShieldEmblem,
  createSmartCard,
} from '../cyberModels';

export const buildCyberLec9Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let mfaCount = 2;
  let zeroTrust = true;
  let activeModel = 'rbac';
  let pulseWall: THREE.Mesh | null = null;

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
    pulseWall = null;

    if (mode === 'aaa_zt') {
      // 3 Real Biometric Security Gates for AAA
      const gates = [
        { x: -3.2, title: 'Authentication', sub: `${mfaCount} Factor(s) MFA`, status: mfaCount >= 2 ? 0x22c55e : 0xf59e0b },
        { x: 0, title: 'Authorization', sub: 'ACLs + Deny Override', status: 0x3b82f6 },
        { x: 3.2, title: 'Accounting', sub: 'Real-Time Audit Logs', status: 0x818cf8 },
      ];
      gates.forEach((gt) => {
        const gObj = createSecurityGate({ statusColor: gt.status, scale: 0.92 });
        gObj.position.set(gt.x, 0, -1.5);
        root.add(gObj);
        const l = createCrispLabelSprite(gt.title, gt.sub, { accent: `#${gt.status.toString(16)}`, width: 2.15 });
        l.position.set(gt.x, 2.45, -1.5);
        root.add(l);
      });

      // Physical 2FA props in front of Auth gate
      const card = createSmartCard(0x2563eb);
      card.position.set(-3.7, 0.45, -0.45);
      card.rotation.y = 0.25;
      const fob = createOtpFob();
      fob.position.set(-2.7, 0.45, -0.45);
      root.add(card, fob);

      root.add(createRaySegment(new THREE.Vector3(-3.2, 1.0, -1.5), new THREE.Vector3(3.2, 1.0, -1.5), 0.04, 0x38bdf8, 0.72));

      // Zero Trust 3 Real Hardware Pillars
      const wf = createLaptop({ screen: 'normal', headline: 'WORKFORCE', accent: 0x10b981, scale: 0.85 });
      wf.position.set(-2.8, 0, 2.0);
      root.add(wf);
      const wl = createServerRack({ state: zeroTrust ? 'hardened' : 'stressed', units: 3, scale: 0.72 });
      wl.position.set(0, 0, 2.0);
      root.add(wl);
      const wp = createIotSensor({ scale: 0.95 });
      wp.position.set(2.8, 0, 2.0);
      root.add(wp);

      const zLabels = [
        ['Workforce', 'People & Laptops', -2.8, 1.5],
        ['Workloads', 'Cloud / API / DB', 0, 2.0],
        ['Workplace', 'IoT & Endpoints', 2.8, 1.65],
      ] as const;
      zLabels.forEach(([t, s, x, y]) => {
        const l = createCrispLabelSprite(t, s, { bg: zeroTrust ? '#115e59' : '#334155', accent: zeroTrust ? '#2dd4bf' : '#94a3b8', width: 1.95 });
        l.position.set(x, y, 2.0);
        root.add(l);
      });

      if (zeroTrust) {
        [-1.4, 1.4].forEach((x) => {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.6), createCleanMaterial(0xef4444, { opacity: 0.62 }));
          wall.position.set(x, 0.75, 2.0);
          root.add(wall);
          pulseWall = wall;
        });
      }
      return;
    }

    // 6 Access Control Models Arena with Real Security Props
    const specs: { id: string; title: string; sub: string; x: number; z: number; col: number }[] = [
      { id: 'dac', title: 'DAC', sub: 'Owner ACLs', x: -3.2, z: -1.5, col: 0x2563eb },
      { id: 'mac', title: 'MAC', sub: 'Military Clearance', x: 0, z: -1.5, col: 0xdc2626 },
      { id: 'rbac', title: 'RBAC', sub: 'Job Role Groups', x: 3.2, z: -1.5, col: 0x059669 },
      { id: 'abac', title: 'ABAC', sub: 'Attributes & Context', x: -3.2, z: 1.7, col: 0x9333ea },
      { id: 'rule', title: 'Rule-Based', sub: 'IP & Protocol Rules', x: 0, z: 1.7, col: 0xd97706 },
      { id: 'tac', title: 'TAC', sub: 'Time Window Access', x: 3.2, z: 1.7, col: 0x0ea5e9 },
    ];

    specs.forEach((sp, idx) => {
      const sel = activeModel === sp.id;
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.05, sel ? 0.55 : 0.25, 28),
        createCleanMaterial(sp.col, { emissive: sel ? sp.col : 0x000000, emissiveIntensity: sel ? 0.32 : 0 })
      );
      plinth.position.set(sp.x, (sel ? 0.55 : 0.25) / 2, sp.z);
      plinth.userData.pick = { kind: 'model', index: idx };
      root.add(plinth);

      const propY = sel ? 0.55 : 0.25;
      let prop: THREE.Object3D;
      if (sp.id === 'dac') prop = createPadlock({ locked: false, color: sp.col, scale: 0.72 });
      else if (sp.id === 'mac') prop = createShieldEmblem({ color: sp.col, scale: 0.65 });
      else if (sp.id === 'rbac') prop = createSmartCard(sp.col);
      else if (sp.id === 'abac') prop = createIotSensor({ scale: 0.65 });
      else if (sp.id === 'rule') prop = createFirewallAppliance({ scale: 0.55 });
      else prop = createOtpFob();
      prop.position.set(sp.x, sp.id === 'mac' ? propY + 0.55 : sp.id === 'rbac' || sp.id === 'tac' ? propY + 0.32 : propY, sp.z);
      if (sp.id === 'rbac' || sp.id === 'tac') prop.scale.setScalar(1.35);
      prop.userData.pick = { kind: 'model', index: idx };
      root.add(prop);

      const l = createCrispLabelSprite(sp.title, sp.sub, {
        bg: sel ? '#0f172a' : '#1e293b',
        accent: `#${sp.col.toString(16).padStart(6, '0')}`,
        width: 1.95,
        pick: { kind: 'model', index: idx },
      });
      l.position.set(sp.x, propY + 1.5, sp.z);
      root.add(l);
    });
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'aaa_zt');
    const nmfa = Number(params.mfaCount ?? 2);
    const nzt = Boolean(params.zeroTrust ?? true);
    const nam = String(params.activeModel ?? 'rbac');
    if (nm !== mode || nmfa !== mfaCount || nzt !== zeroTrust || nam !== activeModel) {
      mode = nm;
      mfaCount = nmfa;
      zeroTrust = nzt;
      activeModel = nam;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (pulseWall) (pulseWall.material as THREE.MeshStandardMaterial).opacity = 0.42 + 0.28 * Math.sin(elapsed * 3.5);
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
