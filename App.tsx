import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { AppMode } from './types';
import MagicParticles from './components/MagicParticles';
import TreeTopper from './components/TreeTopper';
import HandManager from './components/HandManager';
import BackgroundMusic from './components/BackgroundMusic';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.TREE);
  const [handFactor, setHandFactor] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const handleInteraction = () => {
    if (!hasInteracted) setHasInteracted(true);
    
    // Cycle Mode: Tree -> Explode -> Text -> Tree
    setMode((prev) => {
      if (prev === AppMode.TREE) return AppMode.EXPLODE;
      if (prev === AppMode.EXPLODE) return AppMode.TEXT;
      return AppMode.TREE;
    });
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-gray-900 to-black select-none">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 z-10 flex flex-col items-center pointer-events-none">
        <h1 className="text-4xl md:text-6xl text-amber-400 font-bold tracking-widest serif-font drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]">
          MERRY CHRISTMAS
        </h1>
        <p className="mt-4 text-amber-200/60 text-sm tracking-wide font-sans text-center max-w-md">
          Tap to interact. Use your hands to cast magic.<br/>
          <span className="text-xs opacity-50">Open hands to expand. Tap to transform.</span>
        </p>
      </div>

      {/* Hand Tracking Logic (Invisible/PiP) */}
      <HandManager onHandFactorChange={setHandFactor} />

      {/* Audio Manager */}
      <BackgroundMusic playing={hasInteracted} />

      {/* 3D Scene */}
      <Canvas
        shadows
        camera={{ position: [0, 0, 22], fov: 45 }}
        onPointerDown={handleInteraction}
        className="cursor-pointer"
        gl={{ antialias: true, toneMappingExposure: 1.2 }}
      >
        <Suspense fallback={null}>
          <Environment preset="city" />
          
          <group position={[0, -2, 0]}>
            <MagicParticles mode={mode} handFactor={handFactor} />
            
            {/* Show Star only in Tree Mode */}
            {mode === AppMode.TREE && (
                <group scale={1 + handFactor}>
                   <TreeTopper />
                </group>
            )}
            
            <ContactShadows opacity={0.4} scale={30} blur={2} far={10} resolution={256} color="#000000" />
          </group>

          <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 1.5}
            minDistance={10}
            maxDistance={40}
            makeDefault
          />
        </Suspense>
      </Canvas>

      {!hasInteracted && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20 pointer-events-none">
          <div className="bg-amber-500/10 border border-amber-500/50 backdrop-blur-md px-8 py-4 rounded-full animate-pulse">
            <span className="text-amber-300 font-bold text-lg tracking-widest">TAP TO START</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
