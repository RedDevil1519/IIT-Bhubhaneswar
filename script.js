document.addEventListener('DOMContentLoaded', () => {

    // --- PART 0: DEMO ADMIN CREDENTIALS ---
    const DEMO_ADMIN_EMAIL = "admin@example.com";
    const DEMO_ADMIN_PASSWORD = "password123";

    // --- PART 1: WEBGL BACKGROUND (No changes here, remains the same) ---
    // ... your existing Three.js code ...
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('webgl-canvas'), alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    const mouse = new THREE.Vector2(0.5, 0.5); 
    window.addEventListener('mousemove', (event) => {
        mouse.x = event.clientX / window.innerWidth;
        mouse.y = 1 - (event.clientY / window.innerHeight);
    });
    const geometry = new THREE.PlaneBufferGeometry(window.innerWidth / 50, window.innerHeight / 50, 64, 64);
    const material = new THREE.ShaderMaterial({
        uniforms: {
            u_time: { value: 0.0 },
            u_mouse: { value: mouse },
            u_color_a: { value: new THREE.Color("#00A3FF")},
            u_color_b: { value: new THREE.Color("#FF3B5C")}
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float u_time; uniform vec2 u_mouse; uniform vec3 u_color_a; uniform vec3 u_color_b; varying vec2 vUv; void main() { float dist = distance(vUv, u_mouse); float strength = smoothstep(0.4, 0.0, dist); vec3 color = mix(u_color_a, u_color_b, vUv.x + vUv.y); float noise = (sin(vUv.y * 20.0 + u_time) + sin(vUv.x * 15.0 + u_time)) * 0.02; gl_FragColor = vec4(color * strength + noise, strength); }`,
        transparent: true
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    camera.position.z = 5;
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        material.uniforms.u_time.value = clock.getElapsedTime();
        renderer.render(scene, camera);
    }
    animate();
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- PART 2: GSAP SCROLL ANIMATIONS (No changes here, remains the same) ---
    // ... your existing GSAP code for showcase and stats ...
    gsap.registerPlugin(ScrollTrigger);
    gsap.timeline({ scrollTrigger: { trigger: ".showcase", start: "top center", end: "center center", scrub: 1 } })
    .from(".showcase-number", { x: -200, opacity: 0 })
    .from(".showcase-details h2, .showcase-details p, .cta-button", { opacity: 0, y: 50, stagger: 0.2 }, "-=0.5")
    .to(".showcase-image", { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)" }, "-=0.8");
    const statItems = document.querySelectorAll('.stat-item');
    statItems.forEach(item => {
        const bar = item.querySelector('.stat-bar');
        const valueEl = item.querySelector('.stat-main-value');
        const targetValue = parseInt(valueEl.dataset.value);
        gsap.timeline({ scrollTrigger: { trigger: item, start: "top 80%", toggleActions: "play none none none" } })
        .to(bar, { scaleX: 1, duration: 1.5, ease: "power3.out" })
        .to(valueEl, { innerText: targetValue, duration: 1.5, ease: "power1.inOut", snap: { innerText: 1 }, onUpdate: function() { valueEl.innerText = Math.ceil(this.targets()[0].innerText).toLocaleString(); } }, "-=1.5");
    });


    // --- PART 3: NEW LOGIN, SIGNUP, AND WELCOME ANIMATIONS ---

    // DOM Element selections
    const modalOverlay = document.getElementById('auth-modal-overlay');
    const authModal = document.getElementById('auth-modal');
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const loginFormContainer = document.getElementById('login-form-container');
    const signupFormContainer = document.getElementById('signup-form-container');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');
    const loginForm = document.getElementById('login-form');
    const loginErrorMsg = loginForm.querySelector('.form-error-msg');
    const welcomeToast = document.getElementById('welcome-toast');

    // GSAP Timelines for animations
    const modalOpenTl = gsap.timeline({ paused: true, reversed: true });
    modalOpenTl
        .to(modalOverlay, { autoAlpha: 1, duration: 0.3, onStart: () => modalOverlay.classList.remove('hidden') })
        .from(authModal, { y: -50, scale: 0.9, opacity: 0, duration: 0.3, ease: "power2.out" });

    // Event Listeners to open/close modal
    adminLoginBtn.addEventListener('click', () => modalOpenTl.play());
    closeModalBtn.addEventListener('click', () => modalOpenTl.reverse());
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOpenTl.reverse();
        }
    });

    // Event Listeners to toggle between Login and Signup
    showSignupLink.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(loginFormContainer, { x: -50, opacity: 0, duration: 0.3, onComplete: () => {
            loginFormContainer.classList.add('hidden');
            signupFormContainer.classList.remove('hidden');
            gsap.fromTo(signupFormContainer, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3 });
        }});
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(signupFormContainer, { x: 50, opacity: 0, duration: 0.3, onComplete: () => {
            signupFormContainer.classList.add('hidden');
            loginFormContainer.classList.remove('hidden');
            gsap.fromTo(loginFormContainer, { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3 });
        }});
    });

    // Handle Login Form Submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (email === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD) {
            // Success
            loginErrorMsg.classList.add('hidden');
            modalOpenTl.reverse().then(() => {
                showWelcomeAnimation();
            });
        } else {
            // Failure
            loginErrorMsg.classList.remove('hidden');
            gsap.fromTo(authModal, { x: -10 }, { x: 10, duration: 0.05, repeat: 5, yoyo: true, clearProps: "x" });
        }
    });

    // Welcome Animation Function
    function showWelcomeAnimation() {
        welcomeToast.classList.remove('hidden');
        gsap.fromTo(welcomeToast, 
            { y: 100, opacity: 0 }, 
            { 
                y: 0, 
                opacity: 1, 
                duration: 0.5, 
                ease: "power2.out",
                // Hide after 4 seconds
                onComplete: () => {
                    gsap.to(welcomeToast, { 
                        delay: 4, 
                        y: 100, 
                        opacity: 0, 
                        duration: 0.5, 
                        ease: "power2.in",
                        onComplete: () => welcomeToast.classList.add('hidden')
                    });
                }
            }
        );
    }
});