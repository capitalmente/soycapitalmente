const THREE = window.THREE;
const gsap = window.gsap;

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const enableWebGL = canHover && window.innerWidth >= 1024 && !isReducedMotion;

const vertexShader = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = `
    precision mediump float;
    uniform sampler2D uTexture;
    uniform float uHover;
    uniform float uTime;
    uniform vec2 uMouse;
    varying vec2 vUv;
    void main() {
        vec2 uv = vUv;
        float wave = sin(uv.y * 10.0 + uTime * 2.0) * 0.01 * uHover;
        float wave2 = cos(uv.x * 8.0 + uTime * 1.5) * 0.008 * uHover;
        vec2 dist = uv - uMouse;
        float proximity = 1.0 - smoothstep(0.0, 0.5, length(dist));
        float displace = proximity * uHover * 0.02;
        float r = texture2D(uTexture, uv + vec2(wave + displace, wave2)).r;
        float g = texture2D(uTexture, uv + vec2(wave2, wave + displace * 0.5)).g;
        float b = texture2D(uTexture, uv - vec2(wave * 0.5, wave2 + displace)).b;
        float alpha = smoothstep(0.0, 0.4, uHover);
        gl_FragColor = vec4(r, g, b, alpha);
    }
`;

export function initProjectWebGL() {
    const canvasHost = document.querySelector('.js-webgl');
    const projectItems = document.querySelectorAll('[data-thumb-id]');
    
    if (!canvasHost || !projectItems.length) return; // Guard
    if (!enableWebGL || typeof THREE === 'undefined' || typeof gsap === 'undefined') return;

    // Create Scene Object directly inside function scope
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-window.innerWidth / 2, window.innerWidth / 2, window.innerHeight / 2, -window.innerHeight / 2, 0.1, 1000);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    canvasHost.appendChild(renderer.domElement);

    const uniforms = {
        uTexture: { value: null }, uHover: { value: 0 }, uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) }
    };

    const material = new THREE.ShaderMaterial({
        vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false
    });

    const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false;
    scene.add(mesh);

    const textureLoader = new THREE.TextureLoader();
    const textureCache = {};
    const projectsData = window.PROJECTS_DATA || [];
    let activeProjectItem = null;

    // Render loop managed by GSAP Ticker
    gsap.ticker.add((time) => {
        uniforms.uTime.value = time;
        if (mesh.visible && activeProjectItem) {
            const rect = activeProjectItem.getBoundingClientRect();
            const imgWidth = Math.min(rect.width * 0.6, 500);
            const imgHeight = imgWidth * 0.625;
            
            mesh.scale.set(imgWidth, imgHeight, 1);
            mesh.position.x = (rect.left + rect.width / 2) - window.innerWidth / 2;
            mesh.position.y = -(rect.top + rect.height / 2) + window.innerHeight / 2;
            
            renderer.render(scene, camera);
        }
    });

    // Resize Handler
    window.addEventListener('resize', () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });

    // Hover Listeners
    projectItems.forEach((item) => {
        const projectId = parseInt(item.getAttribute('data-thumb-id'), 10);
        const projectData = projectsData.find((p) => p.id === projectId);
        if (!projectData || !projectData.thumb) return;

        const loadTexture = (url) => new Promise((resolve) => {
            if (textureCache[url]) return resolve(textureCache[url]);
            textureLoader.load(url, (tex) => {
                tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
                textureCache[url] = tex; resolve(tex);
            });
        });

        item.addEventListener('mouseenter', () => {
            activeProjectItem = item;
            loadTexture(projectData.thumb).then((texture) => {
                if (activeProjectItem !== item) return;
                uniforms.uTexture.value = texture;
                mesh.visible = true;
                gsap.to(uniforms.uHover, { value: 1, duration: 0.45, ease: 'power2.out' });
            });
        });

        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = 1 - ((e.clientY - rect.top) / rect.height);
            uniforms.uMouse.value.set(x, y);
        });

        item.addEventListener('mouseleave', () => {
            gsap.to(uniforms.uHover, {
                value: 0, duration: 0.3, ease: 'power2.in',
                onComplete: () => { mesh.visible = false; activeProjectItem = null; }
            });
        });
    });
}
