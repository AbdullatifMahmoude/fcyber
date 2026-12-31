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
  createDesktopPC,
  createHackerRig,
  createLaptop,
  createPadlock,
  createRouter,
  createSecurityGate,
  createServerRack,
  createShieldEmblem,
} from '../cyberModels';

export const buildCyberLec1Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let selectedRing = 0;
  let attack = 'none';
  let floatObj: THREE.Object3D | null = null;
  let beam: THREE.Mesh | null = null;

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(6.4, 5.8, 8.8);
    }
    controls.target.set(0, 1.0, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    floatObj = null;
    beam = null;

    if (mode === 'hierarchy') {
      const rings = [
        { label: 'InfoSec', sub: 'Digital + Physical', r: 4.5, h: 0.28, col: 0x334155, accent: '#94a3b8' },
        { label: 'Cybersecurity', sub: 'Networks & Data', r: 3.3, h: 0.56, col: 0x1d4ed8, accent: '#60a5fa' },
        { label: 'Software Sec', sub: 'Secure Code & SSDLC', r: 2.1, h: 0.86, col: 0x0f766e, accent: '#2dd4bf' },
        { label: 'Ethical Hacking', sub: 'Authorized Testing', r: 1.0, h: 1.16, col: 0xb45309, accent: '#fbbf24' },
      ];

      rings.forEach((rg, idx) => {
        const sel = selectedRing === idx;
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(rg.r, rg.r, rg.h, 48),
          createCleanMaterial(rg.col, {
            emissive: sel ? rg.col : 0x000000,
            emissiveIntensity: sel ? 0.32 : 0,
            roughness: 0.52,
          })
        );
        disc.position.y = rg.h / 2;
        disc.userData.pick = { kind: 'ring', index: idx };
        root.add(disc);
      });

      // Physical Security Gate on InfoSec ring
      const gate = createSecurityGate({ color: 0x475569, statusColor: 0x22c55e, scale: 0.78, pick: { kind: 'ring', index: 0 } });
      gate.position.set(-3.75, 0.28, 0.4);
      gate.rotation.y = Math.PI * 0.45;
      root.add(gate);
      const l0 = createCrispLabelSprite('InfoSec', 'Physical + Digital', { accent: '#94a3b8', width: 2.2, pick: { kind: 'ring', index: 0 } });
      l0.position.set(-3.75, 2.35, 0.4);
      root.add(l0);

      // Server Rack + Router on Cybersecurity ring
      const rack = createServerRack({ state: 'healthy', units: 4, scale: 0.68, pick: { kind: 'ring', index: 1 } });
      rack.position.set(2.55, 0.56, 0.55);
      rack.rotation.y = -0.35;
      root.add(rack);
      const router = createRouter({ scale: 0.72, pick: { kind: 'ring', index: 1 } });
      router.position.set(1.9, 0.56, -1.65);
      root.add(router);
      const l1 = createCrispLabelSprite('Cybersecurity', 'Servers & Networks', { accent: '#60a5fa', width: 2.25, pick: { kind: 'ring', index: 1 } });
      l1.position.set(2.55, 2.65, 0.55);
      root.add(l1);

      // Secure Coding Laptop on Software Security ring
      const laptop = createLaptop({ screen: 'code', headline: 'SSDLC', scale: 0.85, pick: { kind: 'ring', index: 2 } });
      laptop.position.set(0, 0.86, 1.48);
      root.add(laptop);
      const l2 = createCrispLabelSprite('Software Sec', 'SQLi / XSS Defense', { accent: '#2dd4bf', width: 2.05, pick: { kind: 'ring', index: 2 } });
      l2.position.set(0, 2.2, 1.55);
      root.add(l2);

      // White-Hat Heraldic Shield on Ethical Hacking center
      const shield = createShieldEmblem({ color: 0xf59e0b, trim: 0xf8fafc, scale: 0.9, pick: { kind: 'ring', index: 3 } });
      shield.position.set(0, 2.05, 0);
      root.add(shield);
      floatObj = shield;
      const l3 = createCrispLabelSprite('Ethical Hacking', 'White Hat Testing', { accent: '#fbbf24', width: 2.2, pick: { kind: 'ring', index: 3 } });
      l3.position.set(0, 3.25, 0);
      root.add(l3);
      return;
    }

    // CIA Triad — Real Hardware Stations + Center Shield
    const shield = createShieldEmblem({
      color: attack === 'none' ? 0x10b981 : 0xdc2626,
      trim: 0xf1f5f9,
      scale: 0.95,
    });
    shield.position.set(0, 2.45, 0.2);
    root.add(shield);
    floatObj = shield;

    const statusLbl = createCrispLabelSprite(
      attack === 'none' ? 'CIA INTACT' : 'BREACH DETECTED',
      attack === 'none' ? 'All 3 Pillars Secure' : `${attack.toUpperCase()} Compromised`,
      {
        bg: attack === 'none' ? '#064e3b' : '#7f1d1d',
        accent: attack === 'none' ? '#34d399' : '#f87171',
        width: 2.6,
      }
    );
    statusLbl.position.set(0, 3.65, 0.2);
    root.add(statusLbl);

    // Confidentiality Station: Chat Laptop + Padlock
    const cPos = new THREE.Vector3(-3.0, 0, 1.5);
    const cHit = attack === 'confidentiality';
    const cLaptop = createLaptop({
      screen: cHit ? 'alert' : 'chat',
      headline: cHit ? 'LEAKED' : 'E2EE CHAT',
      accent: cHit ? 0xef4444 : 0x3b82f6,
      scale: 1.0,
      pick: { kind: 'cia', index: 0 },
    });
    cLaptop.position.copy(cPos);
    cLaptop.rotation.y = 0.55;
    root.add(cLaptop);
    const padlock = createPadlock({
      locked: !cHit,
      color: cHit ? 0xef4444 : 0x2563eb,
      scale: 0.65,
      pick: { kind: 'cia', index: 0 },
    });
    padlock.position.set(cPos.x - 0.85, 0, cPos.z + 0.55);
    root.add(padlock);
    const cLbl = createCrispLabelSprite('Confidentiality', cHit ? 'Eavesdropped!' : 'WhatsApp E2EE', {
      bg: cHit ? '#7f1d1d' : '#1e3a8a',
      accent: cHit ? '#f87171' : '#60a5fa',
      width: 2.25,
      pick: { kind: 'cia', index: 0 },
    });
    cLbl.position.set(cPos.x, 1.85, cPos.z);
    root.add(cLbl);

    // Integrity Station: Bank Transfer Desktop PC ($100 -> $1000!)
    const iPos = new THREE.Vector3(3.0, 0, 1.5);
    const iHit = attack === 'integrity';
    const iPc = createDesktopPC({
      screen: iHit ? 'bankHack' : 'bank',
      headline: iHit ? 'TAMPERED' : 'BANK TXN',
      accent: iHit ? 0xef4444 : 0x10b981,
      scale: 0.92,
      pick: { kind: 'cia', index: 1 },
    });
    iPc.position.copy(iPos);
    iPc.rotation.y = -0.5;
    root.add(iPc);
    const iLbl = createCrispLabelSprite('Integrity', iHit ? '$100 → $1,000!' : 'Verified Transfer', {
      bg: iHit ? '#7f1d1d' : '#064e3b',
      accent: iHit ? '#f87171' : '#34d399',
      width: 2.25,
      pick: { kind: 'cia', index: 1 },
    });
    iLbl.position.set(iPos.x, 1.85, iPos.z);
    root.add(iLbl);

    // Availability Station: 42U Server Rack
    const aPos = new THREE.Vector3(0, 0, -2.55);
    const aHit = attack === 'availability';
    const aRack = createServerRack({
      state: aHit ? 'compromised' : 'healthy',
      units: 5,
      scale: 0.92,
      pick: { kind: 'cia', index: 2 },
    });
    aRack.position.copy(aPos);
    root.add(aRack);
    const aLbl = createCrispLabelSprite('Availability', aHit ? 'DoS OFFLINE!' : '99.9% Uptime', {
      bg: aHit ? '#7f1d1d' : '#78350f',
      accent: aHit ? '#f87171' : '#fbbf24',
      width: 2.25,
      pick: { kind: 'cia', index: 2 },
    });
    aLbl.position.set(aPos.x, 2.75, aPos.z);
    root.add(aLbl);

    // Triangle struts connecting hardware to apex shield
    [
      new THREE.Vector3(cPos.x, 0.7, cPos.z),
      new THREE.Vector3(iPos.x, 0.7, iPos.z),
      new THREE.Vector3(aPos.x, 1.4, aPos.z),
    ].forEach((pt, idx) => {
      const hit =
        (idx === 0 && cHit) || (idx === 1 && iHit) || (idx === 2 && aHit);
      root.add(createRaySegment(pt, new THREE.Vector3(0, 2.25, 0.2), 0.036, hit ? 0xef4444 : 0x38bdf8, 0.65));
    });

    // If attacking, spawn real Hacker Dual-Monitor Rig firing live beam
    if (attack !== 'none') {
      const targetPt = cHit ? cPos.clone().setY(0.6) : iHit ? iPos.clone().setY(0.6) : aPos.clone().setY(1.2);
      const rigPos = cHit
        ? new THREE.Vector3(-4.8, 0, -2.0)
        : iHit
        ? new THREE.Vector3(4.8, 0, -2.0)
        : new THREE.Vector3(3.4, 0, -3.5);
      const rig = createHackerRig({ scale: 0.85, withDish: true });
      rig.position.copy(rigPos);
      rig.lookAt(targetPt.x, 0, targetPt.z);
      root.add(rig);

      beam = createRaySegment(rigPos.clone().setY(0.95), targetPt, 0.065, 0xef4444, 0.9);
      root.add(beam);
    }
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'hierarchy');
    const nr = Number(params.selectedRing ?? 0);
    const na = String(params.ciaAttack ?? 'none');
    if (nm !== mode || nr !== selectedRing || na !== attack) {
      mode = nm;
      selectedRing = nr;
      attack = na;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (floatObj) {
        floatObj.rotation.y = Math.sin(elapsed * 0.9) * 0.35;
      }
      if (beam) {
        (beam.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.45 * Math.sin(elapsed * 8);
      }
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
