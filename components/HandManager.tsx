import React, { useEffect, useRef } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface Props {
  onHandFactorChange: (factor: number) => void;
}

const HandManager: React.FC<Props> = ({ onHandFactorChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastVideoTimeRef = useRef(-1);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>();

  useEffect(() => {
    const initHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12/wasm"
        );
        
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2
        });

        startWebcam();
      } catch (error) {
        console.error("Error initializing hand landmarker:", error);
      }
    };

    initHandLandmarker();

    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  }, []);

  const startWebcam = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 320, height: 240, facingMode: "user" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", predictWebcam);
        }
      } catch (err) {
        console.error("Webcam access denied", err);
      }
    }
  };

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    const now = performance.now();
    if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = videoRef.current.currentTime;
      
      const results = landmarkerRef.current.detectForVideo(videoRef.current, now);
      
      let factor = 0;

      // Logic: 
      // If 2 hands: Calculate distance between index fingers. 
      // If 1 hand: Calculate spread between thumb and index.
      
      if (results.landmarks && results.landmarks.length === 2) {
        // Two hands detected - Expansion mode
        const hand1 = results.landmarks[0];
        const hand2 = results.landmarks[1];
        
        // Distance between index finger tips (index 8)
        const dx = hand1[8].x - hand2[8].x;
        const dy = hand1[8].y - hand2[8].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        // Normalize roughly. Dist varies from 0.1 to 0.8 usually.
        // We want factor 0 (close) to 1 (far)
        factor = Math.max(0, Math.min(1, (dist - 0.1) * 2));

      } else if (results.landmarks && results.landmarks.length === 1) {
        // One hand detected
        const hand = results.landmarks[0];
        const thumb = hand[4];
        const pinky = hand[20];
        
        const dx = thumb.x - pinky.x;
        const dy = thumb.y - pinky.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        factor = Math.max(0, Math.min(1, (dist - 0.05) * 4));
      }

      onHandFactorChange(factor);
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 opacity-80 overflow-hidden rounded-lg border-2 border-amber-500/50 shadow-lg shadow-amber-500/20 w-32 h-24 bg-black">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover transform scale-x-[-1]"
      />
      <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
    </div>
  );
};

export default HandManager;