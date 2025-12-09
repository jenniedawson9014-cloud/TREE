import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleData, AppMode } from '../types';
import { generateParticles } from '../utils/geometryUtils';

interface Props {
  mode: AppMode;
  handFactor: number; // 0 to 1, coming from webcam
}

const MagicParticles: React.FC<Props> = ({ mode, handFactor }) => {
  const meshSphereRef = useRef<THREE.InstancedMesh>(null);
  const meshCubeRef = useRef<THREE.InstancedMesh>(null);
  
  const lightRef = useRef<THREE.PointLight>(null);

  // Generate data once
  const particles = useMemo(() => generateParticles(), []);
  
  // Separate particles by shape for two instanced meshes
  const sphereParticles = useMemo(() => particles.filter(p => p.shape === 'sphere'), [particles]);
  const cubeParticles = useMemo(() => particles.filter(p => p.shape === 'cube'), [particles]);

  const tempObj = new THREE.Object3D();
  const tempColor = new THREE.Color();

  // Smoothing variables for animation
  const [currentHandFactor, setCurrentHandFactor] = useState(0);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    // Smooth lerp the hand factor to avoid jitter
    const targetFactor = handFactor; 
    const smoothedFactor = THREE.MathUtils.lerp(currentHandFactor, targetFactor, 0.1);
    setCurrentHandFactor(smoothedFactor);

    // Global rotation of the tree container
    const rotationY = mode === AppMode.TREE ? time * 0.1 : 0;
    
    // Update spheres
    updateMesh(meshSphereRef.current, sphereParticles, time, smoothedFactor, mode, rotationY);
    
    // Update cubes
    updateMesh(meshCubeRef.current, cubeParticles, time, smoothedFactor, mode, rotationY);

    // Animate global light
    if (lightRef.current) {
        lightRef.current.position.y = Math.sin(time) * 5;
        lightRef.current.intensity = 2 + Math.sin(time * 2);
    }
  });

  const updateMesh = (
    mesh: THREE.InstancedMesh | null, 
    data: ParticleData[], 
    time: number, 
    expansion: number,
    currentMode: AppMode,
    globalRot: number
  ) => {
    if (!mesh) return;

    data.forEach((particle, i) => {
      let targetX = 0, targetY = 0, targetZ = 0;

      // Determine Base Target Position
      switch (currentMode) {
        case AppMode.TREE:
          [targetX, targetY, targetZ] = particle.treePos;
          break;
        case AppMode.EXPLODE:
          [targetX, targetY, targetZ] = particle.explodePos;
          break;
        case AppMode.TEXT:
          [targetX, targetY, targetZ] = particle.textPos;
          break;
      }

      // Apply Hand Expansion Logic
      // We push particles away from center based on expansion factor
      const expandMult = 1 + (expansion * 2.5); // 0 -> 1x, 1 -> 3.5x expansion
      
      // Calculate current position with lerp logic handled by react-spring usually, 
      // but for high perf instanced mesh we simulate it or just move to target directly with some noise
      
      // Since we don't store per-frame state in React state for performance, we calculate purely functional:
      // However, to make it smooth transition between MODES, we ideally need a transition factor.
      // For simplicity in this demo, we assume the 'mode' switch happens instantly in logic 
      // but we add a transition drift in position.
      // *Actually*, for the best effect without complex physics engine, let's use the 'expansion'
      // to modify the base coordinates directly.

      // Apply rotation to the whole group logic manually per particle for the tree spin
      const cosR = Math.cos(globalRot);
      const sinR = Math.sin(globalRot);
      
      let finalX = targetX * expandMult;
      let finalY = targetY * (currentMode === AppMode.TREE ? 1 + expansion * 0.5 : expandMult); // Don't stretch tree height too much
      let finalZ = targetZ * expandMult;

      // Apply Tree Rotation only if in tree mode
      if (currentMode === AppMode.TREE) {
         const rotX = finalX * cosR - finalZ * sinR;
         const rotZ = finalX * sinR + finalZ * cosR;
         finalX = rotX;
         finalZ = rotZ;
      }

      // Add some floating hover effect
      finalY += Math.sin(time * 2 + particle.id) * 0.1;

      tempObj.position.set(finalX, finalY, finalZ);
      
      // Rotate individual particle
      tempObj.rotation.x = time * particle.rotationSpeed[0];
      tempObj.rotation.y = time * particle.rotationSpeed[1];
      tempObj.rotation.z = time * particle.rotationSpeed[2];

      tempObj.scale.setScalar(particle.scale);
      
      tempObj.updateMatrix();
      mesh.setMatrixAt(i, tempObj.matrix);
      
      // Color updates (glowing effect)
      tempColor.set(particle.color);
      // Make it brighter based on expansion
      if (expansion > 0.5) tempColor.offsetHSL(0, 0, 0.1); 
      mesh.setColorAt(i, tempColor);
    });
    
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return (
    <group>
        {/* Lights */}
        <ambientLight intensity={0.2} />
        <pointLight ref={lightRef} position={[0, 0, 0]} color="#FFD700" distance={20} decay={2} />
        <spotLight position={[10, 20, 10]} angle={0.3} penumbra={1} intensity={1} color="#ffffff" />
        <spotLight position={[-10, 5, -10]} angle={0.5} penumbra={1} intensity={0.5} color="#ff0000" />

        {/* Instanced Meshes */}
        <instancedMesh ref={meshSphereRef} args={[undefined, undefined, sphereParticles.length]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial 
                roughness={0.2} 
                metalness={0.8} 
                emissive="#330000"
                emissiveIntensity={0.2}
            />
        </instancedMesh>

        <instancedMesh ref={meshCubeRef} args={[undefined, undefined, cubeParticles.length]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial 
                roughness={0.1} 
                metalness={0.9} 
                emissive="#111100"
                emissiveIntensity={0.2}
            />
        </instancedMesh>
    </group>
  );
};

export default MagicParticles;
