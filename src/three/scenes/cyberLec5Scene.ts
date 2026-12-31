import * as THREE from 'three';
import type { SceneBuilder } from '../../components/ThreeViewport';
import {
  clearGroup,
  createCleanMaterial,
  createCurveTube,
  createStudioFloor,
} from '../sceneUtils';
import {
  createCloudCanopy,
  createCrispLabelSprite,
  createDesktopPC,
  createFirewallAppliance,
  createLaptop,
  createPacketEnvelope,
  createPadlock,
  createServerRack,
} from '../cyberModels';
import { evaluateZpfPacket, type FirewallZone, type ZpfAction } from '../../math/cyberSim';

export const buildCyberLec5Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let depthStyle = 'onion';
  let peelCount = 0;
  let srcZone: FirewallZone = 'private';
  let dstZone: FirewallZone = 'public';
  let zpfAction: ZpfAction = 'inspect';
  let port = 443;

  let outPacket: THREE.Group | null = null;
  let retPacket: THREE.Group | null = null;
  let outCurve: THREE.QuadraticBezierCurve3 | null = null;
  let retCurve: THREE.QuadraticBezierCurve3 | null = null;

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0.5, 5.6, 9.8);
    }
    controls.target.set(0, 0.9, 0);
    controls.update();
  };
  setView('iso');

  const zoneCoords: Record<FirewallZone, THREE.Vector3> = {
    private: new THREE.Vector3(-3.8, 0, 0.4),
    dmz: new THREE.Vector3(0, 0, -2.9),
    public: new THREE.Vector3(3.8, 0, 0.4),
  };

  const rebuild = () => {
    clearGroup(root);
    outPacket = null;
    retPacket = null;
    outCurve = null;
    retCurve = null;

    if (mode === 'onion') {
      // Golden Protected Data Vault Padlock at the heart
      const vault = createPadlock({ locked: true, color: 0xf59e0b, scale: 1.05 });
      vault.position.set(0, 0.25, 0);
      root.add(vault);

      const layers = [
        { name: 'IAM / Endpoint', r: 1.3, col: 0x10b981 },
        { name: 'IPS / App Sec', r: 1.95, col: 0x2563eb },
        { name: 'Firewall', r: 2.6, col: 0x4f46e5 },
        { name: 'Edge Router', r: 3.25, col: 0x475569 },
      ];

      layers.forEach((ly, idx) => {
        const peeled = layers.length - 1 - idx < peelCount;
        if (peeled) return;
        if (depthStyle === 'onion') {
          const dome = new THREE.Mesh(
            new THREE.CylinderGeometry(ly.r, ly.r, 0.4 + (3 - idx) * 0.22, 42, 1, false, 0, Math.PI * 1.35),
            createCleanMaterial(ly.col, { opacity: 0.9 })
          );
          dome.position.y = (0.4 + (3 - idx) * 0.22) / 2;
          dome.rotation.y = Math.PI * 0.3;
          root.add(dome);
        } else {
          for (let p = 0; p < 6; p++) {
            const ang = (p / 6) * Math.PI * 2 + idx * 0.3;
            const leaf = new THREE.Mesh(
              new THREE.SphereGeometry(0.65, 14, 10),
              createCleanMaterial(ly.col, { roughness: 0.55 })
            );
            leaf.scale.set(0.95, 1.55, 0.25);
            leaf.position.set(Math.cos(ang) * ly.r * 0.85, 0.85, Math.sin(ang) * ly.r * 0.85);
            leaf.rotation.y = -ang + Math.PI / 2;
            leaf.rotation.x = 0.28;
            root.add(leaf);
          }
        }
      });

      const title = createCrispLabelSprite(
        depthStyle === 'onion' ? 'Security Onion' : 'Security Artichoke',
        peelCount > 0 ? `Stripped ${peelCount} Layer(s)` : 'All Defense Layers Intact',
        { bg: depthStyle === 'onion' ? '#1e3a8a' : '#7c2d12', accent: depthStyle === 'onion' ? '#60a5fa' : '#fb923c', width: 2.9 }
      );
      title.position.set(0, 3.05, 0);
      root.add(title);
      return;
    }

    // Real Brick-Wall + Shield Firewall connecting Private LAN / DMZ / Public Cloud
    const fw = createFirewallAppliance({ scale: 1.25 });
    fw.position.set(0, 0, 0.2);
    root.add(fw);
    const fwLbl = createCrispLabelSprite('ZPF Firewall', 'Zone Policy Core', { bg: '#7c2d12', accent: '#fb923c', width: 2.1 });
    fwLbl.position.set(0, 2.45, 0.2);
    root.add(fwLbl);

    // Private Zone: Internal Desktop PC
    const privPc = createDesktopPC({ screen: 'normal', headline: 'LAN PC', accent: 0x10b981, scale: 0.92, pick: { kind: 'zone', index: 0 } });
    privPc.position.copy(zoneCoords.private);
    privPc.rotation.y = 0.55;
    root.add(privPc);
    const pLbl = createCrispLabelSprite('PRIVATE (LAN)', 'Trusted Internal PC', { bg: '#064e3b', accent: '#34d399', width: 2.15, pick: { kind: 'zone', index: 0 } });
    pLbl.position.set(zoneCoords.private.x, 1.85, zoneCoords.private.z);
    root.add(pLbl);

    // DMZ Zone: Public-Facing Web/DNS Server Rack
    const dmzRack = createServerRack({ state: 'healthy', units: 4, scale: 0.85, pick: { kind: 'zone', index: 1 } });
    dmzRack.position.copy(zoneCoords.dmz);
    root.add(dmzRack);
    const dLbl = createCrispLabelSprite('DMZ Zone', 'Web / DNS / Mail', { bg: '#1e3a8a', accent: '#60a5fa', width: 2.05, pick: { kind: 'zone', index: 1 } });
    dLbl.position.set(zoneCoords.dmz.x, 2.55, zoneCoords.dmz.z);
    root.add(dLbl);

    // Public Zone: Sculpted 3D Cloud + External Laptop
    const cloud = createCloudCanopy({ scale: 1.05 });
    cloud.position.set(zoneCoords.public.x, 1.4, zoneCoords.public.z - 0.25);
    root.add(cloud);
    const extLap = createLaptop({ screen: 'alert', headline: 'INTERNET', accent: 0xef4444, scale: 0.85, pick: { kind: 'zone', index: 2 } });
    extLap.position.set(zoneCoords.public.x, 0, zoneCoords.public.z + 0.35);
    extLap.rotation.y = -0.55;
    root.add(extLap);
    const pubLbl = createCrispLabelSprite('PUBLIC (Internet)', 'Untrusted External', { bg: '#7f1d1d', accent: '#f87171', width: 2.25, pick: { kind: 'zone', index: 2 } });
    pubLbl.position.set(zoneCoords.public.x, 2.55, zoneCoords.public.z);
    root.add(pubLbl);

    const res = evaluateZpfPacket(srcZone, dstZone, zpfAction, port);
    const p1 = zoneCoords[srcZone].clone().setY(0.95);
    const p2 = zoneCoords[dstZone].clone().setY(0.95);

    if (srcZone === dstZone) {
      outCurve = new THREE.QuadraticBezierCurve3(p1.clone().add(new THREE.Vector3(-0.6, 0, 0)), p1.clone().add(new THREE.Vector3(0, 1.15, 0.5)), p1.clone().add(new THREE.Vector3(0.6, 0, 0)));
      root.add(createCurveTube(outCurve.v0, outCurve.v1, outCurve.v2, 0x22c55e, 0.038));
    } else {
      const endOut = res.allowedOutbound ? p2 : new THREE.Vector3(0, 0.95, 0.2);
      outCurve = new THREE.QuadraticBezierCurve3(p1, new THREE.Vector3((p1.x + endOut.x) / 2, 2.2, (p1.z + endOut.z) / 2), endOut);
      root.add(createCurveTube(outCurve.v0, outCurve.v1, outCurve.v2, res.allowedOutbound ? 0x22c55e : 0xef4444, 0.042));

      if (res.allowedReturn) {
        retCurve = new THREE.QuadraticBezierCurve3(p2, new THREE.Vector3((p1.x + p2.x) / 2, 1.1, (p1.z + p2.z) / 2 + 0.6), p1);
        root.add(createCurveTube(retCurve.v0, retCurve.v1, retCurve.v2, 0x38bdf8, 0.036));
      }
    }

    outPacket = createPacketEnvelope({ color: res.allowedOutbound ? 0x22c55e : 0xef4444, encrypted: port === 443, scale: 1.0 });
    root.add(outPacket);
    if (retCurve) {
      retPacket = createPacketEnvelope({ color: 0x38bdf8, encrypted: true, scale: 0.95 });
      root.add(retPacket);
    }

    const badge = createCrispLabelSprite(
      res.allowedOutbound ? (res.allowedReturn ? 'ALLOW + RETURN' : 'PASS (One-Way)') : 'DROP / BLOCKED',
      `${srcZone.toUpperCase()} → ${dstZone.toUpperCase()} :${port}`,
      {
        bg: res.allowedOutbound ? (res.allowedReturn ? '#064e3b' : '#78350f') : '#7f1d1d',
        accent: res.allowedOutbound ? (res.allowedReturn ? '#34d399' : '#fbbf24') : '#f87171',
        width: 2.95,
      }
    );
    badge.position.set(0, 3.35, 0);
    root.add(badge);
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'onion');
    const nd = String(params.depthStyle ?? 'onion');
    const np = Number(params.peelCount ?? 0);
    const ns = (params.srcZone ?? 'private') as FirewallZone;
    const ndst = (params.dstZone ?? 'public') as FirewallZone;
    const na = (params.zpfAction ?? 'inspect') as ZpfAction;
    const nport = Number(params.port ?? 443);
    if (nm !== mode || nd !== depthStyle || np !== peelCount || ns !== srcZone || ndst !== dstZone || na !== zpfAction || nport !== port) {
      mode = nm;
      depthStyle = nd;
      peelCount = np;
      srcZone = ns;
      dstZone = ndst;
      zpfAction = na;
      port = nport;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed) => {
      if (outPacket && outCurve) {
        outPacket.position.copy(outCurve.getPoint((elapsed * 0.56) % 1));
      }
      if (retPacket && retCurve) {
        retPacket.position.copy(retCurve.getPoint((elapsed * 0.56 + 0.5) % 1));
      }
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
