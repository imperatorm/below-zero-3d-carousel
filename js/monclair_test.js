(function () {
  let scene, camera, renderer, controls;
  let boxes = [];
  const yellowColor = new THREE.Color(0xffff00); // Yellow
  const darkColor = new THREE.Color(0x333333); // Dark Grey
  const initialColor = new THREE.Color(0x555555); // Slightly lighter grey for reveal
  let timeline; // GSAP timeline
  let textMeshes = {}; // To potentially animate text later
  let snowParticles = []; // Snow particle system
  
  // Add mouse movement tracking
  let mouse = { x: 0, y: 0 };
  let targetRotation = { x: 0, y: 0 };
  let currentRotation = { x: 0, y: 0 };
  let shakeOffset = { x: 0, y: 0 };
  
  // Camera movement tracking for overlay tilt
  let cameraMovement = { x: 0, y: 0 };
  let lastCameraPosition = { x: 0, y: 0, z: 0 };
  
  // Camera movement limits
  const ROTATION_LIMIT = Math.PI / 6; // 30 degrees
  const LERP_FACTOR = 0.05; // Smoothing factor
  const SHAKE_INTENSITY = 0.0015; // Subtle shake

  // Add scroll control variables
  let currentScrollIndex = 0;
  let targetScrollPosition = 0;
  let currentScrollPosition = 0;
  const SCROLL_STEP = 12; // Match box spacing
  const SCROLL_EASE = 0.05;
  let isScrolling = false;
  let lastScrollTime = 0;
  const SCROLL_COOLDOWN = 1000; // 1 second cooldown between scrolls
  
  // Modify box content for more rows
  const boxContent = [
    [
      { title: "The Art", subtitle: "Of Innovation" },
      { title: "The Future", subtitle: "Of Design" },
      { title: "The Spirit", subtitle: "Of Creation" },
      { title: "Below", subtitle: "Zero" }
    ],
    [
      { title: "Explore", subtitle: "The Vision" },
      { title: "Discover", subtitle: "The Craft" },
      { title: "Experience", subtitle: "The Journey" },
      { title: "Beyond", subtitle: "Limits" }
    ],
    [
      { title: "Creative", subtitle: "Excellence" },
      { title: "Bold", subtitle: "Innovation" },
      { title: "Timeless", subtitle: "Design" },
      { title: "Future", subtitle: "Forward" }
    ]
  ];

  function init() {
    console.log('Initializing Three.js scene...');

    const container = document.getElementById("threejs-container");
    if (!container) {
      console.error("Container element not found!");
      return;
    }

    // --- Scene ---
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111); // Dark background matching body
    scene.fog = new THREE.Fog(0x111111, 15, 30); // Add fog for depth

    // --- Camera ---
    camera = new THREE.PerspectiveCamera(
      60, // More standard FOV
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    // Start from birds-eye view position
    camera.position.set(0, 30, 0);
    camera.lookAt(0, 0, 0); // Look at the center

    // Add mouse move listener
    document.addEventListener('mousemove', onMouseMove);

    // --- Renderer ---
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true // Allows background to potentially show through if needed
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = ''; // Clear container if re-initializing
    container.appendChild(renderer.domElement);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8); // Increased ambient light
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2); // Brighter main light
    directionalLight.position.set(2, 8, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048; // Higher resolution shadows
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Add additional fill light for better overall illumination
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(-2, 6, -3);
    scene.add(fillLight);

    // --- Ground Plane ---
    const planeGeometry = new THREE.PlaneGeometry(100, 100);
    const planeMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333, // Slightly brighter ground
      metalness: 0.6,
      roughness: 0.4,
      side: THREE.DoubleSide
    });
    const groundPlane = new THREE.Mesh(planeGeometry, planeMaterial);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.1;
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    // --- Volumetric Fog ---
    createVolumetricFog();

    // --- Event Listeners ---
    window.addEventListener('resize', onWindowResize, false);

    // Add scroll listener
    window.addEventListener('wheel', handleScroll, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    // --- Create and Animate ---
    createBoxes();
    createSnowEffect();
    setupEntranceAnimation();
    setupAnimationTimeline();
    animate();

    console.log('Three.js scene initialized successfully.');
  }

  function onWindowResize() {
    const container = document.getElementById("threejs-container");
    if (container && camera && renderer) {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }
  }

  function createBasicObject(roomColor) {
    const objectTypes = ['box', 'sphere', 'cylinder', 'cone', 'torus', 'octahedron'];
    const randomType = objectTypes[Math.floor(Math.random() * objectTypes.length)];
    
    let geometry;
    const baseSize = 0.3 + Math.random() * 0.4; // Random size between 0.3 and 0.7
    
    switch (randomType) {
      case 'box':
        geometry = new THREE.BoxGeometry(baseSize, baseSize, baseSize);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(baseSize * 0.7, 8, 6);
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(baseSize * 0.5, baseSize * 0.5, baseSize * 1.2, 8);
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(baseSize * 0.6, baseSize * 1.2, 8);
        break;
      case 'torus':
        geometry = new THREE.TorusGeometry(baseSize * 0.4, baseSize * 0.2, 6, 8);
        break;
      case 'octahedron':
        geometry = new THREE.OctahedronGeometry(baseSize * 0.8);
        break;
      default:
        geometry = new THREE.BoxGeometry(baseSize, baseSize, baseSize);
    }
    
    // Create material with subtle color variation
    const colorVariation = new THREE.Color(roomColor);
    colorVariation.offsetHSL(0, 0, (Math.random() - 0.5) * 0.3); // Slight brightness variation
    
    const material = new THREE.MeshStandardMaterial({
      color: colorVariation,
      metalness: 0.1 + Math.random() * 0.3,
      roughness: 0.3 + Math.random() * 0.4,
      emissive: colorVariation,
      emissiveIntensity: 0.05 + Math.random() * 0.1
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    return mesh;
  }

  function createBox(x, y, z, rowIndex, colIndex) {
    const boxSize = 4;
    const roomDepth = 6;
    const frameThickness = 0.3;
    const frameInset = 0.4;
    const boxGroup = new THREE.Group();

      // Black greyish color palette
  const colors = {
      darkGrey1: 0x2a2a2a,
      darkGrey2: 0x333333,
      darkGrey3: 0x3a3a3a,
      darkGrey4: 0x404040,
      darkGrey5: 0x2d2d2d,
      darkGrey6: 0x363636
  };

  // Assign colors based on position in grid
  const colorKeys = Object.keys(colors);
  const colorIndex = (rowIndex * 4 + colIndex) % colorKeys.length;
  const roomColor = colors[colorKeys[colorIndex]];

    // Create material for the box frames (darker metallic grey)
    const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.8,    // Very metallic
        roughness: 0.4,    // Slightly rougher for more realistic look
        side: THREE.DoubleSide,
        envMapIntensity: 1.2, // Enhance reflectivity
    });

    // Create gradient texture for interior walls
    const gradientCanvas = document.createElement('canvas');
    gradientCanvas.width = 256;
    gradientCanvas.height = 256;
    const ctx = gradientCanvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    
    // Convert hex color to RGB for gradient
    const mainColor = new THREE.Color(roomColor);
    const lighterColor = mainColor.clone().multiplyScalar(3.8); // Much brighter top
    const midColor = mainColor.clone().multiplyScalar(1.2);
    const darkerColor = mainColor.clone().multiplyScalar(0.8);
    
    gradient.addColorStop(0, `rgb(${Math.round(lighterColor.r * 255)}, ${Math.round(lighterColor.g * 255)}, ${Math.round(lighterColor.b * 255)})`);
    gradient.addColorStop(0.3, `rgb(${Math.round(midColor.r * 255)}, ${Math.round(midColor.g * 255)}, ${Math.round(midColor.b * 255)})`);
    gradient.addColorStop(0.7, `rgb(${Math.round(mainColor.r * 255)}, ${Math.round(mainColor.g * 255)}, ${Math.round(mainColor.b * 255)})`);
    gradient.addColorStop(1, `rgb(${Math.round(darkerColor.r * 255)}, ${Math.round(darkerColor.g * 255)}, ${Math.round(darkerColor.b * 255)})`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const gradientTexture = new THREE.CanvasTexture(gradientCanvas);
    gradientTexture.needsUpdate = true;

    // Create material for the interior (darker tone)
    const interiorMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a2a,
        metalness: 0.3,
        roughness: 0.4,
        side: THREE.DoubleSide,
        map: gradientTexture,
        emissive: roomColor,
        emissiveIntensity: 0.2 // Subtle glow
    });

    // Create the room structure (interior walls)
    const faces = [
        // Back wall (gradient)
        { pos: [0, 0, -roomDepth], rot: [0, 0, 0], size: [boxSize, boxSize], mat: interiorMaterial },
        // Left wall (gradient)
        { pos: [-boxSize/2, 0, -roomDepth/2], rot: [0, Math.PI/2, 0], size: [roomDepth, boxSize], mat: interiorMaterial },
        // Right wall (gradient)
        { pos: [boxSize/2, 0, -roomDepth/2], rot: [0, -Math.PI/2, 0], size: [roomDepth, boxSize], mat: interiorMaterial },
        // Top wall (gradient)
        { pos: [0, boxSize/2, -roomDepth/2], rot: [-Math.PI/2, 0, 0], size: [boxSize, roomDepth], mat: interiorMaterial },
        // Bottom wall (gradient)
        { pos: [0, -boxSize/2, -roomDepth/2], rot: [Math.PI/2, 0, 0], size: [boxSize, roomDepth], mat: interiorMaterial }
    ];

    // Create interior faces
    faces.forEach(face => {
        const geometry = new THREE.PlaneGeometry(face.size[0], face.size[1]);
        const wall = new THREE.Mesh(geometry, face.mat);
        wall.position.set(...face.pos);
        wall.rotation.set(...face.rot);
        wall.castShadow = true;
        wall.receiveShadow = true;
        boxGroup.add(wall);
    });

    // Create metallic frame segments
    const frameSegments = [
        // Top frame
        { pos: [0, boxSize/2 - frameThickness/2, -frameInset], size: [boxSize, frameThickness], rot: [0, 0, 0] },
        // Bottom frame
        { pos: [0, -boxSize/2 + frameThickness/2, -frameInset], size: [boxSize, frameThickness], rot: [0, 0, 0] },
        // Left frame
        { pos: [-boxSize/2 + frameThickness/2, 0, -frameInset], size: [frameThickness, boxSize - frameThickness*2], rot: [0, 0, 0] },
        // Right frame
        { pos: [boxSize/2 - frameThickness/2, 0, -frameInset], size: [frameThickness, boxSize - frameThickness*2], rot: [0, 0, 0] }
    ];

    // Create frame with metallic material
    frameSegments.forEach(segment => {
        const geometry = new THREE.PlaneGeometry(segment.size[0], segment.size[1]);
        const frame = new THREE.Mesh(geometry, frameMaterial);
        frame.position.set(...segment.pos);
        frame.rotation.set(...segment.rot);
        frame.castShadow = true;
        frame.receiveShadow = true;
        boxGroup.add(frame);
    });

    // Add brighter white ceiling light for better visibility
    const ceilingLight = new THREE.RectAreaLight(0xffffff, 8, boxSize * 0.8, boxSize * 0.8); // Increased intensity
    ceilingLight.position.set(0, boxSize/2 - 0.1, -roomDepth/2);
    ceilingLight.rotation.x = Math.PI;
    boxGroup.add(ceilingLight);

    // Add brighter point light for overall illumination
    const pointLight = new THREE.PointLight(0xffffff, 1.5, roomDepth * 1.5); // Increased intensity
    pointLight.position.set(0, boxSize/2 - 1, -roomDepth/2); // Moved higher up
    boxGroup.add(pointLight);

    // Create square ring geometry for interior illumination
    const createSquareRing = (innerSize, outerSize) => {
      const shape = new THREE.Shape();
      const halfOuter = outerSize / 2;
      const halfInner = innerSize / 2;
      
      // Outer square
      shape.moveTo(-halfOuter, -halfOuter);
      shape.lineTo(halfOuter, -halfOuter);
      shape.lineTo(halfOuter, halfOuter);
      shape.lineTo(-halfOuter, halfOuter);
      shape.lineTo(-halfOuter, -halfOuter);
      
      // Inner square hole
      const hole = new THREE.Path();
      hole.moveTo(-halfInner, -halfInner);
      hole.lineTo(halfInner, -halfInner);
      hole.lineTo(halfInner, halfInner);
      hole.lineTo(-halfInner, halfInner);
      hole.lineTo(-halfInner, -halfInner);
      shape.holes.push(hole);
      
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12, // Much thinner square ring
        bevelEnabled: false
      });
      
      return geometry;
    };

    // Add emissive square ring for interior illumination
    const ringGeometry = createSquareRing(
      boxSize * 0.4, // Inner square size
      boxSize * 0.6  // Outer square size
    );
    
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x87CEEB, // Light blue color
      transparent: true,
      opacity: 0.64,
      side: THREE.DoubleSide,
      emissive: 0x87CEEB, // Light blue emissive glow
      emissiveIntensity: .8
    });
    
    const emissiveRing = new THREE.Mesh(ringGeometry, ringMaterial);
    emissiveRing.position.set(0, 0, -roomDepth + 0.1); // Position at the back wall
    // No rotation needed - square ring faces forward by default
    boxGroup.add(emissiveRing);

    // Add additional glow effect with a larger, more transparent square ring
    const glowGeometry = createSquareRing(
      boxSize * 0.3, // Inner square size
      boxSize * 0.6  // Outer square size
    );
    
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x87CEEB, // Light blue color
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
      emissive: 0x87CEEB, // Light blue emissive glow
      emissiveIntensity: 0.5
    });
    
    const glowRing = new THREE.Mesh(glowGeometry, glowMaterial);
    glowRing.position.set(0, 0, -roomDepth + 0.05); // Slightly in front of main ring
    // No rotation needed - square ring faces forward by default
    boxGroup.add(glowRing);

    // Add basic objects to fill the box space
    const objectsGroup = new THREE.Group();
    const objectCount = Math.floor(Math.random() * 8) + 4; // 4-11 objects per box
    
    for (let i = 0; i < objectCount; i++) {
      const object = createBasicObject(roomColor);
      
      // Random position within the box bounds
      const randomX = (Math.random() - 0.5) * (boxSize * 0.8);
      const randomY = (Math.random() - 0.5) * (boxSize * 0.8);
      const randomZ = -Math.random() * (roomDepth * 0.8) - 0.5;
      
      object.position.set(randomX, randomY, randomZ);
      
      // Random rotation
      object.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      
      objectsGroup.add(object);
    }
    
    boxGroup.add(objectsGroup);

    boxGroup.position.set(x, y, z);
    boxGroup.visible = false;

    // Store references for animations
    boxGroup.userData.frameMaterial = frameMaterial;
    boxGroup.userData.interiorMaterial = interiorMaterial;
    boxGroup.userData.lights = [ceilingLight, pointLight];
    boxGroup.userData.rings = [emissiveRing, glowRing];
    boxGroup.userData.ringMaterials = [ringMaterial, glowMaterial];
    boxGroup.userData.objectsGroup = objectsGroup;

    return boxGroup;
  }

  function createVolumetricFog() {
    // Create high-resolution fog geometry - multiple layers for volumetric effect
    const fogGeometry = new THREE.PlaneGeometry(200, 200, 64, 64);
    
    // Create high-resolution noise texture for fog variation
    const noiseCanvas = document.createElement('canvas');
    noiseCanvas.width = 2048;
    noiseCanvas.height = 2048;
    const noiseCtx = noiseCanvas.getContext('2d');
    
    // Generate Perlin-like noise
    const imageData = noiseCtx.createImageData(2048, 2048);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % 2048;
      const y = Math.floor((i / 4) / 2048);
      
      // High-resolution noise function with more octaves
      const noise = Math.sin(x * 0.005) * Math.cos(y * 0.005) + 
                   Math.sin(x * 0.015) * Math.cos(y * 0.015) * 0.7 +
                   Math.sin(x * 0.035) * Math.cos(y * 0.035) * 0.5 +
                   Math.sin(x * 0.07) * Math.cos(y * 0.07) * 0.3 +
                   Math.sin(x * 0.14) * Math.cos(y * 0.14) * 0.15;
      
      const value = (noise + 1) * 0.5; // Normalize to 0-1
      const alpha = value * 0.3 + 0.1; // Vary opacity
      
      data[i] = 200;     // R
      data[i + 1] = 200; // G  
      data[i + 2] = 220; // B
      data[i + 3] = alpha * 255; // A
    }
    
    noiseCtx.putImageData(imageData, 0, 0);
    const noiseTexture = new THREE.CanvasTexture(noiseCanvas);
    noiseTexture.wrapS = THREE.RepeatWrapping;
    noiseTexture.wrapT = THREE.RepeatWrapping;
    noiseTexture.repeat.set(2, 2);
    noiseTexture.generateMipmaps = false;
    noiseTexture.minFilter = THREE.LinearFilter;
    noiseTexture.magFilter = THREE.LinearFilter;
    
    // Create multiple fog layers at different heights
    const fogLayers = [];
    const layerCount = 12;
    const layerHeight = 0.3;
    
    for (let i = 0; i < layerCount; i++) {
      const fogMaterial = new THREE.MeshBasicMaterial({
        map: noiseTexture,
        transparent: true,
        opacity: 0.12 - (i * 0.008), // Decrease opacity with height
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      
      const fogMesh = new THREE.Mesh(fogGeometry, fogMaterial);
      fogMesh.rotation.x = -Math.PI / 2;
      fogMesh.position.y = i * layerHeight;
      fogMesh.position.z = -10; // Offset slightly back
      
      // Add slight random rotation for variation
      fogMesh.rotation.z = (Math.random() - 0.5) * 0.1;
      
      scene.add(fogMesh);
      fogLayers.push(fogMesh);
    }
    
    // Store fog layers for animation
    scene.userData.fogLayers = fogLayers;
  }

  function createSnowEffect() {
    // Create snow particle system
    const snowGeometry = new THREE.BufferGeometry();
    const snowCount = 2000;
    const positions = new Float32Array(snowCount * 3);
    const velocities = new Float32Array(snowCount * 3);
    const sizes = new Float32Array(snowCount);

    // Initialize snow particles
    for (let i = 0; i < snowCount; i++) {
      const i3 = i * 3;
      
      // Random positions across a wide area
      positions[i3] = (Math.random() - 0.5) * 200; // x
      positions[i3 + 1] = Math.random() * 100 + 50; // y (start above ground)
      positions[i3 + 2] = (Math.random() - 0.5) * 200; // z
      
      // Random velocities for falling motion
      velocities[i3] = (Math.random() - 0.5) * 0.5; // x drift
      velocities[i3 + 1] = -Math.random() * 2 - 1; // y fall speed
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.5; // z drift
      
      // Random sizes
      sizes[i] = Math.random() * 0.5 + 0.1;
    }

    snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    snowGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    snowGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Create snow material
    const snowMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });

    // Create snow particle system
    const snowSystem = new THREE.Points(snowGeometry, snowMaterial);
    scene.add(snowSystem);
    snowParticles.push(snowSystem);

    // Store reference for animation
    snowSystem.userData = {
      positions: positions,
      velocities: velocities,
      sizes: sizes,
      count: snowCount
    };
  }

  function createBoxes() {
    const spacing = {
        x: 12,
        z: 15
    };
    
    const grid = {
        rows: boxContent.length,
        cols: boxContent[0].length
    };
    
    const totalWidth = spacing.x * (grid.cols - 1);
    const startX = -totalWidth / 2;
    const startZ = 0;

    boxes = [];
    
    for(let row = 0; row < grid.rows; row++) {
        for(let col = 0; col < grid.cols; col++) {
            const x = startX + (col * spacing.x);
            const y = 2;
            const z = startZ - (row * spacing.z);
            
            const box = createBox(x, y, z, row, col);
            boxes.push({
                mesh: box,
                row: row,
                col: col,
                content: boxContent[row][col]
            });
            scene.add(box);
        }
    }
  }

  function setupEntranceAnimation() {
    // Create entrance timeline
    const entranceTimeline = gsap.timeline({
        delay: 0.2,
        onComplete: () => {
            // Enable mouse control after animation
            document.addEventListener('mousemove', onMouseMove);
            // Start box reveal timeline after camera is in position
            setupAnimationTimeline();
        }
    });

    // Store initial target position for smooth transition
    const targetCameraPos = {
        x: 0,
        y: 2,
        z: 14
    };

    // Ensure camera starts from high position
    camera.position.set(0, 30, 20);
    camera.lookAt(0, 0, 0);

    // First phase: Hold and look down
    entranceTimeline.to(camera.position, {
        x: 0,
        y: 25,
        z: 20,
        duration: 1,
        ease: "power2.inOut",
        onUpdate: () => {
            camera.lookAt(0, 0, 0);
        }
    });

    // // Second phase: Rotate around to view angle
    // entranceTimeline.to(camera.position, {
    //     x: 15,
    //     y: 20,
    //     z: 15,
    //     duration: 1.5,
    //     ease: "power2.inOut",
    //     onUpdate: () => {
    //         camera.lookAt(0, 0, 0);
    //     }
    // });

    // Final phase: Sweep down to the final position
    entranceTimeline.to(camera.position, {
        x: targetCameraPos.x,
        y: targetCameraPos.y,
        z: targetCameraPos.z,
        duration: 2,
        ease: "power2.inOut",
        onUpdate: () => {
            const progress = entranceTimeline.progress();
            const targetY = Math.max(0, 2 * (1 - progress));
            camera.lookAt(0, targetY, 0);
        }
    });

    // Disable mouse control during entrance animation
    targetRotation.x = 0;
    targetRotation.y = 0;
    currentRotation.x = 0;
    currentRotation.y = 0;
    document.removeEventListener('mousemove', onMouseMove);
  }

  function setupAnimationTimeline() {
    timeline = gsap.timeline();

    // 1. Reveal boxes row by row with delay
    boxes.forEach((box, index) => {
        timeline.to(box.mesh, {
            visible: true,
            duration: 0.01
        }, box.row * 0.3 + box.col * 0.1);

        timeline.to(box.mesh.userData.lights, {
            intensity: 1.0,
            duration: 1,
            ease: "power2.inOut"
        }, box.row * 0.3 + box.col * 0.1);

        // Animate ring appearance
        timeline.to(box.mesh.userData.ringMaterials, {
            opacity: 0.8,
            duration: 1.5,
            ease: "power2.out"
        }, box.row * 0.3 + box.col * 0.1);
    });

    // Show initial row text with delay
    timeline.call(() => {
        const firstRow = boxes.filter(box => box.row === 0);
        firstRow.forEach((box, index) => {
            setTimeout(() => {
                showBoxText(box.content.title, box.content.subtitle, box);
            }, index * 200); // Stagger text appearance
        });
    }, [], "+=0.5");
  }

  function onMouseMove(event) {
    // Convert mouse position to normalized coordinates (-1 to 1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
    
    // Set target rotation with limits
    targetRotation.x = -mouse.y * ROTATION_LIMIT;
    targetRotation.y = mouse.x * ROTATION_LIMIT;
  }

  function updateCameraPosition() {
    // Only update based on mouse when entrance animation is complete
    if (!gsap.isTweening(camera.position)) {
      // Store previous camera position for movement calculation
      lastCameraPosition.x = camera.position.x;
      lastCameraPosition.y = camera.position.y;
      lastCameraPosition.z = camera.position.z;
      
      // Smooth camera movement (lerp)
      currentRotation.x += (targetRotation.x - currentRotation.x) * LERP_FACTOR;
      currentRotation.y += (targetRotation.y - currentRotation.y) * LERP_FACTOR;
      
      // Smooth scroll movement
      currentScrollPosition += (targetScrollPosition - currentScrollPosition) * SCROLL_EASE;
      
      // Add subtle random shake
      shakeOffset.x = (Math.random() - 0.5) * SHAKE_INTENSITY;
      shakeOffset.y = (Math.random() - 0.5) * SHAKE_INTENSITY;
      
      // Calculate camera position
      const distance = 14;
      const baseY = 2;
      const baseZ = 10;
      
      // Apply rotation, scroll position, and shake
      camera.position.x = Math.sin(currentRotation.y + shakeOffset.x) * distance;
      camera.position.z = baseZ - currentScrollPosition;
      camera.position.y = baseY + Math.sin(currentRotation.x + shakeOffset.y) * 2;
      
      // Calculate camera movement for overlay tilt
      cameraMovement.x = (camera.position.x - lastCameraPosition.x) * 0.1;
      cameraMovement.y = (camera.position.y - lastCameraPosition.y) * 0.1;
      
      // Clamp movement values
      cameraMovement.x = Math.max(-1, Math.min(1, cameraMovement.x));
      cameraMovement.y = Math.max(-1, Math.min(1, cameraMovement.y));
      
      // Update scroll state
      if (Math.abs(targetScrollPosition - currentScrollPosition) < 0.01) {
        isScrolling = false;
      }
      
      // Look slightly downward at the current row
      camera.lookAt(0, 0, -currentScrollPosition - 10);

      // Update all text orientations to face camera with adjusted rotation
      Object.values(textMeshes).forEach(textGroup => {
        if (textGroup && textGroup.lookAt) {
          textGroup.lookAt(camera.position);
          textGroup.rotation.y += Math.PI; // Fix text orientation
          
          // Keep text level for better readability
          textGroup.rotation.x = 0;
          textGroup.rotation.z = 0;
        }
      });
      
      // Update button hover effects
      updateButtonHoverEffects();
      
      // Update overlay tilt
      updateOverlayTilt();
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (renderer && scene && camera) {
      updateCameraPosition();
      updateSnowParticles();
      updateRingAnimations();
      renderer.render(scene, camera);
    }
  }

  function updateRingAnimations() {
    const time = Date.now() * 0.001;
    
    boxes.forEach(box => {
      if (box.mesh.userData.rings && box.mesh.userData.ringMaterials) {
        const rings = box.mesh.userData.rings;
        const materials = box.mesh.userData.ringMaterials;
        
        // Add subtle pulsing effect to the rings
        const pulseIntensity = 0.3 + 0.2 * Math.sin(time * 2 + box.row + box.col);
        
        materials.forEach((material, index) => {
          if (material) {
            material.emissiveIntensity = index === 0 ? pulseIntensity : pulseIntensity * 0.7;
          }
        });
        
        // Add subtle rotation to the square rings
        rings.forEach((ring, index) => {
          if (ring) {
            ring.rotation.z = Math.sin(time * 0.5 + index) * 0.05; // Reduced rotation for square rings
          }
        });
      }
      
      // Animate objects inside the box
      if (box.mesh.userData.objectsGroup) {
        const objects = box.mesh.userData.objectsGroup.children;
        objects.forEach((object, index) => {
          if (object) {
            // Subtle floating animation
            object.position.y += Math.sin(time * 2 + index) * 0.001;
            
            // Very slow rotation
            object.rotation.x += 0.002;
            object.rotation.y += 0.003;
            object.rotation.z += 0.001;
          }
        });
      }
    });
    
    // Animate fog layers
    updateFogAnimation(time);
  }

  function updateFogAnimation(time) {
    if (scene.userData.fogLayers) {
      scene.userData.fogLayers.forEach((fogLayer, index) => {
        if (fogLayer && fogLayer.material) {
          // Slow drift animation
          fogLayer.position.x = Math.sin(time * 0.1 + index) * 2;
          fogLayer.position.z = Math.cos(time * 0.15 + index) * 1.5;
          
          // Subtle rotation
          fogLayer.rotation.z += 0.0005;
          
          // Vary opacity slightly
          const baseOpacity = 0.12 - (index * 0.008);
          fogLayer.material.opacity = baseOpacity + Math.sin(time * 0.5 + index) * 0.015;
        }
      });
    }
  }

  function updateOverlayTilt() {
    // Expose camera movement to global scope for HTML overlay
    if (typeof window !== 'undefined') {
      window.cameraMovement = cameraMovement;
    }
  }

  function updateSnowParticles() {
    snowParticles.forEach(snowSystem => {
      const positions = snowSystem.userData.positions;
      const velocities = snowSystem.userData.velocities;
      const count = snowSystem.userData.count;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        
        // Update positions based on velocities
        positions[i3] += velocities[i3] * 0.016; // x
        positions[i3 + 1] += velocities[i3 + 1] * 0.016; // y
        positions[i3 + 2] += velocities[i3 + 2] * 0.016; // z
        
        // Reset particles that have fallen below ground level
        if (positions[i3 + 1] < -10) {
          positions[i3] = (Math.random() - 0.5) * 200; // x
          positions[i3 + 1] = Math.random() * 50 + 100; // y (reset above ground)
          positions[i3 + 2] = (Math.random() - 0.5) * 200; // z
        }
        
        // Add some wind effect
        positions[i3] += Math.sin(Date.now() * 0.001 + i) * 0.01;
        positions[i3 + 2] += Math.cos(Date.now() * 0.001 + i) * 0.01;
      }

      // Mark positions as needing update
      snowSystem.geometry.attributes.position.needsUpdate = true;
    });
  }

  function createTextElement(text, color, size, isTitle = true) {
    const textMaterial = new THREE.MeshPhongMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 1,
      emissive: color,
      emissiveIntensity: 1.2
    });

    const font = new THREE.FontLoader().parse(THREE.FontUtils.helvetiker);
    const geometry = new THREE.TextGeometry(text, {
      font: font,
      size: size,
      height: 0.1,
      curveSegments: 12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 5
    });

    geometry.computeBoundingBox();
    geometry.center();

    const textMesh = new THREE.Mesh(geometry, textMaterial);
    textMesh.castShadow = true;
    
    return textMesh;
  }

  function createEnterButton() {
    const buttonGroup = new THREE.Group();
    
    // Button background
    const buttonGeometry = new THREE.RoundedBoxGeometry(1.2, 0.4, 0.1, 2, 0.1);
    const buttonMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const buttonBg = new THREE.Mesh(buttonGeometry, buttonMaterial);
    buttonGroup.add(buttonBg);
    
    // Button outline
    const outlineGeometry = new THREE.RoundedBoxGeometry(1.2, 0.4, 0.1, 2, 0.1);
    const outlineMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      wireframe: true
    });
    const buttonOutline = new THREE.Mesh(outlineGeometry, outlineMaterial);
    buttonGroup.add(buttonOutline);
    
    // Button text
    const enterText = createTextElement("Enter", 0xffffff, 0.3, false);
    enterText.position.z = 0.05;
    buttonGroup.add(enterText);
    
    // Store references for hover effects
    buttonGroup.userData.background = buttonBg;
    buttonGroup.userData.outline = buttonOutline;
    buttonGroup.userData.text = enterText;
    buttonGroup.userData.isHovered = false;
    
    return buttonGroup;
  }

  function addText(text, x, y, z, color = 0xffffff, size = 0.5, isTitle = true) {
    console.log('Attempting to add text:', text);
    // Create a more visible background plane
    const tooltipMaterial = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
    });

    const textMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 1,
        emissive: color,
        emissiveIntensity: 1.2 // Higher emissive intensity for better visibility
    });

    // Use the preloaded Helvetiker font
    const font = new THREE.FontLoader().parse(THREE.FontUtils.helvetiker);
    
    const geometry = new THREE.TextGeometry(text, {
        font: font,
        size: size,
        height: 0.1,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelSegments: 5
    });

    geometry.computeBoundingBox();
    const textWidth = geometry.boundingBox.max.x - geometry.boundingBox.min.x;
    const textHeight = geometry.boundingBox.max.y - geometry.boundingBox.min.y;
    geometry.center();

    // Create background plane larger than text
    const padding = 0.6;
    const planeGeometry = new THREE.PlaneGeometry(
        textWidth + padding,
        textHeight + padding
    );
    const tooltipBg = new THREE.Mesh(planeGeometry, tooltipMaterial);
    
    const textMesh = new THREE.Mesh(geometry, textMaterial);
    textMesh.castShadow = true;
    
    // Create a group to hold both the background and text
    const tooltipGroup = new THREE.Group();
    tooltipGroup.add(tooltipBg);
    tooltipGroup.add(textMesh);
    
    // Position the group in front of the box
    tooltipGroup.position.set(x, y, z);
    tooltipGroup.userData.isTitle = isTitle;
    
    scene.add(tooltipGroup);
    textMeshes[text] = tooltipGroup;

    // Animate tooltip appearance with higher initial opacity
    gsap.fromTo([textMaterial, tooltipMaterial],
        {
            opacity: 0
        },
        {
            opacity: isTitle ? 1 : 0.9,
            duration: 0.5,
            ease: "power2.out",
            delay: isTitle ? 0 : 0.2
        }
    );

    // Add subtle floating animation
    gsap.to(tooltipGroup.position, {
        y: tooltipGroup.position.y + (isTitle ? 0.2 : 0.15),
        duration: isTitle ? 3 : 2.5,
        ease: "power1.inOut",
        yoyo: true,
        repeat: -1
    });

    console.log('Tooltip added to scene:', text);
  }

  let touchStartY = 0;
  function handleTouchStart(event) {
    touchStartY = event.touches[0].clientY;
  }

  function handleTouchMove(event) {
    event.preventDefault();
    const touchY = event.touches[0].clientY;
    const delta = touchStartY - touchY;
    
    if (Math.abs(delta) > 50) { // Threshold for touch scroll
      handleScrollInput(delta > 0 ? 1 : -1);
      touchStartY = touchY;
    }
  }

  function handleScroll(event) {
    event.preventDefault();
    const now = Date.now();
    if (now - lastScrollTime < SCROLL_COOLDOWN || isScrolling) return;
    
    const direction = Math.sign(event.deltaY);
    handleScrollInput(direction);
  }

  function handleScrollInput(direction) {
    const nextIndex = currentScrollIndex + direction;
    const totalRows = boxContent.length;
    
    if (nextIndex >= 0 && nextIndex < totalRows) {
      lastScrollTime = Date.now();
      currentScrollIndex = nextIndex;
      targetScrollPosition = currentScrollIndex * 15; // Match row spacing
      isScrolling = true;
      
      // Hide all texts first
      Object.values(textMeshes).forEach(mesh => {
        gsap.to(mesh.material, {
          opacity: 0,
          duration: 0.3,
          ease: "power2.inOut"
        });
      });

      // Show text only for the two active boxes in current row
      setTimeout(() => {
        const currentRow = boxes.filter(box => box.row === currentScrollIndex);
        // Only show text for the first two boxes in the current row
        const activeBoxes = currentRow.slice(0, 2);
        activeBoxes.forEach((box, index) => {
          setTimeout(() => {
            showBoxText(box.content.title, box.content.subtitle, box.mesh);
          }, index * 200); // Stagger text appearance
        });
      }, 300);
    }
  }

  function animateTextIn(textGroup) {
    // Start with invisible
    textGroup.children.forEach(child => {
      if (child.material) {
        child.material.opacity = 0;
      }
    });
    
    // Animate in
    gsap.to(textGroup.children.map(child => child.material), {
      opacity: 1,
      duration: 0.8,
      ease: "power2.out",
      stagger: 0.1
    });
    
    // Add floating animation
    gsap.to(textGroup.position, {
      y: textGroup.position.y + 0.2,
      duration: 2,
      ease: "power1.inOut",
      yoyo: true,
      repeat: -1
    });
  }

  function animateTextOut(textGroup, callback) {
    gsap.to(textGroup.children.map(child => child.material), {
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
      onComplete: () => {
        scene.remove(textGroup);
        if (callback) callback();
      }
    });
  }

  function updateButtonHoverEffects() {
    const time = Date.now() * 0.001;
    
    Object.values(textMeshes).forEach(textGroup => {
      if (textGroup && textGroup.children) {
        textGroup.children.forEach(child => {
          if (child.userData && child.userData.outline) {
            const button = child;
            const outline = button.userData.outline;
            
            // Add subtle pulsing effect to outline
            const pulseScale = 1 + Math.sin(time * 3) * 0.05;
            outline.scale.setScalar(pulseScale);
            
            // Add hover detection (simplified - could be enhanced with raycasting)
            const distance = camera.position.distanceTo(textGroup.position);
            if (distance < 8 && !button.userData.isHovered) {
              button.userData.isHovered = true;
              gsap.to(outline.scale, {
                x: 1.2,
                y: 1.2,
                z: 1.2,
                duration: 0.3,
                ease: "power2.out"
              });
            } else if (distance >= 8 && button.userData.isHovered) {
              button.userData.isHovered = false;
              gsap.to(outline.scale, {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.3,
                ease: "power2.out"
              });
            }
          }
        });
      }
    });
  }

  function showBoxText(title, subtitle, box) {
    const boxPosition = box.position;
    const boxId = `${box.position.x}_${box.position.y}_${box.position.z}`;
    
    // Remove old text if it exists
    if (textMeshes[`${boxId}_group`]) {
      animateTextOut(textMeshes[`${boxId}_group`]);
    }
    
    // Create text group for this box
    const textGroup = new THREE.Group();
    textGroup.position.set(boxPosition.x, boxPosition.y, boxPosition.z + 3);
    
    // Add title
    const titleElement = createTextElement(title, 0xffffff, 1.2, true);
    titleElement.position.set(0, 1.5, 0);
    textGroup.add(titleElement);
    
    // Add subtitle
    const subtitleElement = createTextElement(subtitle, 0xcccccc, 0.8, false);
    subtitleElement.position.set(0, 0.5, 0);
    textGroup.add(subtitleElement);
    
    // Add enter button
    const buttonElement = createEnterButton();
    buttonElement.position.set(0, -0.5, 0);
    textGroup.add(buttonElement);
    
    // Store references
    textMeshes[`${boxId}_group`] = textGroup;
    
    scene.add(textGroup);
    
    // Animate in
    animateTextIn(textGroup);
  }

  // Initialize when ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();