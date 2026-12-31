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
  createFirewallAppliance,
  createHackerRig,
  createLaptop,
  createRamModule,
  createServerRack,
} from '../cyberModels';

export const buildCyberLec3Scene: SceneBuilder = (scene, camera, controls, initialParams) => {
  scene.add(createStudioFloor(13));
  const root = new THREE.Group();
  scene.add(root);

  let mode = '';
  let floodType = 'syn';
  let mitigated = false;
  let vulnType = 'buffer';

  const PACKET_COUNT = 26;
  let packetMesh: THREE.InstancedMesh | null = null;
  let packetPhases: number[] = [];
  let zombiePositions: THREE.Vector3[] = [];
  let queueBar: THREE.Mesh | null = null;
  let specLine: THREE.Mesh | null = null;
  let ramChipHit: THREE.Object3D | null = null;
  const dummy = new THREE.Object3D();

  const setView = (view: 'iso' | 'top') => {
    if (view === 'top') {
      camera.position.set(0, 14, 0.3);
    } else {
      camera.position.set(0.4, 5.8, 10.2);
    }
    controls.target.set(0, 1.0, 0);
    controls.update();
  };
  setView('iso');

  const rebuild = () => {
    clearGroup(root);
    packetMesh = null;
    queueBar = null;
    specLine = null;
    ramChipHit = null;
    zombiePositions = [];

    if (mode === 'ddos') {
      // Real Hacker Rig + C2 Server Rack
      const rig = createHackerRig({ scale: 0.78, withDish: true });
      rig.position.set(-4.6, 0, 0);
      rig.rotation.y = Math.PI / 2;
      root.add(rig);
      const hLbl = createCrispLabelSprite('Botmaster', 'Attacker Rig', { bg: '#7f1d1d', accent: '#f87171', width: 1.75 });
      hLbl.position.set(-4.6, 1.85, 0);
      root.add(hLbl);

      const c2 = createServerRack({ state: 'compromised', units: 4, scale: 0.75 });
      c2.position.set(-2.65, 0, 0);
      c2.rotation.y = Math.PI / 2;
      root.add(c2);
      const c2Lbl = createCrispLabelSprite('C2 Server', 'Command & Control', { bg: '#581c87', accent: '#c084fc', width: 2.0 });
      c2Lbl.position.set(-2.65, 2.25, 0);
      root.add(c2Lbl);
      root.add(createRaySegment(new THREE.Vector3(-4.0, 0.65, 0), new THREE.Vector3(-3.0, 0.65, 0), 0.03, 0xef4444, 0.8));

      // 8 Real Zombie Laptops arranged in Botnet formation
      for (let i = 0; i < 8; i++) {
        const row = i % 4;
        const col = Math.floor(i / 4);
        const x = -0.8 + col * 1.35;
        const z = (row - 1.5) * 1.65;
        const bot = createLaptop({ screen: 'terminal', headline: 'BOT', accent: 0xf97316, scale: 0.58 });
        bot.position.set(x, 0, z);
        bot.rotation.y = Math.PI / 2;
        root.add(bot);
        const zp = new THREE.Vector3(x, 0.45, z);
        zombiePositions.push(zp);
        root.add(createRaySegment(new THREE.Vector3(-2.4, 0.75, 0), zp, 0.015, 0xa855f7, 0.45));
      }
      const zLbl = createCrispLabelSprite('Botnet Zombies', 'Infected Endpoints', { accent: '#fb923c', width: 2.15 });
      zLbl.position.set(-0.1, 1.85, 0);
      root.add(zLbl);

      // Mitigation Brick+Shield Firewall Appliance
      if (mitigated) {
        const fw = createFirewallAppliance({ scale: 1.25 });
        fw.position.set(2.0, 0, 0);
        fw.rotation.y = Math.PI / 2;
        root.add(fw);
        const fLbl = createCrispLabelSprite('DDoS Firewall', 'SYN Filter Active', { bg: '#064e3b', accent: '#34d399', width: 2.1 });
        fLbl.position.set(2.0, 2.35, 0);
        root.add(fLbl);
      }

      // Real Target 42U Server Rack
      const target = createServerRack({ state: mitigated ? 'healthy' : 'stressed', units: 5, scale: 1.0 });
      target.position.set(3.85, 0, 0);
      target.rotation.y = -Math.PI / 2;
      root.add(target);
      const tLbl = createCrispLabelSprite(
        'Target Server',
        `${floodType.toUpperCase()} Flood ${mitigated ? '(Protected)' : '(OVERLOAD!)'}`,
        { bg: mitigated ? '#064e3b' : '#7f1d1d', accent: mitigated ? '#34d399' : '#f87171', width: 2.35 }
      );
      tLbl.position.set(3.85, 2.95, 0);
      root.add(tLbl);

      // SYN Queue Gauge Bar
      queueBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 2.1, 0.42),
        createCleanMaterial(mitigated ? 0x22c55e : 0xef4444, {
          emissive: mitigated ? 0x15803d : 0x991b1b,
          emissiveIntensity: 0.35,
        })
      );
      queueBar.position.set(4.9, 1.05, 0);
      root.add(queueBar);
      const qLbl = createCrispLabelSprite(floodType === 'syn' ? 'SYN Queue' : 'CPU Load', mitigated ? 'Normal' : '100% Full', { width: 1.6 });
      qLbl.position.set(4.9, 2.45, 0);
      root.add(qLbl);

      const pCol = floodType === 'syn' ? 0xef4444 : floodType === 'http' ? 0xf59e0b : floodType === 'udp' ? 0x38bdf8 : 0xa855f7;
      packetMesh = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        createCleanMaterial(pCol, { emissive: pCol, emissiveIntensity: 0.55 }),
        PACKET_COUNT
      );
      packetPhases = Array.from({ length: PACKET_COUNT }, (_, i) => i / PACKET_COUNT);
      root.add(packetMesh);
      return;
    }

    // Hardware & Software Vulnerabilities with Real RAM/CPU/Laptop Models
    if (vulnType === 'buffer' || vulnType === 'rowhammer') {
      const ram = createRamModule({ highlightIdx: vulnType === 'rowhammer' ? 4 : 7, scale: 1.65 });
      ram.position.set(0, 0.2, 0);
      root.add(ram);
      ramChipHit = ram.getObjectByName(vulnType === 'rowhammer' ? 'chip-4' : 'chip-7') ?? null;

      const title = createCrispLabelSprite(
        vulnType === 'rowhammer' ? 'Rowhammer (RAM)' : 'Buffer Overflow',
        vulnType === 'rowhammer' ? 'Neighbor Capacitor Bit-Flip' : 'Overwrites Return Address',
        { bg: '#7f1d1d', accent: '#f87171', width: 2.95 }
      );
      title.position.set(0, 2.65, 0);
      root.add(title);
      return;
    }

    if (vulnType === 'meltdown') {
      const userPc = createLaptop({ screen: 'terminal', headline: 'USER APP', accent: 0x3b82f6, scale: 1.0 });
      userPc.position.set(-2.7, 0, 0);
      userPc.rotation.y = 0.35;
      root.add(userPc);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.0, 2.5), createCleanMaterial(0xf59e0b, { opacity: 0.48 }));
      wall.position.set(0, 1.0, 0);
      root.add(wall);
      const kernelCpu = createCpuChip({ accent: 0xef4444, scale: 1.25 });
      kernelCpu.position.set(2.5, 0.45, 0);
      root.add(kernelCpu);
      specLine = createRaySegment(new THREE.Vector3(-2.1, 0.8, 0), new THREE.Vector3(2.3, 0.8, 0), 0.065, 0xef4444, 0.9);
      root.add(specLine);

      const uLbl = createCrispLabelSprite('User Space', 'Unprivileged App', { accent: '#60a5fa', width: 2.0 });
      uLbl.position.set(-2.7, 1.85, 0);
      root.add(uLbl);
      const kLbl = createCrispLabelSprite('Kernel Memory', 'Meltdown Reads Secrets', { bg: '#7f1d1d', accent: '#f87171', width: 2.3 });
      kLbl.position.set(2.5, 1.85, 0);
      root.add(kLbl);
      return;
    }

    // Spectre CPU speculative branch leak
    const cpu = createCpuChip({ accent: 0x38bdf8, scale: 1.5 });
    cpu.position.set(-2.4, 0.3, 0);
    root.add(cpu);
    const valid = createRaySegment(new THREE.Vector3(-1.4, 0.65, 0), new THREE.Vector3(2.8, 0.65, -1.6), 0.06, 0x22c55e, 0.9);
    specLine = createRaySegment(new THREE.Vector3(-1.4, 0.65, 0), new THREE.Vector3(2.8, 0.65, 1.6), 0.065, 0xef4444, 0.9);
    root.add(valid, specLine);
    const okLbl = createCrispLabelSprite('Committed Path', 'Authorized Branch', { bg: '#064e3b', accent: '#34d399', width: 2.15 });
    okLbl.position.set(2.8, 1.55, -1.6);
    root.add(okLbl);
    const spLbl = createCrispLabelSprite('Speculative Leak', 'Spectre Cache Side-Channel', { bg: '#7f1d1d', accent: '#f87171', width: 2.5 });
    spLbl.position.set(2.8, 1.55, 1.6);
    root.add(spLbl);
  };

  const apply = (params: Record<string, unknown>) => {
    const nm = String(params.mode ?? 'ddos');
    const nf = String(params.floodType ?? 'syn');
    const nmit = Boolean(params.mitigated ?? false);
    const nv = String(params.vulnType ?? 'buffer');
    if (nm !== mode || nf !== floodType || nmit !== mitigated || nv !== vulnType) {
      mode = nm;
      floodType = nf;
      mitigated = nmit;
      vulnType = nv;
      rebuild();
    }
  };

  apply(initialParams);

  return {
    update: apply,
    animate: (elapsed, dt) => {
      if (mode === 'ddos' && packetMesh && zombiePositions.length > 0) {
        const endX = mitigated ? 1.75 : 3.35;
        for (let i = 0; i < PACKET_COUNT; i++) {
          packetPhases[i] = (packetPhases[i] + dt * (floodType === 'udp' ? 1.4 : 0.95)) % 1;
          const p = packetPhases[i];
          const src = zombiePositions[i % zombiePositions.length];
          dummy.position.set(
            src.x + (endX - src.x) * p,
            0.5 + Math.sin(p * Math.PI) * 0.45,
            src.z * (1 - p)
          );
          dummy.scale.setScalar(mitigated && p > 0.88 ? 0.2 : 1);
          dummy.updateMatrix();
          packetMesh.setMatrixAt(i, dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;

        if (queueBar) {
          const fill = mitigated ? 0.22 + 0.04 * Math.sin(elapsed * 2) : 0.86 + 0.12 * Math.sin(elapsed * 5);
          queueBar.scale.y = fill;
          queueBar.position.y = 1.05 * fill;
        }
      }
      if (specLine) {
        (specLine.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.45 * Math.sin(elapsed * 6);
      }
      if (ramChipHit) {
        const mat = (ramChipHit as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.25 + 0.55 * Math.abs(Math.sin(elapsed * 4.5));
      }
    },
    resetCamera: () => setView('iso'),
    setCameraView: setView,
  };
};
