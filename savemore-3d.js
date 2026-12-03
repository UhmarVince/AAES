(function () {
    const container = document.getElementById('savemore-3d-container');
    if (!container || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 460;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 500);
    camera.position.set(36, 22, 40);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.85;
    controls.minDistance = 18;
    controls.maxDistance = 85;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 3.5, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.75);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
    dirLight.position.set(28, 45, 25);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x38a9ff, 0.55);
    rimLight.position.set(-30, 18, -25);
    scene.add(rimLight);

    // Subtle engineering grid
    const grid = new THREE.GridHelper(64, 32, 0x38a9ff, 0x1e293b);
    grid.position.y = -0.75;
    grid.material.opacity = 0.35;
    grid.material.transparent = true;
    scene.add(grid);

    // Materials
    const footingMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.1 });
    const slabMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.7,
        metalness: 0.2,
        transparent: true,
        opacity: 0.82
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.78 });
    const accentSteelMat = new THREE.MeshStandardMaterial({ color: 0x38a9ff, roughness: 0.3, metalness: 0.75 });
    const braceMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.7 });

    const structureGroup = new THREE.Group();
    scene.add(structureGroup);

    function addBox(w, h, d, x, y, z, mat) {
        const geo = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        structureGroup.add(mesh);
        return mesh;
    }

    function addBeamBetween(p1, p2, thickness, mat) {
        const start = new THREE.Vector3(...p1);
        const end = new THREE.Vector3(...p2);
        const dir = new THREE.Vector3().subVectors(end, start);
        const len = dir.length();
        const geo = new THREE.BoxGeometry(thickness, thickness, len);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(start).add(end).multiplyScalar(0.5);
        mesh.lookAt(end);
        mesh.castShadow = true;
        structureGroup.add(mesh);
        return mesh;
    }

    // Savemore structural dimensions (normalized units)
    const baysX = 7;
    const baySpacingX = 4.2;
    const totalLenX = baysX * baySpacingX; // 29.4
    const startX = -totalLenX / 2;

    const spanZ = 16; // main retail width
    const zFront = spanZ / 2;
    const zBack = -spanZ / 2;
    const zMid = 0;

    const eaveH = 5.0;
    const ridgeH = 6.8;

    // Ground slab
    addBox(totalLenX + 2.2, 0.28, spanZ + 2.2, 0, 0, 0, slabMat);

    // Footings, pedestals, and main retail portal frames
    for (let i = 0; i <= baysX; i++) {
        const x = startX + i * baySpacingX;
        const isMezzanineZone = i >= 4;

        // Front & back columns + footings
        [zFront, zBack].forEach((z) => {
            addBox(1.8, 0.45, 1.8, x, -0.55, z, footingMat);
            addBox(0.45, 0.55, 0.45, x, -0.15, z, footingMat);
            const colH = (isMezzanineZone && z === zBack) ? 8.8 : eaveH;
            addBox(0.32, colH, 0.32, x, colH / 2, z, steelMat);
        });

        // Gable rafters for main retail bay
        addBeamBetween([x, eaveH, zFront], [x, ridgeH, zMid], 0.24, accentSteelMat);
        addBeamBetween([x, ridgeH, zMid], [x, eaveH, zBack], 0.24, accentSteelMat);

        // Longitudinal eave & ridge beams
        if (i < baysX) {
            const nextX = x + baySpacingX;
            addBeamBetween([x, eaveH, zFront], [nextX, eaveH, zFront], 0.2, steelMat);
            addBeamBetween([x, eaveH, zBack], [nextX, eaveH, zBack], 0.2, steelMat);
            addBeamBetween([x, ridgeH, zMid], [nextX, ridgeH, zMid], 0.2, accentSteelMat);

            // Roof purlins
            [-5.2, -2.6, 2.6, 5.2].forEach((pz) => {
                const t = 1 - Math.abs(pz) / (spanZ / 2);
                const py = eaveH + t * (ridgeH - eaveH) + 0.14;
                addBeamBetween([x, py, pz], [nextX, py, pz], 0.1, braceMat);
            });
        }
    }

    // Two-story mezzanine / back-of-house bay (right/rear side)
    const mezzZBack = zBack - 6.5;
    for (let i = 4; i <= baysX; i++) {
        const x = startX + i * baySpacingX;
        addBox(1.9, 0.45, 1.9, x, -0.55, mezzZBack, footingMat);
        addBox(0.45, 0.55, 0.45, x, -0.15, mezzZBack, footingMat);
        addBox(0.34, 8.8, 0.34, x, 4.4, mezzZBack, steelMat);

        // Mezzanine 2nd floor & roof transverse beams
        addBeamBetween([x, 4.6, zBack], [x, 4.6, mezzZBack], 0.24, steelMat);
        addBeamBetween([x, 8.8, zBack], [x, 8.8, mezzZBack], 0.26, accentSteelMat);

        if (i < baysX) {
            const nextX = x + baySpacingX;
            addBeamBetween([x, 4.6, mezzZBack], [nextX, 4.6, mezzZBack], 0.2, steelMat);
            addBeamBetween([x, 8.8, mezzZBack], [nextX, 8.8, mezzZBack], 0.22, accentSteelMat);
            addBeamBetween([x, 8.8, zBack], [nextX, 8.8, zBack], 0.22, accentSteelMat);
        }
    }

    // X-Bracing in key end/side bays (matching Savemore structural model)
    function addXBrace(x1, x2, y1, y2, z) {
        addBeamBetween([x1, y1, z], [x2, y2, z], 0.09, braceMat);
        addBeamBetween([x1, y2, z], [x2, y1, z], 0.09, braceMat);
    }
    addXBrace(startX, startX + baySpacingX, 0.2, eaveH, zFront);
    addXBrace(startX + 4 * baySpacingX, startX + 5 * baySpacingX, 0.2, eaveH, zFront);
    addXBrace(startX + 6 * baySpacingX, startX + 7 * baySpacingX, 0.2, 4.6, mezzZBack);
    addXBrace(startX + 6 * baySpacingX, startX + 7 * baySpacingX, 4.6, 8.8, mezzZBack);

    // Wireframe toggle & view reset
    let isWireframe = false;
    const wireBtn = document.getElementById('savemore-wire-btn');
    const resetBtn = document.getElementById('savemore-reset-btn');
    const orbitBtn = document.getElementById('savemore-orbit-btn');

    if (wireBtn) {
        wireBtn.addEventListener('click', () => {
            isWireframe = !isWireframe;
            [footingMat, slabMat, steelMat, accentSteelMat, braceMat].forEach((m) => {
                m.wireframe = isWireframe;
            });
            wireBtn.classList.toggle('active', isWireframe);
        });
    }

    if (orbitBtn) {
        orbitBtn.addEventListener('click', () => {
            controls.autoRotate = !controls.autoRotate;
            orbitBtn.classList.toggle('active', controls.autoRotate);
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            camera.position.set(36, 22, 40);
            controls.target.set(0, 3.5, 0);
            controls.update();
        });
    }

    // Resize handler
    window.addEventListener('resize', () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
})();
