/*!
 * suite3d.js — Banyan Tree Haeundae Busan 리디자인 · 인터랙티브 3D 스위트 공간 프리뷰
 *
 * 개인 학습용 '3D 공간 UX 프로토타입'입니다. 실제 호텔 객실 도면이나 브랜드 3D 모델이 아니며,
 * 이미지·모델 파일 없이 브라우저 코드로만 그린 예시 공간입니다.
 * Three.js(MIT, build/three.module.min.js) 한 파일만 vendor/ 에서 불러오고,
 * 나머지 재질·수면 노멀·나무 결은 실행 중에 캔버스로 만들어 씁니다(외부 3D 에셋 없음).
 */
const stage = document.querySelector('[data-suite3d]');
if (stage) init();

function init() {
    const frame = stage.querySelector('[data-s3d-frame]');
    const canvas = stage.querySelector('.s3d-canvas');
    const fallbackText = stage.querySelector('[data-s3d-fallback-text]');
    const statusEl = stage.querySelector('[data-s3d-device]');
    const hintEl = stage.querySelector('[data-s3d-hint]');
    const buttons = Array.from(stage.querySelectorAll('[data-view]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const STATUS = {
        idle: '',
        loading: '3D 공간을 준비하고 있습니다.',
        ready: '3D 스위트 공간 프리뷰가 표시되고 있습니다. 방향키로 회전하고, 더하기·빼기 키로 확대할 수 있습니다.',
        fallback: '3D 뷰어를 표시할 수 없어 정지 이미지로 대체했습니다.'
    };

    function setState(name) {
        stage.dataset.state = name;
        if (statusEl) statusEl.textContent = STATUS[name] || '';
    }

    function fail(message) {
        setState('fallback');
        if (fallbackText) fallbackText.textContent = message;
        buttons.forEach(function (b) { b.disabled = true; });
        if (hintEl) hintEl.hidden = true;
    }

    function hasWebGL() {
        try {
            if (!window.WebGLRenderingContext) return false;
            const c = document.createElement('canvas');
            const gl = c.getContext('webgl2') || c.getContext('webgl');
            if (!gl) return false;
            const ext = gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
            return true;
        } catch (err) {
            return false;
        }
    }

    setState('idle');

    // 이 섹션이 화면에 가까워질 때만 Three.js(약 670KB)를 내려받습니다.
    if (!hasWebGL()) {
        fail('이 브라우저에서는 WebGL을 사용할 수 없어 3D 뷰어 대신 정지 이미지로 보여 드립니다.');
        return;
    }

    let booted = false;
    if ('IntersectionObserver' in window) {
        const watcher = new IntersectionObserver(function (entries) {
            if (!entries.some(function (e) { return e.isIntersecting; })) return;
            watcher.disconnect();
            boot();
        }, { rootMargin: '320px 0px' });
        watcher.observe(frame);
    } else {
        boot();
    }

    async function boot() {
        if (booted) return;
        booted = true;
        setState('loading');

        let THREE;
        try {
            THREE = await Promise.race([
                import('./vendor/three.module.min.js'),
                new Promise(function (_, reject) {
                    setTimeout(function () { reject(new Error('timeout')); }, 15000);
                })
            ]);
        } catch (err) {
            console.warn('[suite3d] Three.js 모듈을 불러오지 못했습니다.', err);
            fail('3D 모듈을 불러오지 못해 정지 이미지로 대체했습니다. 새로고침하면 다시 시도합니다.');
            return;
        }

        try {
            build(THREE);
        } catch (err) {
            console.warn('[suite3d] 3D 장면을 만들지 못했습니다.', err);
            fail('이 기기에서는 3D 장면을 그리지 못해 정지 이미지로 대체했습니다.');
        }
    }

    // ───────────────────────────────────────────────────────────── 3D 장면
    function build(THREE) {
        const PRESETS = {
            ocean: { theta: 2.633, phi: 1.505, radius: 8.6, target: [-1.2, 1.15, 5.4] },
            terrace: { theta: -0.408, phi: 1.247, radius: 8.5, target: [0.0, 0.9, 3.2] },
            plan: { theta: -0.76, phi: 0.68, radius: 16.6, target: [0.0, 0.2, 2.0] }
        };
        const LIMIT = { phi: [0.3, 1.52], radius: [5, 26] };

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.9));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.98;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0xe4d5bb, 90, 470);
        scene.background = makeSky(THREE);

        const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 900);

        // ── 재질
        const woodTex = makeWood(THREE, { seed: 7, planks: 7, top: '#c2a179', bottom: '#a4835c', seam: 'rgba(58,40,24,.55)' });
        woodTex.repeat.set(3, 2);
        const deckTex = makeWood(THREE, { seed: 21, planks: 11, top: '#b7a084', bottom: '#9b856c', seam: 'rgba(52,38,26,.5)' });
        deckTex.repeat.set(3, 2);
        const waterN = makeWaterNormal(THREE);
        const seaN = makeWaterNormal(THREE);
        seaN.repeat.set(22, 22);

        const M = {
            wall: new THREE.MeshStandardMaterial({ color: 0xe9dfcd, roughness: 0.95, envMapIntensity: 0.34 }),
            wallSide: new THREE.MeshStandardMaterial({ color: 0xdfd2bc, roughness: 0.96, envMapIntensity: 0.3 }),
            trim: new THREE.MeshStandardMaterial({ color: 0xf2ebdd, roughness: 0.86, envMapIntensity: 0.28 }),
            stone: new THREE.MeshStandardMaterial({ color: 0x8b8a82, roughness: 0.92, envMapIntensity: 0.28 }),
            floor: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52, envMapIntensity: 0.3 }),
            deck: new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.78, envMapIntensity: 0.26 }),
            walnut: new THREE.MeshStandardMaterial({ color: 0x4a3527, roughness: 0.62, envMapIntensity: 0.4 }),
            brass: new THREE.MeshStandardMaterial({ color: 0xc9a56b, metalness: 1, roughness: 0.26, envMapIntensity: 1.1 }),
            linen: new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 1, envMapIntensity: 0.22 }),
            duvet: new THREE.MeshStandardMaterial({ color: 0xfcf8f1, roughness: 1, envMapIntensity: 0.24 }),
            throwGreen: new THREE.MeshStandardMaterial({ color: 0x2f6152, roughness: 0.95, envMapIntensity: 0.2 }),
            rug: new THREE.MeshStandardMaterial({ color: 0xd6c8b1, roughness: 1, envMapIntensity: 0.14 }),
            art: new THREE.MeshStandardMaterial({ color: 0xefe5d3, roughness: 0.9, envMapIntensity: 0.16 }),
            mullion: new THREE.MeshStandardMaterial({ color: 0x2c2f2b, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.8 }),
            glass: new THREE.MeshPhysicalMaterial({
                color: 0xdbeef0, transparent: true, opacity: 0.16, roughness: 0.03,
                metalness: 0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6
            }),
            rail: new THREE.MeshPhysicalMaterial({
                color: 0xcfe4ea, transparent: true, opacity: 0.34, roughness: 0.04,
                metalness: 0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5
            }),
            pool: new THREE.MeshPhysicalMaterial({
                color: 0x155a66, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.92,
                normalMap: waterN, normalScale: new THREE.Vector2(0.1, 0.1),
                clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.15
            }),
            poolBasin: new THREE.MeshStandardMaterial({ color: 0x0e4650, roughness: 0.75, envMapIntensity: 0.35 }),
            sea: new THREE.MeshStandardMaterial({
                color: 0x1f505c, roughness: 0.24, metalness: 0.02,
                normalMap: seaN, normalScale: new THREE.Vector2(0.035, 0.035), envMapIntensity: 1.25
            }),
            shade: new THREE.MeshStandardMaterial({ color: 0xf6e6cc, emissive: 0xffc98a, emissiveIntensity: 1.1, roughness: 0.9 }),
            led: new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd9a6, emissiveIntensity: 1.4 })
        };
        M.pool.normalMap.wrapS = M.pool.normalMap.wrapT = THREE.RepeatWrapping;
        M.pool.normalMap.repeat.set(4, 1.2);

        // ── 그리기 도우미
        const root = new THREE.Group();
        scene.add(root);

        function add(geo, mat, p, o) {
            o = o || {};
            const m = new THREE.Mesh(geo, mat);
            m.position.set(p[0], p[1], p[2]);
            if (o.rx) m.rotation.x = o.rx;
            if (o.ry) m.rotation.y = o.ry;
            if (o.rz) m.rotation.z = o.rz;
            m.castShadow = o.cast !== false;
            m.receiveShadow = o.receive !== false;
            (o.parent || root).add(m);
            return m;
        }
        function bx(w, h, d, mat, p, o) { return add(new THREE.BoxGeometry(w, h, d), mat, p, o); }
        function pl(w, h, mat, p, o) { return add(new THREE.PlaneGeometry(w, h), mat, p, o); }
        function cyc(rt, rb, h, mat, p, o) { return add(new THREE.CylinderGeometry(rt, rb, h, 28), mat, p, o); }

        // ── 빛
        const sunDir = new THREE.Vector3(0.553, 0.302, 0.784).normalize();
        const sun = new THREE.DirectionalLight(0xffe2bd, 2.7);
        sun.position.copy(sunDir).multiplyScalar(58);
        sun.target.position.set(0, 0, 2);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.camera.left = -13;
        sun.shadow.camera.right = 13;
        sun.shadow.camera.top = 13;
        sun.shadow.camera.bottom = -13;
        sun.shadow.camera.near = 20;
        sun.shadow.camera.far = 110;
        sun.shadow.bias = -0.0004;
        sun.shadow.normalBias = 0.03;
        scene.add(sun, sun.target);

        scene.add(new THREE.HemisphereLight(0xbfd8e4, 0x6a5741, 0.55));
        scene.add(new THREE.AmbientLight(0xfff0dc, 0.12));

        const lampLight = new THREE.PointLight(0xffb877, 7, 8, 2);
        lampLight.position.set(-2.95, 1.16, -2.16);
        const floorLamp = new THREE.PointLight(0xffc48c, 9, 9, 2);
        floorLamp.position.set(2.72, 1.62, 1.86);
        const wash = new THREE.PointLight(0xffd2a0, 4.2, 11, 2);
        wash.position.set(-0.4, 2.5, 1.7);
        scene.add(lampLight, floorLamp, wash);

        // ── 바닥·벽 (안쪽 면만 보이는 컷어웨이 구조: 벽 바깥에서는 사라집니다)
        bx(7.9, 0.42, 9.42, M.stone, [0, -0.55, 2.0]);                       // 해수면에 놓인 모형 받침
        bx(7.4, 0.26, 5.4, M.stone, [0, -0.14, 0]);                           // 객실 슬래브 단면
        pl(7.2, 5.2, M.floor, [0, 0.004, 0], { rx: -Math.PI / 2 });           // 마루
        pl(7.2, 3.0, M.wall, [0, 1.5, -2.6]);                                 // 뒷벽 (법선 +Z)
        pl(5.2, 3.0, M.wallSide, [-3.6, 1.5, 0], { ry: Math.PI / 2 });        // 왼벽 (법선 +X)
        pl(5.2, 3.0, M.wallSide, [3.6, 1.5, 0], { ry: -Math.PI / 2 });        // 오른벽 (법선 -X)

        // ── 바다 쪽 창: 기둥 · 창틀 · 유리 · 상부 인방
        bx(0.26, 3.0, 0.3, M.wall, [-3.47, 1.5, 2.6]);
        bx(0.26, 3.0, 0.3, M.wall, [3.47, 1.5, 2.6]);
        [-1.14, 1.14].forEach(function (x) { bx(0.07, 3.0, 0.14, M.mullion, [x, 1.5, 2.6]); });
        bx(7.2, 0.08, 0.14, M.mullion, [0, 0.04, 2.6]);
        bx(7.2, 0.07, 0.14, M.mullion, [0, 2.94, 2.6]);
        pl(6.7, 2.9, M.glass, [0, 1.5, 2.605], { cast: false, receive: false });
        bx(7.4, 0.24, 0.46, M.trim, [0, 2.98, 2.4]);                          // 인방
        bx(6.9, 0.035, 0.06, M.led, [0, 2.85, 2.22], { cast: false, receive: false });

        // ── 침대
        pl(3.7, 3.1, M.rug, [-1.4, 0.008, -0.85], { rx: -Math.PI / 2 });
        bx(2.0, 0.34, 2.1, M.walnut, [-1.55, 0.17, -1.45]);
        bx(2.02, 0.26, 2.06, M.linen, [-1.55, 0.47, -1.45]);
        bx(2.06, 0.14, 1.58, M.duvet, [-1.55, 0.63, -1.16]);
        bx(2.08, 0.1, 0.5, M.throwGreen, [-1.55, 0.67, -0.38]);
        bx(2.34, 1.0, 0.12, M.walnut, [-1.55, 0.72, -2.5]);
        bx(0.66, 0.17, 0.44, M.duvet, [-2.02, 0.67, -2.14], { ry: 0.07 });
        bx(0.66, 0.17, 0.44, M.duvet, [-1.1, 0.67, -2.14], { ry: -0.05 });
        bx(0.5, 0.13, 0.34, M.linen, [-1.95, 0.63, -1.94], { ry: 0.13 });
        bx(0.5, 0.13, 0.34, M.linen, [-1.12, 0.63, -1.94], { ry: -0.1 });

        // ── 협탁·스탠드
        bx(0.54, 0.44, 0.46, M.walnut, [-2.98, 0.22, -2.2]);
        bx(0.54, 0.44, 0.46, M.walnut, [-0.12, 0.22, -2.2]);
        cyc(0.07, 0.09, 0.09, M.brass, [-2.98, 0.48, -2.2]);
        cyc(0.022, 0.022, 0.3, M.brass, [-2.98, 0.66, -2.2]);
        cyc(0.12, 0.17, 0.2, M.shade, [-2.98, 0.9, -2.2], { receive: false });
        bx(0.2, 0.14, 0.13, M.art, [-2.98, 0.52, -2.2]);

        // ── 벽면 아트
        bx(1.9, 1.12, 0.06, M.brass, [-1.55, 1.98, -2.56]);
        pl(1.74, 0.96, M.art, [-1.55, 1.98, -2.52]);

        // ── 창가 플로어 램프 · 침대 발치 렌치
        cyc(0.19, 0.21, 0.03, M.brass, [2.72, 0.015, 1.86]);
        cyc(0.022, 0.022, 1.5, M.brass, [2.72, 0.76, 1.86]);
        cyc(0.15, 0.21, 0.26, M.shade, [2.72, 1.62, 1.86], { receive: false });
        bx(1.8, 0.42, 0.46, M.walnut, [-1.55, 0.21, 0.12]);
        bx(1.84, 0.1, 0.5, M.linen, [-1.55, 0.47, 0.12]);

        // ── 왼벽 콘솔
        bx(0.42, 0.62, 1.7, M.walnut, [-3.38, 0.31, 1.35]);
        cyc(0.1, 0.13, 0.06, M.art, [-3.38, 0.66, 1.9]);

        // ── 테라스 데크
        bx(7.2, 0.22, 2.4, M.deck, [0, -0.11, 3.8]);
        bx(0.5, 0.22, 1.8, M.deck, [-3.35, -0.11, 5.9]);
        bx(0.5, 0.22, 1.8, M.deck, [3.35, -0.11, 5.9]);

        // ── 인피니티 풀
        bx(6.2, 0.1, 1.76, M.poolBasin, [0, -0.86, 5.9]);                     // 바닥
        bx(6.2, 0.78, 0.06, M.poolBasin, [0, -0.47, 5.03]);
        bx(6.2, 0.78, 0.06, M.poolBasin, [0, -0.47, 6.68]);
        bx(0.06, 0.78, 1.7, M.poolBasin, [-3.1, -0.47, 5.87]);
        bx(0.06, 0.78, 1.7, M.poolBasin, [3.1, -0.47, 5.87]);
        bx(6.2, 0.05, 1.78, M.pool, [0, -0.06, 5.9], { cast: false });         // 수면
        bx(7.2, 0.1, 0.22, M.trim, [0, -0.01, 6.79]);                          // 인피니티 코핑

        // ── 선베드 2개
        [-1.75, 1.75].forEach(function (x) {
            bx(0.8, 0.1, 1.74, M.walnut, [x, 0.26, 3.86]);
            bx(0.74, 0.1, 1.64, M.linen, [x, 0.35, 3.86]);
            bx(0.74, 0.09, 0.72, M.linen, [x, 0.48, 3.24], { rx: -0.62 });
            [-0.34, 0.34].forEach(function (dz) {
                bx(0.06, 0.2, 0.06, M.walnut, [x - 0.34, 0.12, 3.86 + dz]);
                bx(0.06, 0.2, 0.06, M.walnut, [x + 0.34, 0.12, 3.86 + dz]);
            });
        });
        bx(0.34, 0.36, 0.34, M.walnut, [0, 0.18, 3.0]);
        bx(0.36, 0.06, 0.36, M.trim, [0, 0.4, 3.0]);

        // ── 유리 난간
        pl(4.2, 1.0, M.rail, [-3.58, 0.55, 4.7], { ry: Math.PI / 2, cast: false, receive: false });
        pl(4.2, 1.0, M.rail, [3.58, 0.55, 4.7], { ry: -Math.PI / 2, cast: false, receive: false });
        bx(0.05, 0.05, 4.2, M.mullion, [-3.58, 1.07, 4.7]);
        bx(0.05, 0.05, 4.2, M.mullion, [3.58, 1.07, 4.7]);

        // ── 바다
        pl(2600, 2600, M.sea, [0, -0.78, 900], { rx: -Math.PI / 2, cast: false });

        // ── 환경 반사 (유리·수면·황동에 하늘과 실내가 비치도록 한 번만 굽습니다)
        try {
            const pmrem = new THREE.PMREMGenerator(renderer);
            const hidden = [];
            root.traverse(function (o) {
                if (o.isMesh && (o.material === M.pool || o.material === M.glass || o.material === M.rail)) {
                    hidden.push(o); o.visible = false;
                }
            });
            const env = pmrem.fromScene(scene, 0.04).texture;
            hidden.forEach(function (o) { o.visible = true; });
            scene.environment = env;
            pmrem.dispose();
        } catch (err) {
            console.warn('[suite3d] 환경 반사를 만들지 못해 기본 조명으로 표시합니다.', err);
        }

        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;

        // ── 카메라 조작
        const view = {
            theta: PRESETS.ocean.theta, phi: PRESETS.ocean.phi, radius: PRESETS.ocean.radius,
            target: new THREE.Vector3().fromArray(PRESETS.ocean.target)
        };
        const goal = {
            theta: view.theta, phi: view.phi, radius: view.radius,
            target: view.target.clone()
        };
        let current = 'ocean';

        function applyCamera() {
            const sp = Math.sin(view.phi), cp = Math.cos(view.phi);
            camera.position.set(
                view.target.x + view.radius * sp * Math.sin(view.theta),
                view.target.y + view.radius * cp,
                view.target.z + view.radius * sp * Math.cos(view.theta)
            );
            camera.lookAt(view.target);
        }

        function setView(name, quiet) {
            const p = PRESETS[name];
            if (!p) return;
            current = name;
            // 지금 각도에서 가장 가까운 쪽으로 돌게 합니다(한 바퀴 도는 일 없이).
            goal.theta = p.theta + Math.PI * 2 * Math.round((view.theta - p.theta) / (Math.PI * 2));
            goal.phi = p.phi;
            goal.radius = p.radius;
            goal.target.fromArray(p.target);
            buttons.forEach(function (b) {
                const on = b.dataset.view === name;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            if (!quiet && hintEl) hintEl.classList.add('is-off');
        }
        function clearView() {
            current = null;
            buttons.forEach(function (b) {
                b.classList.remove('is-active');
                b.setAttribute('aria-pressed', 'false');
            });
        }

        buttons.forEach(function (b) {
            b.addEventListener('click', function () { setView(b.dataset.view); });
        });

        // 드래그 회전 + 두 손가락 확대
        const pointers = new Map();
        let pinchStart = 0;
        let pinchRadius = 0;

        frame.addEventListener('pointerdown', function (e) {
            if (e.target.closest && e.target.closest('.s3d-views')) return;
            pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pointers.size === 2) {
                const it = Array.from(pointers.values());
                pinchStart = Math.hypot(it[0].x - it[1].x, it[0].y - it[1].y);
                pinchRadius = goal.radius;
            }
            if (frame.setPointerCapture) { try { frame.setPointerCapture(e.pointerId); } catch (err) {} }
            frame.classList.add('is-grabbing');
            if (hintEl) hintEl.classList.add('is-off');
        });

        frame.addEventListener('pointermove', function (e) {
            const prev = pointers.get(e.pointerId);
            if (!prev) return;
            const dx = e.clientX - prev.x;
            const dy = e.clientY - prev.y;
            prev.x = e.clientX;
            prev.y = e.clientY;

            if (pointers.size >= 2) {
                const it = Array.from(pointers.values());
                const dist = Math.hypot(it[0].x - it[1].x, it[0].y - it[1].y);
                if (pinchStart > 0) {
                    goal.radius = clamp(pinchRadius * (pinchStart / Math.max(1, dist)), LIMIT.radius[0], LIMIT.radius[1]);
                }
                clearView();
                return;
            }
            if (Math.abs(dx) + Math.abs(dy) > 0) clearView();
            goal.theta -= dx * 0.0052;
            goal.phi = clamp(goal.phi - dy * 0.0042, LIMIT.phi[0], LIMIT.phi[1]);
        });

        function endPointer(e) {
            pointers.delete(e.pointerId);
            if (pointers.size < 2) pinchStart = 0;
            if (pointers.size === 0) frame.classList.remove('is-grabbing');
        }
        frame.addEventListener('pointerup', endPointer);
        frame.addEventListener('pointercancel', endPointer);
        frame.addEventListener('pointerleave', endPointer);

        // 휠: 프레임을 클릭해 초점을 두었거나 트랙패드 핀치(ctrl)일 때만 확대합니다.
        frame.addEventListener('wheel', function (e) {
            const engaged = document.activeElement === frame || e.ctrlKey;
            if (!engaged) return;
            e.preventDefault();
            const d = e.deltaY * (e.ctrlKey ? 0.006 : 0.0016);
            goal.radius = clamp(goal.radius * (1 + d), LIMIT.radius[0], LIMIT.radius[1]);
            if (hintEl) hintEl.classList.add('is-off');
            clearView();
        }, { passive: false });

        frame.addEventListener('dblclick', function () {
            goal.radius = goal.radius > 10 ? PRESETS.terrace.radius : PRESETS.ocean.radius;
            if (hintEl) hintEl.classList.add('is-off');
            clearView();
        });

        frame.addEventListener('keydown', function (e) {
            const step = 0.1;
            let used = true;
            switch (e.key) {
                case 'ArrowLeft': goal.theta += step; break;
                case 'ArrowRight': goal.theta -= step; break;
                case 'ArrowUp': goal.phi = clamp(goal.phi - 0.06, LIMIT.phi[0], LIMIT.phi[1]); break;
                case 'ArrowDown': goal.phi = clamp(goal.phi + 0.06, LIMIT.phi[0], LIMIT.phi[1]); break;
                case '+': case '=': goal.radius = clamp(goal.radius * 0.9, LIMIT.radius[0], LIMIT.radius[1]); break;
                case '-': case '_': goal.radius = clamp(goal.radius * 1.1, LIMIT.radius[0], LIMIT.radius[1]); break;
                case 'Home': setView('ocean'); break;
                default: used = false;
            }
            if (used) {
                e.preventDefault();
                if (hintEl) hintEl.classList.add('is-off');
                if (e.key !== 'Home') clearView();
            }
        });

        // ── 크기·렌더 루프
        function resize() {
            const w = Math.max(1, frame.clientWidth);
            const h = Math.max(1, frame.clientHeight);
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        }
        resize();
        applyCamera();
        if ('ResizeObserver' in window) new ResizeObserver(resize).observe(frame);
        else window.addEventListener('resize', resize);

        let raf = null;
        let last = 0;
        let visible = true;

        function tick(now) {
            raf = null;
            const dt = Math.min(0.05, (now - (last || now)) / 1000);
            last = now;

            const k = reduce ? 1 : 1 - Math.exp(-dt * 5.5);
            view.theta += (goal.theta - view.theta) * k;
            view.phi += (goal.phi - view.phi) * k;
            view.radius += (goal.radius - view.radius) * k;
            view.target.lerp(goal.target, k);
            applyCamera();

            if (!reduce) {
                waterN.offset.x = (waterN.offset.x + dt * 0.014) % 1;
                waterN.offset.y = (waterN.offset.y + dt * 0.009) % 1;
                seaN.offset.x = (seaN.offset.x + dt * 0.0025) % 1;
                seaN.offset.y = (seaN.offset.y + dt * 0.0016) % 1;
            }

            renderer.render(scene, camera);
            if (visible) raf = requestAnimationFrame(tick);
        }
        function start() {
            if (raf == null) { last = 0; raf = requestAnimationFrame(tick); }
        }
        function stop() {
            if (raf != null) { cancelAnimationFrame(raf); raf = null; }
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                visible = entries.some(function (en) { return en.isIntersecting; });
                if (visible) start(); else stop();
            }, { threshold: 0.02 }).observe(frame);
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else if (visible) start();
        });

        canvas.addEventListener('webglcontextlost', function (e) {
            e.preventDefault();
            stop();
        }, false);
        canvas.addEventListener('webglcontextrestored', function () {
            renderer.shadowMap.needsUpdate = true;
            start();
        }, false);

        applyCamera();
        renderer.render(scene, camera);   // 첫 프레임을 먼저 그린 뒤 보여 줍니다
        setState('ready');
        start();

        // 검증·디버그용 최소 핸들
        window.suite3d = {
            setView: setView,
            get ready() { return true; },
            get state() {
                return {
                    view: current,
                    theta: +view.theta.toFixed(3),
                    phi: +view.phi.toFixed(3),
                    radius: +view.radius.toFixed(2),
                    size: [renderer.domElement.width, renderer.domElement.height]
                };
            }
        };
    }

    // ─────────────────────────────────────────────────────────── 캔버스 재질
    function makeSky(THREE) {
        const W = 2048;
        const H = 1024;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const x = c.getContext('2d');

        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0.0, '#2f5670');
        g.addColorStop(0.2, '#5b8698');
        g.addColorStop(0.38, '#9cb8c0');
        g.addColorStop(0.465, '#d9cfbb');
        g.addColorStop(0.498, '#f0dcbc');
        g.addColorStop(0.52, '#3a5860');
        g.addColorStop(0.75, '#1b3b45');
        g.addColorStop(1.0, '#12303a');
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);

        // 해 질 무렵의 햇빛 번짐
        const sx = 0.652 * W;
        const sy = 0.402 * H;
        const rg = x.createRadialGradient(sx, sy, 0, sx, sy, W * 0.2);
        rg.addColorStop(0, 'rgba(255,246,224,0.95)');
        rg.addColorStop(0.18, 'rgba(255,232,192,0.5)');
        rg.addColorStop(0.55, 'rgba(255,224,182,0.14)');
        rg.addColorStop(1, 'rgba(255,220,180,0)');
        x.fillStyle = rg;
        x.fillRect(0, 0, W, H);

        // 얇은 구름 띠
        const rnd = mulberry(91);
        x.save();
        for (let i = 0; i < 16; i++) {
            const cy = H * (0.14 + rnd() * 0.28);
            const cw = W * (0.1 + rnd() * 0.3);
            const ch = 3 + rnd() * 9;
            const cx = rnd() * W;
            const cg = x.createLinearGradient(0, cy - ch, 0, cy + ch);
            cg.addColorStop(0, 'rgba(255,255,255,0)');
            cg.addColorStop(0.5, 'rgba(255,250,240,' + (0.05 + rnd() * 0.09).toFixed(3) + ')');
            cg.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = cg;
            x.beginPath();
            x.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
            x.fill();
        }
        x.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    function makeWood(THREE, opt) {
        const S = 512;
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const x = c.getContext('2d');
        const rnd = mulberry(opt.seed);
        const rows = opt.planks;
        const hgt = S / rows;

        x.fillStyle = opt.top;
        x.fillRect(0, 0, S, S);

        for (let i = 0; i < rows; i++) {
            const y0 = i * hgt;
            const t = rnd();
            const base = mixHex(opt.top, opt.bottom, 0.15 + t * 0.55);
            x.fillStyle = base;
            x.fillRect(0, y0, S, hgt - 1);

            for (let g = 0; g < 22; g++) {
                x.strokeStyle = 'rgba(60,42,26,' + (0.025 + rnd() * 0.05).toFixed(3) + ')';
                x.lineWidth = 0.5 + rnd() * 1.4;
                x.beginPath();
                const gy = y0 + 2 + rnd() * (hgt - 5);
                x.moveTo(0, gy);
                for (let px = 32; px <= S; px += 32) {
                    x.lineTo(px, gy + Math.sin(px * 0.021 + i * 2.1) * 1.6 + (rnd() - 0.5) * 1.2);
                }
                x.stroke();
            }

            // 마루 이음선
            x.fillStyle = opt.seam;
            x.fillRect(0, y0, S, 1.4);
            x.fillRect(Math.floor(rnd() * S), y0, 1.2, hgt - 1);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        return tex;
    }

    function makeWaterNormal(THREE) {
        const N = 128;
        const rnd = mulberry(20261);
        const waves = [];
        for (let i = 0; i < 7; i++) {
            waves.push({
                fx: 1 + Math.floor(rnd() * 4),
                fy: 1 + Math.floor(rnd() * 4),
                ph: rnd() * Math.PI * 2,
                amp: 0.45 + rnd() * 0.75
            });
        }

        const height = new Float32Array(N * N);
        for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
                let h = 0;
                for (let i = 0; i < waves.length; i++) {
                    const w = waves[i];
                    h += Math.sin((x / N) * Math.PI * 2 * w.fx + w.ph) *
                        Math.cos((y / N) * Math.PI * 2 * w.fy + w.ph * 1.7) * w.amp;
                }
                height[y * N + x] = h;
            }
        }

        const at = function (x, y) {
            return height[((y + N) % N) * N + ((x + N) % N)];
        };
        const data = new Uint8Array(N * N * 4);
        for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
                const dx = (at(x + 1, y) - at(x - 1, y)) * 1.6;
                const dy = (at(x, y + 1) - at(x, y - 1)) * 1.6;
                const len = Math.hypot(dx, dy, 1);
                const i = (y * N + x) * 4;
                data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
                data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
                data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
                data[i + 3] = 255;
            }
        }

        const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.needsUpdate = true;
        return tex;
    }

    function mulberry(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function mixHex(a, b, t) {
        const pa = parseInt(a.slice(1), 16);
        const pb = parseInt(b.slice(1), 16);
        const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
        const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
        const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
        return 'rgb(' + r + ',' + g + ',' + bl + ')';
    }

    function clamp(v, lo, hi) {
        return Math.min(hi, Math.max(lo, v));
    }
}
