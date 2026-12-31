import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCleanMaterial,
  createRaySegment,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCloudCanopy,
  createCrispLabelSprite,
  createDesktopPC,
  createHackerRig,
  createIotSensor,
  createRouter,
  createServerRack,
  createShippingContainer,
} from '../cyberModels';
import { SHARED_RESPONSIBILITY_MATRIX, type CloudModel } from '../../math/cyberSim';

export const buildCyberLec8Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let cloudModel: CloudModel = 'iaas';
  let microseg = true;

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(4.8, 5.4, 9.2);
    }
    controls.target.set(0, 1.5, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);

    if (mode === 'virt') {
      // 1. Type I Bare-Metal Hypervisor
      const t1 = createServerRack({ state: 'healthy', units: 4, scale: 0.78 });
      t1.position.set(-3.6, 0, 0);
      root.add(t1);
      const t1Lbl = createCrispLabelSprite('Type I Hypervisor', 'Bare-Metal (Fastest)', { accent: '#38bdf8', width: 2.05 });
      t1Lbl.position.set(-3.6, 2.35, 0);
      root.add(t1Lbl);

      // 2. Type II Hosted Hypervisor
      const t2 = createDesktopPC({ screen: 'normal', headline: 'HOST OS', accent: 0x2563eb, scale: 0.92 });
      t2.position.set(-1.15, 0, 0);
      root.add(t2);
      const t2Lbl = createCrispLabelSprite('Type II Hypervisor', 'Hosted App on OS', { accent: '#60a5fa', width: 2.05 });
      t2Lbl.position.set(-1.15, 1.9, 0);
      root.add(t2Lbl);

      // 3. Docker Containers + Kubernetes
      const dockBase = createServerRack({ state: 'hardened', units: 2, scale: 0.65 });
      dockBase.position.set(1.25, 0, 0);
      root.add(dockBase);
      const c1 = createShippingContainer({ color: 0x0284c7, scale: 0.72 });
      c1.position.set(1.25, 0.75, 0);
      const c2 = createShippingContainer({ color: 0x0ea5e9, scale: 0.72 });
      c2.position.set(1.25, 1.32, 0);
      root.add(c1, c2);
      const cLbl = createCrispLabelSprite('Containers', 'Docker / Kubernetes', { accent: '#38bdf8', width: 2.0 });
      cLbl.position.set(1.25, 2.45, 0);
      root.add(cLbl);

      // 4. IoT Edge Sensor → Fog Router → 3D Cloud Canopy
      const iot = createIotSensor({ scale: 0.95 });
      iot.position.set(3.5, 0, 1.4);
      root.add(iot);
      const fog = createRouter({ color: 0x0f766e, scale: 0.75 });
      fog.position.set(3.5, 0, 0);
      root.add(fog);
      const cld = createCloudCanopy({ scale: 0.88 });
      cld.position.set(3.5, 1.6, -1.0);
      root.add(cld);
      const eLbl = createCrispLabelSprite('Edge → Fog → Cloud', 'Low-Latency IoT', { bg: '#064e3b', accent: '#34d399', width: 2.15 });
      eLbl.position.set(3.5, 2.75, -0.5);
      root.add(eLbl);
      return;
    }

    // Shared Responsibility 7-Layer Data Center Tower topped with sculpted Cloud Canopy
    const reversed = [...SHARED_RESPONSIBILITY_MATRIX].reverse();
    reversed.forEach((row, idx) => {
      const owner = row[cloudModel];
      const col = owner === 'Client' ? 0x2563eb : owner === 'Shared' ? 0xd97706 : 0x059669;
      const accent = owner === 'Client' ? '#60a5fa' : owner === 'Shared' ? '#fbbf24' : '#34d399';
      const y = 0.35 + idx * 0.56;
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.44, 2.0),
        createCleanMaterial(col, { roughness: 0.4 })
      );
      slab.position.set(0, y, 0);
      root.add(slab);

      const lbl = createCrispLabelSprite(`${row.layer} — ${owner.toUpperCase()}`, '', {
        bg: '#0f172a',
        accent,
        width: 2.55,
      });
      lbl.position.set(0, y, 1.18);
      root.add(lbl);
    });

    const cloudTop = createCloudCanopy({ scale: 1.05 });
    cloudTop.position.set(0, 4.35, 0);
    root.add(cloudTop);
    const head = createCrispLabelSprite(cloudModel.toUpperCase(), 'Blue=Client • Amber=Shared • Green=CSP', {
      width: 3.1,
    });
    head.position.set(0, 5.45, 0);
    root.add(head);

    if (microseg) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 2.6), createCleanMaterial(0x38bdf8, { opacity: 0.48 }));
      wall.position.set(-2.55, 1.15, 0);
      root.add(wall);
      const rig = createHackerRig({ scale: 0.68 });
      rig.position.set(-4.1, 0, 0);
      rig.rotation.y = Math.PI / 2;
      root.add(rig);
      root.add(createRaySegment(new THREE.Vector3(-3.6, 0.75, 0), new THREE.Vector3(-2.6, 0.75, 0), 0.055, 0xef4444, 0.85));
      const mLbl = createCrispLabelSprite('Microsegmentation', 'Blocks Lateral Movement', { bg: '#0c4a6e', accent: '#38bdf8', width: 2.35 });
      mLbl.position.set(-2.55, 2.65, 0);
      root.add(mLbl);
    }
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'shared');
    const ncm = (params.cloudModel ?? 'iaas') as CloudModel;
    const nms = Boolean(params.microseg ?? true);
    if (nm !== mode || ncm !== cloudModel || nms !== microseg) {
      mode = nm;
      cloudModel = ncm;
      microseg = nms;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
