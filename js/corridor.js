import * as THREE from 'https://unpkg.com/three@0.157.0/build/three.module.js';

let scene, camera, renderer;
let corridorGroup;
let isAnimating = true;

function init() {
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    
    // Camera setup
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 10;
    
    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('three-container').appendChild(renderer.domElement);
    
    // Create corridor
    createCorridor();
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(0, 1, 2);
    scene.add(directionalLight);
    
    // Start animation
    animate();
}

function createCorridor() {
    corridorGroup = new THREE.Group();
    
    // Create multiple cube frames
    for (let i = 0; i < 5; i++) {
        const frame = createFrame();
        frame.position.z = -i * 10;
        corridorGroup.add(frame);
    }
    
    scene.add(corridorGroup);
}

function createFrame() {
    const frameGroup = new THREE.Group();
    const geometry = new THREE.BoxGeometry(8, 8, 0.5);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.1
    });
    
    // Create frame walls
    const frame = new THREE.Mesh(geometry, material);
    frameGroup.add(frame);
    
    return frameGroup;
}

function animate() {
    if (!isAnimating) return;
    
    requestAnimationFrame(animate);
    
    // Move camera through corridor
    camera.position.z -= 0.02;
    
    // Reset position when reaching end
    if (camera.position.z < -40) {
        camera.position.z = 10;
    }
    
    renderer.render(scene, camera);
}

// Handle window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

// Initialize when document is loaded
document.addEventListener('DOMContentLoaded', init); 