import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAK74 } from './generators/ak74.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const LOCAL_OUT_DIR = path.join(__dirname, 'out');
const UNITY_WEAPONS_DIR = 'C:\\Users\\kubas\\My project\\Assets\\Weapons';

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function serializeModelForPreview(model, stats) {
  const parts = {};
  for (const [partName, part] of model.parts.entries()) {
    const byMat = {};
    for (const tri of part.tris) {
      if (!byMat[tri.mat]) byMat[tri.mat] = [];
      const arr = byMat[tri.mat];
      for (const p of tri.v) {
        arr.push(
          Number(p[0].toFixed(5)),
          Number(p[1].toFixed(5)),
          Number(p[2].toFixed(5))
        );
      }
    }
    parts[partName] = {
      triCount: part.tris.length,
      batches: byMat,
    };
  }
  return {
    name: model.name,
    stats,
    materials: model.materials,
    parts,
  };
}

function buildPreviewHTML(weaponPayloads) {
  const jsonText = JSON.stringify(weaponPayloads);
  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>1v1 Tactical CQB — Weapon 3D Studio Preview</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #050608;
      color: #e2e8f0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      height: 100vh;
      overflow: hidden;
      display: grid;
      grid-template-columns: 300px 1fr;
    }
    aside {
      background: #0c0f14;
      border-right: 1px solid #1e2530;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
    }
    .brand {
      border-bottom: 1px solid #1e2530;
      padding-bottom: 8px;
    }
    .brand h1 {
      font-size: 14px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #94a3b8;
      font-weight: 700;
    }
    .brand .title {
      font-size: 22px;
      font-weight: 800;
      color: #f8fafc;
      margin-top: 2px;
    }
    .section-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #64748b;
      margin-bottom: 8px;
    }
    .btn-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 6px;
    }
    button {
      background: #141923;
      color: #cbd5e1;
      border: 1px solid #232c3b;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
    }
    button:hover {
      background: #1c2432;
      border-color: #38bdf8;
      color: #ffffff;
    }
    button.active {
      background: #0e293d;
      border-color: #38bdf8;
      color: #7dd3fc;
    }
    .stat-box {
      background: #090b0f;
      border: 1px solid #1e2530;
      border-radius: 8px;
      padding: 10px 12px;
      display: grid;
      gap: 6px;
      font-size: 12px;
    }
    .stat-row {
      display: flex;
      justify-content: space-between;
      color: #94a3b8;
    }
    .stat-row strong {
      color: #f1f5f9;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    .slider-row {
      display: grid;
      gap: 6px;
      font-size: 12px;
      color: #cbd5e1;
    }
    input[type="range"] {
      width: 100%;
      accent-color: #38bdf8;
    }
    .part-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      background: #121720;
      border: 1px solid #1e2530;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
    }
    .part-item.muted {
      opacity: 0.45;
    }
    .part-tris {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: #64748b;
    }
    main {
      position: relative;
      width: 100%;
      height: 100%;
      background: radial-gradient(circle at 50% 45%, #11151d 0%, #030406 75%);
    }
    #viewport {
      width: 100%;
      height: 100%;
      display: block;
    }
    .overlay-top {
      position: absolute;
      top: 20px;
      left: 28px;
      pointer-events: none;
    }
    .overlay-top .weapon-name {
      font-size: 54px;
      font-weight: 300;
      letter-spacing: 0.04em;
      color: rgba(226, 232, 240, 0.72);
      line-height: 1;
    }
    .overlay-bottom-right {
      position: absolute;
      bottom: 24px;
      right: 28px;
      text-align: right;
      border-right: 2px solid rgba(226, 232, 240, 0.7);
      padding-right: 16px;
      pointer-events: none;
    }
    .overlay-bottom-right .big-stat {
      font-size: 26px;
      font-weight: 400;
      color: rgba(248, 250, 252, 0.85);
      line-height: 1.35;
    }
    .overlay-hint {
      position: absolute;
      bottom: 20px;
      left: 28px;
      font-size: 12px;
      color: #64748b;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <aside>
    <div class="brand">
      <h1>1v1 Tactical CQB // Waiting Assets</h1>
      <div class="title" id="sidebarTitle">AK74</div>
    </div>

    <div>
      <div class="section-label">Modele Broni</div>
      <div class="btn-grid" id="weaponSelector"></div>
    </div>

    <div>
      <div class="section-label">Kamera</div>
      <div class="btn-grid">
        <button id="camRef" class="active">Profil Referencyjny (1:1)</button>
        <button id="camCqb">Widok Gry 80° CQB</button>
        <button id="camIso">3/4 Izometria</button>
        <button id="camLeft">Druga Strona (+X)</button>
      </div>
    </div>

    <div>
      <div class="section-label">Inspekcja Części (Parts)</div>
      <div class="slider-row" style="margin-bottom: 10px;">
        <div style="display:flex;justify-content:space-between;">
          <span>Rozstrzał części (Explode)</span>
          <strong id="explodePct">0%</strong>
        </div>
        <input id="explodeSlider" type="range" min="0" max="100" value="0" />
      </div>
      <div class="btn-grid" id="partsList"></div>
    </div>

    <div>
      <div class="section-label">Opcje Widoku</div>
      <div class="btn-grid">
        <button id="toggleWire">Siatka Wireframe: OFF</button>
        <button id="toggleGrid">Siatka Podłoża: OFF</button>
        <button id="toggleSpin">Auto-Obrót: OFF</button>
      </div>
    </div>

    <div class="stat-box" id="statsBox"></div>
  </aside>

  <main>
    <canvas id="viewport"></canvas>
    <div class="overlay-top">
      <div class="weapon-name" id="overlayName">AK74</div>
    </div>
    <div class="overlay-bottom-right">
      <div class="big-stat" id="overlayParts">4 Parts</div>
      <div class="big-stat" id="overlayTris">0 triangles</div>
    </div>
    <div class="overlay-hint">LPM: obrót 360° • PPM: przesuw • Scroll: zoom • Plik waiting asset: Assets/Weapons/</div>
  </main>

  <script id="weapon-data" type="application/json">${jsonText}</script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js"></script>
  <script>
    const WEAPONS = JSON.parse(document.getElementById('weapon-data').textContent);
    const canvas = document.getElementById('viewport');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    // Studio 3-point lighting tuned to reveal dark low-poly facets cleanly
    const amb = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(amb);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(-2.2, 2.6, 1.8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    fillLight.position.set(2.4, 1.0, -1.5);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.85);
    rimLight.position.set(-0.6, 3.0, -2.5);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(2.0, 20, 0x334155, 0x1e293b);
    grid.position.y = -0.26;
    grid.visible = false;
    scene.add(grid);

    const EXPLODE_VECTORS = {
      Magazine: new THREE.Vector3(0, -0.14, 0.08),
      BoltCarrier: new THREE.Vector3(-0.02, 0.03, -0.09),
      FireSelector: new THREE.Vector3(-0.08, 0.0, 0.0),
      Stock: new THREE.Vector3(0, 0, -0.14),
      Slide: new THREE.Vector3(0, 0.05, 0),
      Foregrip: new THREE.Vector3(0, -0.10, 0),
      Pump: new THREE.Vector3(0, -0.06, 0.08),
      Trigger: new THREE.Vector3(0, -0.06, 0),
    };

    let currentRoot = null;
    let partGroups = [];
    let wireframe = false;
    let autoSpin = false;
    let currentWeapon = WEAPONS[0];

    function getExplodeVec(partName) {
      for (const [key, vec] of Object.entries(EXPLODE_VECTORS)) {
        if (partName.includes(key)) return vec;
      }
      return new THREE.Vector3(0, 0, 0);
    }

    function loadWeapon(w) {
      currentWeapon = w;
      if (currentRoot) scene.remove(currentRoot);
      currentRoot = new THREE.Group();
      partGroups = [];

      const matMap = {};
      for (const [mName, m] of Object.entries(w.materials)) {
        const col = new THREE.Color().setRGB(m.kd[0], m.kd[1], m.kd[2]).convertSRGBToLinear();
        matMap[mName] = new THREE.MeshStandardMaterial({
          color: col,
          roughness: m.roughness ?? 0.55,
          metalness: m.metalness ?? 0.35,
          flatShading: true,
          wireframe,
        });
      }

      const partsList = document.getElementById('partsList');
      partsList.innerHTML = '';

      for (const [pName, pData] of Object.entries(w.parts)) {
        const pGroup = new THREE.Group();
        pGroup.name = pName;
        const basePos = new THREE.Vector3();
        const expVec = getExplodeVec(pName);

        for (const [mName, coords] of Object.entries(pData.batches)) {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
          geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, matMap[mName]);
          pGroup.add(mesh);
        }

        currentRoot.add(pGroup);
        partGroups.push({ name: pName, group: pGroup, basePos, expVec });

        const item = document.createElement('div');
        item.className = 'part-item';
        item.innerHTML = '<span>' + pName + '</span><span class="part-tris">' + pData.triCount + ' tris</span>';
        item.onclick = () => {
          pGroup.visible = !pGroup.visible;
          item.classList.toggle('muted', !pGroup.visible);
        };
        partsList.appendChild(item);
      }

      // Center weapon bounds at world origin for camera orbit
      const box = new THREE.Box3().setFromObject(currentRoot);
      const center = box.getCenter(new THREE.Vector3());
      currentRoot.position.sub(center);
      scene.add(currentRoot);

      document.getElementById('sidebarTitle').textContent = w.name;
      document.getElementById('overlayName').textContent = w.name;
      document.getElementById('overlayParts').textContent = w.stats.partCount + ' Parts';
      document.getElementById('overlayTris').textContent = w.stats.triangleCount + ' triangles';

      const [dx, dy, dz] = w.stats.dimensions.map((v) => (v * 100).toFixed(1));
      document.getElementById('statsBox').innerHTML =
        '<div class="stat-row"><span>Długość (Z):</span><strong>' + dz + ' cm</strong></div>' +
        '<div class="stat-row"><span>Wysokość (Y):</span><strong>' + dy + ' cm</strong></div>' +
        '<div class="stat-row"><span>Szerokość (X):</span><strong>' + dx + ' cm</strong></div>' +
        '<div class="stat-row"><span>Degenerowane trójkąty:</span><strong>' + w.stats.degenerateCount + '</strong></div>';

      setCameraPreset('ref');
    }

    function setCameraPreset(mode) {
      document.querySelectorAll('#camRef,#camCqb,#camIso,#camLeft').forEach((b) => b.classList.remove('active'));
      const d = Math.max(...currentWeapon.stats.dimensions) * 1.45;
      controls.target.set(0, 0, 0);
      if (mode === 'ref') {
        document.getElementById('camRef').classList.add('active');
        camera.position.set(-d * 1.15, d * 0.10, d * 0.08);
      } else if (mode === 'cqb') {
        document.getElementById('camCqb').classList.add('active');
        const pitchRad = (80 * Math.PI) / 180;
        camera.position.set(0, d * Math.sin(pitchRad), -d * Math.cos(pitchRad));
      } else if (mode === 'iso') {
        document.getElementById('camIso').classList.add('active');
        camera.position.set(-d * 0.85, d * 0.52, d * 0.75);
      } else if (mode === 'left') {
        document.getElementById('camLeft').classList.add('active');
        camera.position.set(d * 1.15, d * 0.12, d * 0.08);
      }
      controls.update();
    }

    document.getElementById('camRef').onclick = () => setCameraPreset('ref');
    document.getElementById('camCqb').onclick = () => setCameraPreset('cqb');
    document.getElementById('camIso').onclick = () => setCameraPreset('iso');
    document.getElementById('camLeft').onclick = () => setCameraPreset('left');

    document.getElementById('explodeSlider').oninput = (e) => {
      const f = Number(e.target.value) / 100;
      document.getElementById('explodePct').textContent = e.target.value + '%';
      for (const p of partGroups) {
        p.group.position.copy(p.basePos).addScaledVector(p.expVec, f);
      }
    };

    document.getElementById('toggleWire').onclick = (e) => {
      wireframe = !wireframe;
      e.target.textContent = 'Siatka Wireframe: ' + (wireframe ? 'ON' : 'OFF');
      e.target.classList.toggle('active', wireframe);
      if (currentRoot) {
        currentRoot.traverse((o) => {
          if (o.isMesh) o.material.wireframe = wireframe;
        });
      }
    };

    document.getElementById('toggleGrid').onclick = (e) => {
      grid.visible = !grid.visible;
      e.target.textContent = 'Siatka Podłoża: ' + (grid.visible ? 'ON' : 'OFF');
      e.target.classList.toggle('active', grid.visible);
    };

    document.getElementById('toggleSpin').onclick = (e) => {
      autoSpin = !autoSpin;
      e.target.textContent = 'Auto-Obrót: ' + (autoSpin ? 'ON' : 'OFF');
      e.target.classList.toggle('active', autoSpin);
    };

    const wsEl = document.getElementById('weaponSelector');
    WEAPONS.forEach((w, idx) => {
      const btn = document.createElement('button');
      btn.textContent = w.name + ' (' + w.stats.partCount + ' Parts)';
      if (idx === 0) btn.classList.add('active');
      btn.onclick = () => {
        wsEl.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        loadWeapon(w);
      };
      wsEl.appendChild(btn);
    });

    function resize() {
      const rect = renderer.domElement.parentElement.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / Math.max(1, rect.height);
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();
    loadWeapon(WEAPONS[0]);

    function animate() {
      requestAnimationFrame(animate);
      if (autoSpin && currentRoot) currentRoot.rotation.y += 0.008;
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>
`;
}

function main() {
  const models = [buildAK74()];
  const previewPayloads = [];

  for (const model of models) {
    const stats = model.validate();
    const objContent = model.toOBJ(`${model.name}.mtl`);
    const mtlContent = model.toMTL();

    for (const baseDir of [LOCAL_OUT_DIR, UNITY_WEAPONS_DIR]) {
      const targetDir = path.join(baseDir, model.name);
      ensureDir(targetDir);
      fs.writeFileSync(path.join(targetDir, `${model.name}.obj`), objContent, 'utf8');
      fs.writeFileSync(path.join(targetDir, `${model.name}.mtl`), mtlContent, 'utf8');
    }

    previewPayloads.push(serializeModelForPreview(model, stats));
    console.log(
      `[OK] ${model.name}: ${stats.partCount} Parts (${stats.partNames.join(', ')}), ` +
        `${stats.triangleCount} tris, ${stats.degenerateCount} degen, ` +
        `dims ${(stats.dimensions[2] * 100).toFixed(1)}x${(stats.dimensions[1] * 100).toFixed(1)}x${(stats.dimensions[0] * 100).toFixed(1)} cm`
    );
  }

  const previewPath = path.join(REPO_ROOT, 'weapons_preview.html');
  fs.writeFileSync(previewPath, buildPreviewHTML(previewPayloads), 'utf8');
  console.log(`[OK] Updated preview: ${previewPath}`);
}

main();
