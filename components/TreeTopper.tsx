import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TreeTopper: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.02;
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 8, 0]}>
      <octahedronGeometry args={[0.8, 0]} />
      <meshStandardMaterial 
        color="#FFFF00" 
        emissive="#FFD700"
        emissiveIntensity={2}
        roughness={0.1}
        metalness={0.9}
      />
      <pointLight distance={10} intensity={2} color="#FFA500" />
    </mesh>
  );
};

export default TreeTopper;
