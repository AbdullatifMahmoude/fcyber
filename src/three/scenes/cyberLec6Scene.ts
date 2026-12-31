import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCleanMaterial,
  createRaySegment,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCpuChip,
  createCrispLabelSprite,
  createDesktopPC,
  createHackerRig,
  createHardDrive,
  createRamModule,
  createServerRack,
} from '../cyberModels';

export const buildCyberLec6Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let adminMode = false;
  let showAds = true;
  let showMalwarePid = true;
  let selectedIdx = 0;

  let platter: THREE.Group | null = null;
  let arm: THREE.Group | null = null;
  let alertRay: THREE.Mesh | null = null;

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 13.5, 0.3);
    } else {
      camera.position.set(4.8, 4.9, 8.2);
    }
    controls.target.set(0, 1.35, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    platter = null;
    arm = null;
    alertRay = null;

    if (mode === 'arch') {
      // Bottom Layer: Real Hardware (CPU + RAM)
      const hwDeck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 2.5), createCleanMaterial(0x1e293b));
      hwDeck.position.set(0, 0.2, 0);
      hwDeck.userData.pick = { kind: 'layer', index: 0 };
      root.add(hwDeck);
      const cpu = createCpuChip({ accent: 0x38bdf8, scale: 0.72, pick: { kind: 'layer', index: 0 } });
      cpu.position.set(-1.1, 0.32, 0);
      const ram = createRamModule({ scale: 0.56, pick: { kind: 'layer', index: 0 } });
      ram.position.set(0.65, 0.28, 0);
      ram.rotation.y = Math.PI / 2;
      root.add(cpu, ram);
      const l0 = createCrispLabelSprite('Hardware', 'CPU • RAM • Disk', { accent: '#94a3b8', width: 2.25, pick: { kind: 'layer', index: 0 } });
      l0.position.set(2.9, 0.45, 0);
      root.add(l0);

      // HAL Bridge Layer
      const hal = new THREE.Mesh(
        new THREE.BoxGeometry(4.3, 0.28, 2.2),
        createCleanMaterial(0x4f46e5, { emissive: selectedIdx === 1 ? 0x4f46e5 : 0x000000, emissiveIntensity: 0.35 })
      );
      hal.position.set(0, 1.15, 0);
      hal.userData.pick = { kind: 'layer', index: 1 };
      root.add(hal);
      const l1 = createCrispLabelSprite('HAL', 'Hardware Abstraction', { bg: '#312e81', accent: '#818cf8', width: 2.25, pick: { kind: 'layer', index: 1 } });
      l1.position.set(2.9, 1.2, 0);
      root.add(l1);

      // Kernel Mode Processor Deck
      const kernel = new THREE.Mesh(
        new THREE.BoxGeometry(4.3, 0.32, 2.2),
        createCleanMaterial(0x991b1b, { emissive: selectedIdx === 2 ? 0xdc2626 : 0x000000, emissiveIntensity: 0.35 })
      );
      kernel.position.set(0, 2.05, 0);
      kernel.userData.pick = { kind: 'layer', index: 2 };
      root.add(kernel);
      const kCpu = createCpuChip({ accent: 0xef4444, scale: 0.62, pick: { kind: 'layer', index: 2 } });
      kCpu.position.set(0, 2.21, 0);
      root.add(kCpu);
      const l2 = createCrispLabelSprite('Kernel Mode', 'Full Hardware Access', { bg: '#7f1d1d', accent: '#f87171', width: 2.35, pick: { kind: 'layer', index: 2 } });
      l2.position.set(2.9, 2.1, 0);
      root.add(l2);

      // Isolation Protection Wall (removed when Admin Elevated!)
      if (!adminMode) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.1, 2.6), createCleanMaterial(0x10b981, { opacity: 0.72 }));
        wall.position.set(0, 2.68, 0);
        root.add(wall);
      }

      // User Mode Desktop PC
      const pc = createDesktopPC({
        screen: adminMode ? 'admin' : 'normal',
        headline: adminMode ? 'ADMIN!' : 'USER APP',
        accent: adminMode ? 0xf59e0b : 0x3b82f6,
        scale: 0.9,
        pick: { kind: 'layer', index: 3 },
      });
      pc.position.set(0, 2.85, 0);
      root.add(pc);
      const l3 = createCrispLabelSprite(
        'User Mode',
        adminMode ? 'Admin Elevated (RISKY!)' : 'Isolated App Space',
        { bg: adminMode ? '#78350f' : '#1e3a8a', accent: adminMode ? '#fbbf24' : '#60a5fa', width: 2.45, pick: { kind: 'layer', index: 3 } }
      );
      l3.position.set(2.9, 3.45, 0);
      root.add(l3);
      return;
    }

    if (mode === 'ntfs') {
      // Real Open 3.5" Hard Disk Drive with Platter + Actuator Arm + Optional Hidden ADS Stream
      const hdd = createHardDrive({ showAds: showAds, scale: 1.45, pick: { kind: 'sector', index: 1 } });
      root.add(hdd.group);
      platter = hdd.platter;
      arm = hdd.arm;

      const labels: [string, string, number, number, number, string][] = [
        ['Boot Sector', 'Points to MFT', -2.4, 1.55, -1.0, '#2dd4bf'],
        ['MFT Table', 'Metadata & ACLs', -0.45, 1.95, -0.5, '#60a5fa'],
        ['System Files', 'Hidden Volume Meta', 1.65, 1.5, -1.0, '#94a3b8'],
      ];
      labels.forEach(([t, s, x, y, z, acc]) => {
        const sp = createCrispLabelSprite(t, s, { accent: acc, width: 2.0 });
        sp.position.set(x, y, z);
        root.add(sp);
      });

      if (showAds) {
        const adsLbl = createCrispLabelSprite('test.txt:ADS', 'Hidden Alternate Stream', {
          bg: '#7f1d1d',
          accent: '#f87171',
          width: 2.35,
        });
        adsLbl.position.set(0.15, 1.45, 2.45);
        root.add(adsLbl);
      }
      return;
    }

    // netstat -abno: Real Workstation linked to Remote Server & Suspicious Hacker C2
    const pc = createDesktopPC({ screen: 'terminal', headline: 'NETSTAT', accent: 0x38bdf8, scale: 1.0 });
    pc.position.set(-3.1, 0, 0);
    pc.rotation.y = Math.PI / 2 - 0.15;
    root.add(pc);
    const pLbl = createCrispLabelSprite('netstat -abno', 'Links Port → PID', { accent: '#38bdf8', width: 2.2 });
    pLbl.position.set(-3.1, 1.9, 0);
    root.add(pLbl);

    const webSrv = createServerRack({ state: 'healthy', units: 4, scale: 0.8 });
    webSrv.position.set(2.9, 0, -1.65);
    webSrv.rotation.y = -Math.PI / 2;
    root.add(webSrv);
    const wLbl = createCrispLabelSprite('chrome.exe :443', 'PID 2048 • HTTPS OK', { bg: '#064e3b', accent: '#34d399', width: 2.2 });
    wLbl.position.set(2.9, 2.35, -1.65);
    root.add(wLbl);
    root.add(createRaySegment(new THREE.Vector3(-2.3, 0.55, -0.25), new THREE.Vector3(2.3, 0.75, -1.65), 0.04, 0x22c55e, 0.85));

    if (showMalwarePid) {
      const c2 = createHackerRig({ scale: 0.85, withDish: true });
      c2.position.set(2.9, 0, 1.65);
      c2.rotation.y = -Math.PI / 2;
      root.add(c2);
      const mLbl = createCrispLabelSprite('updater?.exe :4444', 'PID 6612 • C2 BACKDOOR!', { bg: '#7f1d1d', accent: '#f87171', width: 2.45 });
      mLbl.position.set(2.9, 1.95, 1.65);
      root.add(mLbl);
      alertRay = createRaySegment(new THREE.Vector3(-2.3, 0.55, 0.25), new THREE.Vector3(2.3, 0.65, 1.65), 0.06, 0xef4444, 0.9);
      root.add(alertRay);
    }
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'arch');
    const na = Boolean(params.adminMode ?? false);
    const nads = Boolean(params.showAds ?? true);
    const nmw = Boolean(params.showMalwarePid ?? true);
    const ns = Number(params.selectedIdx ?? 0);
    if (nm !== mode || na !== adminMode || nads !== showAds || nmw !== showMalwarePid || ns !== selectedIdx) {
      mode = nm;
      adminMode = na;
      showAds = nads;
      showMalwarePid = nmw;
      selectedIdx = ns;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (platter) platter.rotation.y = elapsed * 1.4;
      if (arm) arm.rotation.y = 0.42 + Math.sin(elapsed * 2.1) * 0.22;
      if (alertRay) (alertRay.material as THREE.MeshBasicMaterial).opacity = 0.4 + 0.5 * Math.sin(elapsed * 7);
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
