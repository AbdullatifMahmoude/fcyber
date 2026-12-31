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
  createFaradayCage,
  createHardDrive,
  createLaptop,
  createPadlock,
  createServerRack,
} from '../cyberModels';

export const buildCyberLec7Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let chmodKey = '764';
  let originalDeleted = false;
  let hardened = false;
  let platter: THREE.Group | null = null;
  let pulseLocks: THREE.Object3D[] = [];

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0, 5.4, 9.8);
    }
    controls.target.set(0, 1.0, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    platter = null;
    pulseLocks = [];

    if (mode === 'perms') {
      // Left: Linux Terminal Laptop + tactile r/w/x console
      const laptop = createLaptop({ screen: 'linux', headline: `chmod ${chmodKey}`, accent: 0x22c55e, scale: 0.9 });
      laptop.position.set(-3.4, 0, -2.0);
      laptop.rotation.y = 0.35;
      root.add(laptop);

      const roles = ['OWNER (u)', 'GROUP (g)', 'OTHERS (o)'];
      const bits = [4, 2, 1];
      const names = ['R', 'W', 'X'];
      const digits = chmodKey.split('').map((ch) => Math.max(0, Math.min(7, Number(ch) || 0)));

      digits.forEach((d, rIdx) => {
        const z = (rIdx - 1) * 1.4 + 0.65;
        const rl = createCrispLabelSprite(roles[rIdx], `Octal ${d}`, { accent: '#38bdf8', width: 1.7 });
        rl.position.set(-4.35, 0.72, z);
        root.add(rl);

        bits.forEach((b, bIdx) => {
          const on = (d & b) !== 0;
          const x = -2.45 + bIdx * 1.2;
          const pad = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, on ? 0.62 : 0.22, 0.9),
            createCleanMaterial(on ? (bIdx === 0 ? 0x2563eb : bIdx === 1 ? 0xd97706 : 0x059669) : 0x334155, {
              emissive: on ? 0x0f172a : 0x000000,
              emissiveIntensity: 0.25,
            })
          );
          pad.position.set(x, on ? 0.31 : 0.11, z);
          pad.userData.pick = { kind: 'chmodBit', r: rIdx, c: bIdx };
          root.add(pad);

          const bl = createCrispLabelSprite(names[bIdx], on ? `ON (${b})` : 'OFF', {
            bg: on ? '#0f172a' : '#1e293b',
            accent: on ? (bIdx === 0 ? '#60a5fa' : bIdx === 1 ? '#fbbf24' : '#34d399') : '#475569',
            width: 0.98,
            pick: { kind: 'chmodBit', r: rIdx, c: bIdx },
          });
          bl.position.set(x, (on ? 0.62 : 0.22) + 0.42, z);
          root.add(bl);
        });
      });

      // Right: Real HDD Inode Platter + orig.txt + Hard Link vs Symlink
      const hdd = createHardDrive({ scale: 0.72 });
      hdd.group.position.set(2.9, 0, -0.1);
      root.add(hdd.group);
      platter = hdd.platter;
      const iLbl = createCrispLabelSprite('INODE #42', 'Shared Disk Data', { bg: '#064e3b', accent: '#34d399', width: 1.9 });
      iLbl.position.set(2.9, 1.15, -0.1);
      root.add(iLbl);

      const origDoc = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.1, 0.12),
        createCleanMaterial(originalDeleted ? 0x475569 : 0xe2e8f0, { opacity: originalDeleted ? 0.25 : 1 })
      );
      origDoc.position.set(2.9, 0.65, -2.0);
      root.add(origDoc);
      const oLbl = createCrispLabelSprite(originalDeleted ? 'DELETED' : 'orig.txt', originalDeleted ? 'rm orig.txt' : 'Original File', {
        bg: originalDeleted ? '#334155' : '#064e3b',
        accent: originalDeleted ? '#94a3b8' : '#34d399',
        width: 1.7,
      });
      oLbl.position.set(2.9, 1.75, -2.0);
      root.add(oLbl);

      const hardDoc = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.16), createCleanMaterial(0x2563eb));
      hardDoc.position.set(1.75, 0.45, 2.0);
      root.add(hardDoc);
      root.add(createRaySegment(new THREE.Vector3(1.75, 0.45, 1.8), new THREE.Vector3(2.7, 0.35, 0.2), 0.04, 0x22c55e, 0.9));
      const hLbl = createCrispLabelSprite('Hard Link', 'Data SAFE ✓', { bg: '#1e3a8a', accent: '#60a5fa', width: 1.65 });
      hLbl.position.set(1.75, 1.25, 2.0);
      root.add(hLbl);

      const symDoc = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.16), createCleanMaterial(originalDeleted ? 0xdc2626 : 0xf59e0b));
      symDoc.position.set(4.05, 0.45, 2.0);
      root.add(symDoc);
      root.add(createRaySegment(new THREE.Vector3(4.05, 0.45, 1.8), new THREE.Vector3(3.1, 0.5, -1.9), 0.032, originalDeleted ? 0xef4444 : 0xf59e0b, originalDeleted ? 0.35 : 0.85));
      const sLbl = createCrispLabelSprite('Symlink (ln -s)', originalDeleted ? 'BROKEN! ✗' : 'Points to Path', {
        bg: originalDeleted ? '#7f1d1d' : '#78350f',
        accent: originalDeleted ? '#f87171' : '#fbbf24',
        width: 1.8,
      });
      sLbl.position.set(4.05, 1.25, 2.0);
      root.add(sLbl);
      return;
    }

    // Ports & Endpoint Security: 42U Linux Server inside Optional Faraday Cage + TPM 2.0
    const server = createServerRack({ state: hardened ? 'hardened' : 'stressed', units: 5, scale: 1.0 });
    server.position.set(0, 0, -1.5);
    root.add(server);

    if (hardened) {
      const cage = createFaradayCage(2.3, 2.85, 1.8);
      cage.position.set(0, 0, -1.5);
      root.add(cage);
      const tpm = createCpuChip({ accent: 0x3b82f6, scale: 0.9 });
      tpm.position.set(0, 0.1, 1.9);
      root.add(tpm);
      const tLbl = createCrispLabelSprite('TPM 2.0 + BitLocker', 'Full Disk Encryption', { bg: '#1e3a8a', accent: '#60a5fa', width: 2.35 });
      tLbl.position.set(0, 1.05, 1.9);
      root.add(tLbl);
    }

    const ports = [
      { p: '22 SSH', safe: true, x: -3.5 },
      { p: '23 Telnet', safe: false, x: -1.8 },
      { p: '21 FTP', safe: false, x: 1.8 },
      { p: '443 HTTPS', safe: true, x: 3.5 },
    ];
    ports.forEach((pt) => {
      const closed = hardened && !pt.safe;
      const lock = createPadlock({
        locked: closed || pt.safe,
        color: closed ? 0x64748b : pt.safe ? 0x10b981 : 0xdc2626,
        scale: 0.9,
      });
      lock.position.set(pt.x, 0.1, 0.35);
      root.add(lock);
      if (!pt.safe && !closed) pulseLocks.push(lock);

      const lbl = createCrispLabelSprite(pt.p, closed ? 'CLOSED (UFW)' : pt.safe ? 'ALLOWED' : 'EXPOSED!', {
        bg: closed ? '#334155' : pt.safe ? '#064e3b' : '#7f1d1d',
        accent: closed ? '#94a3b8' : pt.safe ? '#34d399' : '#f87171',
        width: 1.65,
      });
      lbl.position.set(pt.x, 1.4, 0.35);
      root.add(lbl);
    });

    const badge = createCrispLabelSprite(
      hardened ? 'HARDENED + FARADAY CAGE' : 'UNHARDENED LINUX HOST',
      hardened ? 'UFW • TPM • Least Privilege' : 'Disable Telnet 23 & FTP 21!',
      { bg: hardened ? '#064e3b' : '#7f1d1d', accent: hardened ? '#34d399' : '#f87171', width: 3.15 }
    );
    badge.position.set(0, 3.25, -1.5);
    root.add(badge);
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'perms');
    const nc = String(params.chmodOctal ?? '764');
    const nd = Boolean(params.originalDeleted ?? false);
    const nh = Boolean(params.hardened ?? false);
    if (nm !== mode || nc !== chmodKey || nd !== originalDeleted || nh !== hardened) {
      mode = nm;
      chmodKey = nc;
      originalDeleted = nd;
      hardened = nh;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (platter) platter.rotation.y = elapsed * 1.1;
      pulseLocks.forEach((lk, i) => {
        lk.rotation.y = Math.sin(elapsed * 4 + i) * 0.25;
      });
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
