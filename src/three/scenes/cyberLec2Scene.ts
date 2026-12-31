import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCurveTube,
  createRaySegment,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCrispLabelSprite,
  createDesktopPC,
  createHackerRig,
  createLaptop,
  createMalwareModel,
  createPacketEnvelope,
  createRouter,
} from '../cyberModels';

export const buildCyberLec2Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let malwareType = 'worm';
  let mitmOn = true;
  let stepProgress = 0;

  let pcs: THREE.Group[] = [];
  let pcLeds: THREE.Mesh[] = [];
  let packet: THREE.Group | null = null;
  let curveA: THREE.QuadraticBezierCurve3 | null = null;
  let curveB: THREE.QuadraticBezierCurve3 | null = null;
  let malwareObj: THREE.Group | null = null;

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0, 5.4, 9.8);
    }
    controls.target.set(0, 0.8, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    pcs = [];
    pcLeds = [];
    packet = null;
    curveA = null;
    curveB = null;
    malwareObj = null;

    if (mode === 'mitm') {
      const aPos = new THREE.Vector3(-4.0, 0, 0);
      const rPos = new THREE.Vector3(0, 0, 0);
      const bPos = new THREE.Vector3(4.0, 0, 0);
      const ePos = new THREE.Vector3(0, 0, 3.0);

      const alice = createLaptop({ screen: 'chat', headline: 'ALICE', accent: 0x3b82f6, scale: 1.05 });
      alice.position.copy(aPos);
      alice.rotation.y = 0.65;
      root.add(alice);
      const aLbl = createCrispLabelSprite('Alice', 'Sender Laptop', { accent: '#60a5fa', width: 1.85 });
      aLbl.position.set(aPos.x, 1.55, aPos.z);
      root.add(aLbl);

      const router = createRouter({ scale: 1.15 });
      router.position.copy(rPos);
      root.add(router);
      const rLbl = createCrispLabelSprite('Wi-Fi Router', 'Gateway', { accent: '#2dd4bf', width: 1.85 });
      rLbl.position.set(0, 1.35, -0.35);
      root.add(rLbl);

      const bob = createLaptop({ screen: 'chat', headline: 'BOB', accent: 0x10b981, scale: 1.05 });
      bob.position.copy(bPos);
      bob.rotation.y = -0.65;
      root.add(bob);
      const bLbl = createCrispLabelSprite('Bob', 'Receiver Laptop', { accent: '#34d399', width: 1.85 });
      bLbl.position.set(bPos.x, 1.55, bPos.z);
      root.add(bLbl);

      if (!mitmOn) {
        curveA = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.3, 0.7, 0), new THREE.Vector3(-1.6, 1.9, 0), new THREE.Vector3(0, 0.65, 0));
        curveB = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.65, 0), new THREE.Vector3(1.6, 1.9, 0), new THREE.Vector3(3.3, 0.7, 0));
        root.add(createCurveTube(curveA.v0, curveA.v1, curveA.v2, 0x22c55e, 0.036));
        root.add(createCurveTube(curveB.v0, curveB.v1, curveB.v2, 0x22c55e, 0.036));
      } else {
        const hacker = createHackerRig({ scale: 0.92, withDish: true });
        hacker.position.copy(ePos);
        hacker.rotation.y = Math.PI;
        root.add(hacker);
        const eLbl = createCrispLabelSprite('MitM Attacker', 'Intercepts & Alters', { bg: '#7f1d1d', accent: '#f87171', width: 2.3 });
        eLbl.position.set(ePos.x, 1.75, ePos.z + 0.1);
        root.add(eLbl);

        curveA = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.3, 0.65, 0.2), new THREE.Vector3(-2.1, 1.65, 2.0), new THREE.Vector3(-0.3, 0.75, 2.65));
        curveB = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.3, 0.75, 2.65), new THREE.Vector3(2.1, 1.65, 2.0), new THREE.Vector3(3.3, 0.65, 0.2));
        root.add(createCurveTube(curveA.v0, curveA.v1, curveA.v2, 0xef4444, 0.042));
        root.add(createCurveTube(curveB.v0, curveB.v1, curveB.v2, 0xf97316, 0.042));
        root.add(createRaySegment(new THREE.Vector3(-3.1, 0.4, 0), new THREE.Vector3(3.1, 0.4, 0), 0.018, 0x475569, 0.35));
      }

      packet = createPacketEnvelope({ color: mitmOn ? 0xf59e0b : 0x22c55e, encrypted: !mitmOn, scale: 1.05 });
      root.add(packet);
      return;
    }

    // Real Network of 6 Desktop PCs wired to Central Router
    const router = createRouter({ scale: 1.05 });
    router.position.set(0, 0, 0);
    root.add(router);

    const pcCoords: [number, number, number][] = [
      [-3.7, -1.9, 0.5],
      [0, -2.8, 0],
      [3.7, -1.9, -0.5],
      [-3.7, 1.85, 0.9],
      [0, 2.6, Math.PI],
      [3.7, 1.85, -0.9],
    ];

    pcCoords.forEach(([x, z, rot], idx) => {
      const isInfected = idx === 0;
      const pc = createDesktopPC({
        screen: isInfected ? (malwareType === 'ransomware' ? 'ransom' : 'alert') : 'normal',
        headline: `PC-${idx}`,
        accent: isInfected ? 0xef4444 : 0x38bdf8,
        scale: 0.78,
        pick: { kind: 'host', index: idx },
      });
      pc.position.set(x, 0, z);
      pc.rotation.y = rot;
      root.add(pc);
      pcs.push(pc);
      const led = pc.getObjectByName('statusLed') as THREE.Mesh | undefined;
      if (led) pcLeds.push(led);

      root.add(createRaySegment(new THREE.Vector3(x * 0.85, 0.14, z * 0.85), new THREE.Vector3(0, 0.16, 0), 0.025, 0x475569, 0.75));
      const lbl = createCrispLabelSprite(
        `PC-${idx}`,
        idx === 0 ? 'Patient Zero' : 'Workstation',
        { bg: idx === 0 ? '#7f1d1d' : '#0f172a', accent: idx === 0 ? '#f87171' : '#38bdf8', width: 1.55 }
      );
      lbl.position.set(x, 1.38, z);
      root.add(lbl);
    });

    // Distinct 3D Malware Model right above/beside Patient Zero
    malwareObj = createMalwareModel(malwareType);
    malwareObj.position.set(-2.35, malwareType === 'rootkit' ? 0.04 : 0.85, -1.25);
    root.add(malwareObj);

    const subMap: Record<string, string> = {
      worm: 'Self-Replicates over LAN',
      virus: 'Needs Host Document',
      trojan: 'Disguised Gift • No Self-Rep',
      rootkit: 'Hides Deep in Kernel',
      ransomware: 'Encrypts All Workstations',
    };
    const mLbl = createCrispLabelSprite(malwareType.toUpperCase(), subMap[malwareType] ?? 'Malware', {
      bg: '#450a0a',
      accent: '#fb923c',
      width: 2.9,
    });
    mLbl.position.set(0, 2.75, 0);
    root.add(mLbl);
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'malware');
    const nmal = String(params.malwareType ?? 'worm');
    const nmitm = Boolean(params.mitmEnabled ?? true);
    if (nm !== mode || nmal !== malwareType || nmitm !== mitmOn) {
      mode = nm;
      malwareType = nmal;
      mitmOn = nmitm;
      stepProgress = 0;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed, dt) => {
      if (mode === 'mitm' && packet && curveA && curveB) {
        const t = (elapsed * 0.44) % 2;
        packet.position.copy(t < 1 ? curveA.getPoint(t) : curveB.getPoint(t - 1));
        packet.rotation.y = elapsed * 1.6;
        return;
      }

      if (mode === 'malware' && malwareObj) {
        if (malwareType === 'worm') {
          const ang = elapsed * 0.9;
          malwareObj.position.set(Math.cos(ang) * 2.2, 0.55, Math.sin(ang) * 1.5);
          malwareObj.rotation.y = -ang;
        } else if (malwareType === 'rootkit') {
          malwareObj.rotation.y = elapsed * 1.2;
        } else {
          malwareObj.rotation.y = Math.sin(elapsed * 1.1) * 0.35;
          malwareObj.position.y = 0.85 + Math.sin(elapsed * 2.5) * 0.1;
        }

        stepProgress = (stepProgress + dt * 0.7) % 6;
        pcLeds.forEach((led, idx) => {
          let infected = idx === 0;
          if (malwareType === 'worm' || malwareType === 'ransomware') {
            infected = idx <= Math.floor(stepProgress);
          } else if (malwareType === 'virus') {
            infected = idx <= Math.floor(stepProgress * 0.5) && idx < 4;
          }
          const mat = led.material as THREE.MeshStandardMaterial;
          const col = infected ? 0xef4444 : 0x22c55e;
          mat.color.setHex(col);
          mat.emissive.setHex(col);
        });
      }
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
