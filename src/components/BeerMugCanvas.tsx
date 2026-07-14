import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function BeerMugCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // --- 1. SCENE, CAMERA, RENDERER ---
    const scene = new THREE.Scene();
    
    // Position camera slightly further back and centered to prevent any top/bottom clipping!
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // --- 2. MAIN MUG GROUP (Perfectly scaled down to fit cleanly inside the visual container!) ---
    const mugGroup = new THREE.Group();
    mugGroup.scale.set(0.85, 0.85, 0.85); // elegant scaling to fit nicely
    scene.add(mugGroup);

    // --- 3. HIGH-END PROCEDURAL REFLECTION MAP (For luxury glass/liquid glints) ---
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const envCtx = envCanvas.getContext('2d')!;
    
    // Rich gradient reflecting deep pub atmosphere
    const bgGrad = envCtx.createLinearGradient(0, 0, 0, envCanvas.height);
    bgGrad.addColorStop(0, '#150601');
    bgGrad.addColorStop(0.5, '#2e1205');
    bgGrad.addColorStop(1, '#070301');
    envCtx.fillStyle = bgGrad;
    envCtx.fillRect(0, 0, envCanvas.width, envCanvas.height);

    // Golden pub hanging lamp reflection window
    const windowGrad = envCtx.createLinearGradient(140, 0, 200, 0);
    windowGrad.addColorStop(0, 'rgba(255, 230, 180, 0)');
    windowGrad.addColorStop(0.5, 'rgba(255, 195, 60, 0.98)');
    windowGrad.addColorStop(1, 'rgba(255, 230, 180, 0)');
    envCtx.fillStyle = windowGrad;
    envCtx.fillRect(140, 0, 60, envCanvas.height);

    // Dynamic blue neon reflection
    envCtx.filter = 'blur(40px)';
    envCtx.fillStyle = '#00f0ff';
    envCtx.beginPath();
    envCtx.arc(380, 70, 70, 0, Math.PI * 2);
    envCtx.fill();

    // Dynamic red neon reflection
    envCtx.fillStyle = '#ff1e56';
    envCtx.beginPath();
    envCtx.arc(440, 180, 60, 0, Math.PI * 2);
    envCtx.fill();

    const envTexture = new THREE.CanvasTexture(envCanvas);
    envTexture.mapping = THREE.EquirectangularReflectionMapping;
    const envMap = pmremGenerator.fromEquirectangular(envTexture).texture;
    scene.environment = envMap;

    // --- 4. LIGHTING SYSTEM ---
    const ambientLight = new THREE.AmbientLight(0xfff5eb, 0.75);
    scene.add(ambientLight);

    // Main key light casting beautiful shadows
    const keyLight = new THREE.DirectionalLight(0xffcc88, 3.8);
    keyLight.position.set(-4, 5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0003;
    scene.add(keyLight);

    // High intensity rim light for the magical golden edges
    const rimLight = new THREE.DirectionalLight(0xff6600, 14.0);
    rimLight.position.set(5, 3, -6);
    scene.add(rimLight);

    // Internal volumetric point light inside the liquid to make the beer glow
    const liquidLight = new THREE.PointLight(0xffaa00, 7.0, 5);
    liquidLight.position.set(0, 0, 0);
    mugGroup.add(liquidLight);

    // Highlight light projected directly onto the wood table under the mug to simulate glass refraction pool
    const tableReflectionLight = new THREE.PointLight(0xff5500, 6.0, 4.5);
    tableReflectionLight.position.set(0, -1.82, 0.8);
    scene.add(tableReflectionLight);

    // --- 5. PROCEDURAL TEXTURES ---
    // Foam cell texture bump map
    const foamNoiseCanvas = document.createElement('canvas');
    foamNoiseCanvas.width = 256;
    foamNoiseCanvas.height = 256;
    const fCtx = foamNoiseCanvas.getContext('2d')!;
    fCtx.fillStyle = '#808080';
    fCtx.fillRect(0, 0, 256, 256);
    fCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    fCtx.lineWidth = 1.2;
    for (let i = 0; i < 2000; i++) {
      const rx = Math.random() * 256;
      const ry = Math.random() * 256;
      const r = 1 + Math.random() * 4.5;
      fCtx.beginPath();
      fCtx.arc(rx, ry, r, 0, Math.PI * 2);
      fCtx.stroke();
      fCtx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      fCtx.beginPath();
      fCtx.arc(rx, ry, r - 0.5, 0, Math.PI * 2);
      fCtx.fill();
    }
    const foamNoiseTex = new THREE.CanvasTexture(foamNoiseCanvas);
    foamNoiseTex.wrapS = THREE.RepeatWrapping;
    foamNoiseTex.wrapT = THREE.RepeatWrapping;
    foamNoiseTex.repeat.set(4, 4);

    // --- 6. MATERIALS ---
    // Highly refractive, thick, crystal clear glass
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.012,
      metalness: 0.05,
      transmission: 0.99,
      ior: 1.54,
      thickness: 0.22,
      transparent: true,
      opacity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      side: THREE.DoubleSide,
      envMapIntensity: 3.2,
    });

    // Saturated glowing deep dark stout beer material (made solid/opaque so it pops brilliantly and realistically!)
    const beerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x160a03, // Rich deep dark mahogany stout beer color!
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.0, // Solid body prevents transparent rendering glitches
      ior: 1.35,
      thickness: 0.15,
      emissive: 0x942d00, // Deep warm amber crimson back-glow when lit!
      emissiveIntensity: 1.25,
      transparent: false, // Solid opaque for flawless depth through the glass!
      opacity: 1.0,
      envMapIntensity: 2.5,
    });

    // Whipped delicious fluffy tan foam material
    const foamMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8dbca, // Gorgeous creamy tan foam crown of a premium dark beer!
      roughness: 0.72,
      metalness: 0.01,
      bumpMap: foamNoiseTex,
      bumpScale: 0.04,
    });

    // Eye materials
    const eyeScleraMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.0,
    });

    const pupilMaterial = new THREE.MeshStandardMaterial({
      color: 0x050403,
      roughness: 0.02,
      metalness: 0.1,
    });

    const highlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    const faceFeatureMaterial = new THREE.MeshStandardMaterial({
      color: 0x160c07,
      roughness: 0.4,
      metalness: 0.05,
    });

    // --- 7. GEOMETRIES & MESHES ---

    // 1. Faceted Glass Outer Mug Cylinder (with 10 rounded ridges/grooves for realism)
    const glassGeo = new THREE.CylinderGeometry(1.4, 1.4, 3.6, 80, 15, false);
    const posAttr = glassGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const angle = Math.atan2(z, x);
      const heightFactor = Math.sin(Math.PI * (y + 1.8) / 3.6);
      const rFactor = 1.0 + 0.075 * Math.sin(angle * 10) * Math.pow(heightFactor, 1.5);
      posAttr.setX(i, x * rFactor);
      posAttr.setZ(i, z * rFactor);
    }
    glassGeo.computeVertexNormals();

    const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
    glassMesh.castShadow = true;
    glassMesh.receiveShadow = true;
    mugGroup.add(glassMesh);

    // 2. Thick heavy glass base cylinder
    const baseGeo = new THREE.CylinderGeometry(1.45, 1.45, 0.45, 64);
    const baseMesh = new THREE.Mesh(baseGeo, glassMaterial);
    baseMesh.position.y = -1.65;
    baseMesh.castShadow = true;
    mugGroup.add(baseMesh);

    // 3. Thick glass handle
    const handleGeo = new THREE.TorusGeometry(1.05, 0.22, 16, 40, Math.PI * 1.1);
    const handleMesh = new THREE.Mesh(handleGeo, glassMaterial);
    handleMesh.position.set(1.28, 0, 0);
    handleMesh.rotation.z = -Math.PI * 0.55;
    handleMesh.castShadow = true;
    mugGroup.add(handleMesh);

    // 4. Faceted Amber Beer Liquid (perfectly matching inside glass ridges)
    const liquidGeo = new THREE.CylinderGeometry(1.32, 1.32, 3.1, 80, 15);
    const liqPosAttr = liquidGeo.attributes.position;
    for (let i = 0; i < liqPosAttr.count; i++) {
      const x = liqPosAttr.getX(i);
      const y = liqPosAttr.getY(i);
      const z = liqPosAttr.getZ(i);
      const angle = Math.atan2(z, x);
      const heightFactor = Math.sin(Math.PI * (y + 1.55) / 3.1);
      const rFactor = 1.0 + 0.075 * Math.sin(angle * 10) * Math.pow(heightFactor, 1.5);
      liqPosAttr.setX(i, x * rFactor);
      liqPosAttr.setZ(i, z * rFactor);
    }
    liquidGeo.computeVertexNormals();

    const liquidMesh = new THREE.Mesh(liquidGeo, beerMaterial);
    liquidMesh.position.y = -0.15;
    liquidMesh.castShadow = true;
    mugGroup.add(liquidMesh);

    // 5. Overflowing Creamy Foam Crown
    const foamGroup = new THREE.Group();
    mugGroup.add(foamGroup);

    const foamPositions = [
      // Top central whipped cream volume
      { x: 0, y: 1.6, z: 0, r: 1.38 },
      { x: -0.5, y: 1.7, z: 0.3, r: 1.15 },
      { x: 0.5, y: 1.7, z: 0.3, r: 1.15 },
      { x: 0, y: 1.8, z: -0.3, r: 1.25 },
      
      // Hanging front foam drips
      { x: -0.85, y: 1.5, z: 0.95, r: 0.8 },
      { x: 0.0, y: 1.45, z: 1.3, r: 0.78 }, 
      { x: 0.85, y: 1.5, z: 0.95, r: 0.8 },
      
      // Secondary cascades cascading down
      { x: -0.4, y: 1.22, z: 1.35, r: 0.46 },
      { x: 0.3, y: 1.12, z: 1.38, r: 0.42 },
      { x: 0.3, y: 0.82, z: 1.38, r: 0.28 }, // double dripping look
      { x: -1.2, y: 1.15, z: 0.7, r: 0.52 },
      { x: -1.25, y: 0.75, z: 0.65, r: 0.32 }, // left cascade
      
      // Outer back/side volume
      { x: -1.1, y: 1.6, z: -0.5, r: 0.9 },
      { x: 1.1, y: 1.6, z: -0.5, r: 0.9 },
      { x: 0, y: 1.6, z: -1.1, r: 1.05 },
      { x: 0.6, y: 1.55, z: -1.0, r: 0.85 },
      { x: -0.6, y: 1.55, z: -1.0, r: 0.85 },
    ];

    foamPositions.forEach((pos) => {
      const sphereGeo = new THREE.SphereGeometry(pos.r, 28, 28);
      const sphereMesh = new THREE.Mesh(sphereGeo, foamMaterial);
      sphereMesh.position.set(pos.x, pos.y, pos.z);
      sphereMesh.castShadow = true;
      sphereMesh.receiveShadow = true;
      sphereMesh.userData = { baseY: pos.y, speed: 1.2 + Math.random() * 1.8, offset: Math.random() * 10 };
      foamGroup.add(sphereMesh);
    });

    // 6. CONTINUOUS SPARKLY BEER BUBBLES FLOWING UPWARDS
    const bubbleGroup = new THREE.Group();
    mugGroup.add(bubbleGroup);

    const bubbleCount = 60; // increased count for rich sparkly flow
    const bubblesArray: THREE.Mesh[] = [];
    const bubbleGeo = new THREE.SphereGeometry(0.045, 8, 8);
    
    // Glowing golden physical bubble material
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd175,
      roughness: 0.02,
      metalness: 0.3,
      transparent: true,
      opacity: 0.95,
      emissive: 0xff9900,
      emissiveIntensity: 1.0
    });

    for (let i = 0; i < bubbleCount; i++) {
      const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 1.15;
      bubble.position.x = Math.cos(angle) * radius;
      bubble.position.z = Math.sin(angle) * radius;
      bubble.position.y = -1.4 + Math.random() * 2.8;

      const scale = 0.5 + Math.random() * 1.6;
      bubble.scale.set(scale, scale, scale);
      bubble.userData = {
        speed: 0.015 + Math.random() * 0.022,
        wobbleSpeed: 2.2 + Math.random() * 3,
        wobbleAmount: 0.003 + Math.random() * 0.006,
        offset: Math.random() * 50
      };

      bubbleGroup.add(bubble);
      bubblesArray.push(bubble);
    }

    // 7. GLISTENING CONDENSATION DROPS
    const dropGroup = new THREE.Group();
    mugGroup.add(dropGroup);

    const dropGeo = new THREE.SphereGeometry(0.04, 12, 12);
    dropGeo.scale(1, 1, 0.4);

    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.01,
      metalness: 0.1,
      transmission: 0.96,
      ior: 1.33,
      transparent: true,
      opacity: 0.92,
    });

    const dropCount = 22;
    const dropsArray: THREE.Mesh[] = [];

    for (let i = 0; i < dropCount; i++) {
      const drop = new THREE.Mesh(dropGeo, dropMat);
      const angle = -Math.PI * 0.45 + Math.random() * Math.PI * 0.9;
      const radius = 1.41;
      drop.position.x = Math.cos(angle) * radius;
      drop.position.z = Math.sin(angle) * radius;
      drop.position.y = -1.3 + Math.random() * 2.5;
      drop.rotation.y = angle;

      const scale = 0.5 + Math.random() * 1.3;
      drop.scale.set(scale, scale, scale);
      drop.userData = {
        slideSpeed: Math.random() > 0.65 ? 0.002 + Math.random() * 0.004 : 0,
        startY: drop.position.y,
        angle: angle
      };

      dropGroup.add(drop);
      dropsArray.push(drop);
    }

    // --- 8. CUTE PIXAR-GRADE FACE ---
    const faceGroup = new THREE.Group();
    faceGroup.position.set(0, 0.22, 0); 
    mugGroup.add(faceGroup);

    const eyeRadius = 0.38;
    const eyeGeo = new THREE.SphereGeometry(eyeRadius, 32, 32);

    // Left Eye Group
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.35, -0.05, 1.22);
    faceGroup.add(leftEyeGroup);

    const leftSclera = new THREE.Mesh(eyeGeo, eyeScleraMaterial);
    leftEyeGroup.add(leftSclera);

    const leftPupilAnchor = new THREE.Group();
    leftEyeGroup.add(leftPupilAnchor);

    // Rich hazel brown iris
    const irisGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.02, 32);
    irisGeo.rotateX(Math.PI / 2);
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x4e2406,
      roughness: 0.12,
      metalness: 0.05,
    });
    const leftIris = new THREE.Mesh(irisGeo, irisMat);
    leftIris.position.set(0, 0, eyeRadius - 0.04);
    leftPupilAnchor.add(leftIris);

    // Black pupil
    const pupilGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.03, 32);
    pupilGeo.rotateX(Math.PI / 2);
    const leftPupil = new THREE.Mesh(pupilGeo, pupilMaterial);
    leftPupil.position.set(0, 0, eyeRadius - 0.02);
    leftPupilAnchor.add(leftPupil);

    // Specular highlights
    const spec1Geo = new THREE.SphereGeometry(0.045, 16, 16);
    const leftHighlight1 = new THREE.Mesh(spec1Geo, highlightMaterial);
    leftHighlight1.position.set(0.08, 0.08, eyeRadius + 0.01);
    leftPupilAnchor.add(leftHighlight1);

    const spec2Geo = new THREE.SphereGeometry(0.022, 12, 12);
    const leftHighlight2 = new THREE.Mesh(spec2Geo, highlightMaterial);
    leftHighlight2.position.set(-0.06, -0.06, eyeRadius + 0.01);
    leftPupilAnchor.add(leftHighlight2);

    // Right Eye Group
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.35, -0.05, 1.22);
    faceGroup.add(rightEyeGroup);

    const rightSclera = new THREE.Mesh(eyeGeo, eyeScleraMaterial);
    rightEyeGroup.add(rightSclera);

    const rightPupilAnchor = new THREE.Group();
    rightEyeGroup.add(rightPupilAnchor);

    const rightIris = new THREE.Mesh(irisGeo, irisMat);
    rightIris.position.set(0, 0, eyeRadius - 0.04);
    rightPupilAnchor.add(rightIris);

    const rightPupil = new THREE.Mesh(pupilGeo, pupilMaterial);
    rightPupil.position.set(0, 0, eyeRadius - 0.02);
    rightPupilAnchor.add(rightPupil);

    const rightHighlight1 = new THREE.Mesh(spec1Geo, highlightMaterial);
    rightHighlight1.position.set(0.08, 0.08, eyeRadius + 0.01);
    rightPupilAnchor.add(rightHighlight1);

    const rightHighlight2 = new THREE.Mesh(spec2Geo, highlightMaterial);
    rightHighlight2.position.set(-0.06, -0.06, eyeRadius + 0.01);
    rightPupilAnchor.add(rightHighlight2);

    // Expressive clay eyebrows
    const eyebrowGeo = new THREE.BoxGeometry(0.24, 0.055, 0.03);
    
    const eyebrowLeft = new THREE.Mesh(eyebrowGeo, faceFeatureMaterial);
    eyebrowLeft.position.set(-0.35, 0.42, 1.22);
    eyebrowLeft.rotation.z = -0.08;
    faceGroup.add(eyebrowLeft);

    const eyebrowRight = new THREE.Mesh(eyebrowGeo, faceFeatureMaterial);
    eyebrowRight.position.set(0.35, 0.42, 1.22);
    eyebrowRight.rotation.z = 0.08;
    faceGroup.add(eyebrowRight);

    // Procedural open mouth
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.42, 1.28);
    faceGroup.add(mouthGroup);

    const cavityGeo = new THREE.SphereGeometry(0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    cavityGeo.rotateX(Math.PI / 2);
    cavityGeo.scale(1, 0.58, 0.2);
    const cavityMat = new THREE.MeshStandardMaterial({
      color: 0x3d0a04,
      roughness: 0.35,
    });
    const cavityMesh = new THREE.Mesh(cavityGeo, cavityMat);
    mouthGroup.add(cavityMesh);

    const tongueGeo = new THREE.SphereGeometry(0.12, 24, 12);
    tongueGeo.scale(1, 0.55, 0.5);
    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xff4d6e,
      roughness: 0.3,
    });
    const tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
    tongueMesh.position.set(0, -0.07, 0.05);
    mouthGroup.add(tongueMesh);

    const teethGeo = new THREE.BoxGeometry(0.2, 0.04, 0.04);
    const teethMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
    });
    const teethMesh = new THREE.Mesh(teethGeo, teethMat);
    teethMesh.position.set(0, 0.06, 0.04);
    mouthGroup.add(teethMesh);

    // --- 9. BEAUTIFUL ULTRA-POLISHED HIGH-GLOSS WOODEN TABLE (Perfect fit) ---
    // Make table slightly wider to support the mug perfectly
    const tableGeo = new THREE.BoxGeometry(16, 0.65, 7.5);
    
    // Load high fidelity rustic dark wood texture with gorgeous horizontal grain
    const textureLoader = new THREE.TextureLoader();
    const woodTexture = textureLoader.load('https://images.unsplash.com/photo-1541123437800-1bb1317badc2?q=80&w=1200&auto=format&fit=crop');
    woodTexture.wrapS = THREE.RepeatWrapping;
    woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(2.2, 1.1);

    const tableMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1d0e09, // Deep dark mahogany/walnut brown base color!
      map: woodTexture,
      bumpMap: woodTexture,
      bumpScale: 0.012,
      roughness: 0.12, // High-gloss highly polished pub table
      metalness: 0.15,
      clearcoat: 1.0, // Clear coat reflection layer
      clearcoatRoughness: 0.12,
    });

    const tableMesh = new THREE.Mesh(tableGeo, tableMaterial);
    // Table is placed so that table top is exactly at y = -1.59375 (mugGroup bottom coordinate -1.875 scaled by 0.85)
    // Height is 0.65, so tabletop surface is at -1.91875 + 0.325 = -1.59375
    tableMesh.position.set(0, -1.91875, 0.5);
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Position mug Group exactly centered and flush on the tabletop surface!
    mugGroup.position.set(0, 0, 0);

    // --- 10. CURSOR INTERACTION STATE & ANIMATION ---
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, inside: false };

    const onMouseMove = (event: MouseEvent) => {
      mouse.inside = true;
      mouse.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const onMouseLeave = () => {
      mouse.inside = false;
      mouse.targetX = 0;
      mouse.targetY = 0;
    };

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);

    // Micro expression timers
    let blinkTimer = 0;
    let blinkDuration = 0;
    let isBlinking = false;
    let randomSmileTimer = 0;
    let eyebrowOffset = 0;

    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Smooth lag / interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.095;
      mouse.y += (mouse.targetY - mouse.y) * 0.095;

      // 1. Mug head rotate follow (Limited to 6-8 degrees smoothly, static Y position!)
      const targetMugRotY = mouse.x * 0.14;
      const targetMugRotX = -mouse.y * 0.07;
      mugGroup.rotation.y += (targetMugRotY - mugGroup.rotation.y) * 0.085;
      mugGroup.rotation.x += (targetMugRotX - mugGroup.rotation.x) * 0.085;

      // 2. Eyeball pupil look tracking (Iris + Pupil slide on eyes sphere)
      const targetPupilRotY = mouse.x * 0.22;
      const targetPupilRotX = -mouse.y * 0.18;
      
      leftPupilAnchor.rotation.y += (targetPupilRotY - leftPupilAnchor.rotation.y) * 0.12;
      leftPupilAnchor.rotation.x += (targetPupilRotX - leftPupilAnchor.rotation.x) * 0.12;
      
      rightPupilAnchor.rotation.y += (targetPupilRotY - rightPupilAnchor.rotation.y) * 0.12;
      rightPupilAnchor.rotation.x += (targetPupilRotX - rightPupilAnchor.rotation.x) * 0.12;
      
      // Jiggle foam crown bubbles independently for creaminess
      foamGroup.children.forEach((sphere) => {
        sphere.position.y = sphere.userData.baseY + Math.sin(time * sphere.userData.speed + sphere.userData.offset) * 0.012;
      });

      // 4. Bubbles flow upwards inside/from the glass naturally
      bubblesArray.forEach((bubble) => {
        bubble.position.y += bubble.userData.speed;
        bubble.position.x += Math.sin(time * bubble.userData.wobbleSpeed + bubble.userData.offset) * bubble.userData.wobbleAmount;
        bubble.position.z += Math.cos(time * bubble.userData.wobbleSpeed + bubble.userData.offset) * bubble.userData.wobbleAmount;
        
        if (bubble.position.y > 1.4) {
          bubble.position.y = -1.4;
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * 1.15;
          bubble.position.x = Math.cos(angle) * radius;
          bubble.position.z = Math.sin(angle) * radius;
        }
      });

      // 5. Sliding condensation drips
      dropsArray.forEach((drop) => {
        if (drop.userData.slideSpeed > 0) {
          drop.position.y -= drop.userData.slideSpeed;
          if (drop.position.y < -1.3) {
            drop.position.y = drop.userData.startY + 0.3;
          }
        }
      });

      // 6. Blinking Animation trigger (every 4-8s)
      blinkTimer += delta;
      if (!isBlinking && blinkTimer > 4.5 + Math.random() * 3.5) {
        isBlinking = true;
        blinkTimer = 0;
        blinkDuration = 0;
      }

      if (isBlinking) {
        blinkDuration += delta;
        const progress = blinkDuration / 0.14; // 140ms fast blink
        if (progress < 0.5) {
          const t = progress / 0.5;
          const sY = THREE.MathUtils.lerp(1, 0.08, t);
          leftSclera.scale.y = sY;
          rightSclera.scale.y = sY;
          eyebrowLeft.position.y = 0.42 - t * 0.07;
          eyebrowRight.position.y = 0.42 - t * 0.07;
        } else if (progress < 1.0) {
          const t = (progress - 0.5) / 0.5;
          const sY = THREE.MathUtils.lerp(0.08, 1, t);
          leftSclera.scale.y = sY;
          rightSclera.scale.y = sY;
          eyebrowLeft.position.y = 0.35 + t * 0.07;
          eyebrowRight.position.y = 0.35 + t * 0.07;
        } else {
          leftSclera.scale.y = 1;
          rightSclera.scale.y = 1;
          eyebrowLeft.position.y = 0.42;
          eyebrowRight.position.y = 0.42;
          isBlinking = false;
        }
      }

      // 7. Interactive eyebrows raise when cursor is detected
      randomSmileTimer += delta;
      if (randomSmileTimer > 5) {
        randomSmileTimer = 0;
        eyebrowOffset = Math.random() > 0.65 ? 0.04 : 0;
      }

      const targetEbY = 0.42 + (mouse.inside ? 0.05 : 0) + eyebrowOffset;
      eyebrowLeft.position.y += (targetEbY - eyebrowLeft.position.y) * 0.09;
      eyebrowRight.position.y += (targetEbY - eyebrowRight.position.y) * 0.09;

      const targetEbRotL = -0.08 + mouse.x * 0.1;
      const targetEbRotR = 0.08 + mouse.x * 0.1;
      eyebrowLeft.rotation.z += (targetEbRotL - eyebrowLeft.rotation.z) * 0.09;
      eyebrowRight.rotation.z += (targetEbRotR - eyebrowRight.rotation.z) * 0.09;

      // Elastic mouth scale based on tracking velocity
      const targetMouthScale = 1.0 + Math.abs(mouse.x) * 0.12;
      mouthGroup.scale.set(targetMouthScale, 1.0, 1.0);

      renderer.render(scene, camera);
    };

    animate();

    // --- 11. RESPONSIVE RESIZING ---
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // --- 12. CLEANUP ---
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      
      // Dispose geometry
      glassGeo.dispose();
      baseGeo.dispose();
      handleGeo.dispose();
      liquidGeo.dispose();
      bubbleGeo.dispose();
      dropGeo.dispose();
      eyeGeo.dispose();
      irisGeo.dispose();
      pupilGeo.dispose();
      spec1Geo.dispose();
      spec2Geo.dispose();
      eyebrowGeo.dispose();
      cavityGeo.dispose();
      tongueGeo.dispose();
      teethGeo.dispose();
      tableGeo.dispose();
      
      // Dispose materials
      glassMaterial.dispose();
      beerMaterial.dispose();
      foamMaterial.dispose();
      eyeScleraMaterial.dispose();
      irisMat.dispose();
      pupilMaterial.dispose();
      highlightMaterial.dispose();
      faceFeatureMaterial.dispose();
      cavityMat.dispose();
      tongueMat.dispose();
      teethMat.dispose();
      tableMaterial.dispose();
      envTexture.dispose();
      envMap.dispose();
      pmremGenerator.dispose();

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none"
      id="threejs-canvas-container"
    />
  );
}
