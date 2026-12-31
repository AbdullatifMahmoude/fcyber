import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCurveTube,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCpuChip,
  createCrispLabelSprite,
  createDesktopPC,
  createHackerRig,
  createLabFlask,
  createLaptop,
  createPadlock,
  createPhysicalKey,
  createServerRack,
} from '../cyberModels';
import { solveDiffieHellman } from '../../math/cyberSim';

export const buildCyberLec4Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let dhStep = 3;
  let dhKey = '';
  let asymScenario = 'conf';
  let salted = true;
  let floatItems: THREE.Object3D[] = [];

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0, 5.4, 9.6);
    }
    controls.target.set(0, 1.0, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = (params: Record<string, unknown>) => {
    clearGroup(root);
    floatItems = [];

    if (mode === 'dh') {
      const p = Number(params.dhP ?? 23);
      const g = Number(params.dhG ?? 5);
      const a = Number(params.dhA ?? 6);
      const b = Number(params.dhB ?? 15);
      const res = solveDiffieHellman(p, g, a, b);

      // Alice Laptop + Glass Flask
      const aPc = createLaptop({ screen: 'code', headline: 'ALICE DH', accent: 0xf97316, scale: 0.92 });
      aPc.position.set(-3.7, 0, -0.2);
      aPc.rotation.y = 0.4;
      root.add(aPc);
      const aFlask = createLabFlask({
        liquidColor: dhStep >= 3 ? 0x7c5806 : dhStep >= 1 ? 0xd97706 : 0xeab308,
        fill: dhStep >= 3 ? 0.9 : 0.65,
        scale: 1.05,
      });
      aFlask.position.set(-2.3, 0, 0.5);
      root.add(aFlask);
      const aLbl = createCrispLabelSprite('Alice', dhStep >= 3 ? `Shared S = ${res.sharedAlice}` : `Secret a = ${res.a}`, {
        bg: '#7c2d12',
        accent: '#fb923c',
        width: 2.1,
      });
      aLbl.position.set(-3.1, 1.95, 0.2);
      root.add(aLbl);

      // Public Common Base Flask
      const pubFlask = createLabFlask({ liquidColor: 0xeab308, fill: 0.55, scale: 1.0 });
      pubFlask.position.set(0, 0, -1.2);
      root.add(pubFlask);
      const pLbl = createCrispLabelSprite('Public Paint', `p = ${res.p}, g = ${res.g}`, {
        bg: '#422006',
        accent: '#facc15',
        width: 2.05,
      });
      pLbl.position.set(0, 1.75, -1.2);
      root.add(pLbl);

      // Bob Laptop + Glass Flask
      const bPc = createLaptop({ screen: 'code', headline: 'BOB DH', accent: 0x10b981, scale: 0.92 });
      bPc.position.set(3.7, 0, -0.2);
      bPc.rotation.y = -0.4;
      root.add(bPc);
      const bFlask = createLabFlask({
        liquidColor: dhStep >= 3 ? 0x7c5806 : dhStep >= 1 ? 0x059669 : 0xeab308,
        fill: dhStep >= 3 ? 0.9 : 0.65,
        scale: 1.05,
      });
      bFlask.position.set(2.3, 0, 0.5);
      root.add(bFlask);
      const bLbl = createCrispLabelSprite('Bob', dhStep >= 3 ? `Shared S = ${res.sharedBob}` : `Secret b = ${res.b}`, {
        bg: '#064e3b',
        accent: '#34d399',
        width: 2.1,
      });
      bLbl.position.set(3.1, 1.95, 0.2);
      root.add(bLbl);

      // Public key exchange curves
      if (dhStep >= 2) {
        root.add(createCurveTube(new THREE.Vector3(-2.1, 1.0, 0.5), new THREE.Vector3(0, 2.8, -0.3), new THREE.Vector3(2.1, 1.0, 0.5), 0xf97316, 0.04));
        root.add(createCurveTube(new THREE.Vector3(2.1, 1.0, 0.5), new THREE.Vector3(0, 2.8, 1.3), new THREE.Vector3(-2.1, 1.0, 0.5), 0x10b981, 0.04));
        const aKeyLbl = createCrispLabelSprite(`A = ${res.A}`, `g^a mod p`, { bg: '#7c2d12', accent: '#fb923c', width: 1.65 });
        aKeyLbl.position.set(-0.2, 3.1, -0.3);
        root.add(aKeyLbl);
        const bKeyLbl = createCrispLabelSprite(`B = ${res.B}`, `g^b mod p`, { bg: '#064e3b', accent: '#34d399', width: 1.65 });
        bKeyLbl.position.set(0.2, 2.5, 1.3);
        root.add(bKeyLbl);
      }

      // Eve Hacker Rig eavesdropping
      const eve = createHackerRig({ scale: 0.72, withDish: true });
      eve.position.set(0, 0, 2.95);
      eve.rotation.y = Math.PI;
      root.add(eve);
      const eveLbl = createCrispLabelSprite('Eve (Sniffer)', 'Sees p, g, A, B only', { bg: '#1e293b', accent: '#94a3b8', width: 2.25 });
      eveLbl.position.set(0, 1.65, 2.95);
      root.add(eveLbl);
      return;
    }

    if (mode === 'asym') {
      const aPc = createLaptop({ screen: 'chat', headline: 'ALICE', accent: 0x3b82f6, scale: 1.0 });
      aPc.position.set(-3.4, 0, 0);
      aPc.rotation.y = 0.5;
      root.add(aPc);
      const bPc = createLaptop({ screen: 'chat', headline: 'BOB', accent: 0x10b981, scale: 1.0 });
      bPc.position.set(3.4, 0, 0);
      bPc.rotation.y = -0.5;
      root.add(bPc);

      const lockCol = asymScenario === 'conf' ? 0x2563eb : asymScenario === 'auth' ? 0xf59e0b : 0x10b981;
      const lock = createPadlock({ locked: true, color: lockCol, scale: 1.35 });
      lock.position.set(0, 0.85, 0);
      root.add(lock);
      floatItems.push(lock);

      const k1 = createPhysicalKey({ color: asymScenario === 'auth' ? 0xef4444 : 0xf59e0b, scale: 1.15 });
      k1.position.set(-1.7, 1.45, 0.65);
      root.add(k1);
      floatItems.push(k1);

      const k2 = createPhysicalKey({ color: asymScenario === 'conf' ? 0xef4444 : 0xf59e0b, scale: 1.15 });
      k2.position.set(1.7, 1.45, 0.65);
      root.add(k2);
      floatItems.push(k2);

      const encTxt = asymScenario === 'conf' ? 'Bob PUBLIC Key' : asymScenario === 'auth' ? 'Alice PRIVATE Key' : 'Bob PUB + Alice PRIV';
      const decTxt = asymScenario === 'conf' ? 'Bob PRIVATE Key' : asymScenario === 'auth' ? 'Alice PUBLIC Key' : 'Bob PRIV + Alice PUB';

      const l1 = createCrispLabelSprite('ENCRYPT', encTxt, { accent: '#fbbf24', width: 2.2 });
      l1.position.set(-1.7, 2.35, 0.4);
      const l2 = createCrispLabelSprite('DECRYPT', decTxt, { accent: '#f87171', width: 2.2 });
      l2.position.set(1.7, 2.35, 0.4);
      root.add(l1, l2);

      root.add(createCurveTube(new THREE.Vector3(-2.6, 0.7, 0), new THREE.Vector3(-1.3, 1.8, 0), new THREE.Vector3(0, 1.15, 0), lockCol, 0.036));
      root.add(createCurveTube(new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(1.3, 1.8, 0), new THREE.Vector3(2.6, 0.7, 0), lockCol, 0.036));
      return;
    }

    // Hash + CSPRNG Salting vs Rainbow Table Server
    [-2.8, 2.8].forEach((x, idx) => {
      const pc = createDesktopPC({ screen: 'normal', headline: `USER ${idx === 0 ? 'A' : 'B'}`, scale: 0.8 });
      pc.position.set(x, 0, -2.0);
      root.add(pc);
      const ul = createCrispLabelSprite(`User ${idx === 0 ? 'A' : 'B'}`, 'Password: Pass@123', { accent: '#60a5fa', width: 2.15 });
      ul.position.set(x, 1.55, -2.0);
      root.add(ul);

      if (salted) {
        const flask = createLabFlask({ liquidColor: idx === 0 ? 0x22c55e : 0xa855f7, fill: 0.7, scale: 0.65 });
        flask.position.set(x, 0, -0.35);
        root.add(flask);
        const sl = createCrispLabelSprite('CSPRNG Salt', idx === 0 ? '9f2a4c81' : '3d71a902', { bg: '#064e3b', accent: '#34d399', width: 1.75 });
        sl.position.set(x, 1.15, -0.35);
        root.add(sl);
      }

      const cpu = createCpuChip({ accent: salted ? (idx === 0 ? 0x2563eb : 0x9333ea) : 0xef4444, scale: 0.75 });
      cpu.position.set(x, 0.1, 1.1);
      root.add(cpu);

      const hl = createCrispLabelSprite(
        salted ? (idx === 0 ? 'SHA: a81f...' : 'SHA: 7d02...') : 'SHA: 3e4b...',
        salted ? 'Unique Hash ✓' : 'IDENTICAL! ✗',
        { bg: salted ? '#1e3a8a' : '#7f1d1d', accent: salted ? '#60a5fa' : '#f87171', width: 2.1 }
      );
      hl.position.set(x, 1.1, 1.1);
      root.add(hl);
    });

    const rbRack = createServerRack({ state: salted ? 'hardened' : 'compromised', units: 4, scale: 0.78 });
    rbRack.position.set(0, 0, 2.75);
    root.add(rbRack);
    const rbLbl = createCrispLabelSprite(
      salted ? 'Rainbow Table BLOCKED' : 'Rainbow Table CRACKS BOTH',
      salted ? 'CSPRNG Salt Active' : 'No Salt — Vulnerable!',
      { bg: salted ? '#064e3b' : '#7f1d1d', accent: salted ? '#34d399' : '#f87171', width: 2.9 }
    );
    rbLbl.position.set(0, 2.35, 2.75);
    root.add(rbLbl);
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'dh');
    const ns = Number(params.dhStep ?? 3);
    const nk = `${params.dhP ?? 23}-${params.dhG ?? 5}-${params.dhA ?? 6}-${params.dhB ?? 15}`;
    const na = String(params.asymScenario ?? 'conf');
    const nsa = Boolean(params.salted ?? true);
    if (nm !== mode || ns !== dhStep || nk !== dhKey || na !== asymScenario || nsa !== salted) {
      mode = nm;
      dhStep = ns;
      dhKey = nk;
      asymScenario = na;
      salted = nsa;
      rebuild(params);
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      floatItems.forEach((m, i) => {
        m.rotation.y = elapsed * (i === 0 ? 0.65 : 1.05);
      });
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
