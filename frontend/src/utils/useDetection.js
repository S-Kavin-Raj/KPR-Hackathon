import { useState, useEffect, useRef } from 'react';

// Mult-signal validation engine
export default function useDetection() {
  const [isDetecting, setIsDetecting] = useState(true);
  const [alertLevel, setAlertLevel] = useState('safe'); // safe, popup, triggered
  const historyRef = useRef([]);

  useEffect(() => {
    if (!isDetecting) return;

    const handleMotion = (event) => {
      if (!event.acceleration) return;

      const { x, y, z } = event.acceleration;
      const magnitude = Math.sqrt(x*x + y*y + z*z); // m/s^2

      historyRef.current.push({ mag: magnitude, time: Date.now() });
      if (historyRef.current.length > 50) historyRef.current.shift();

      // 1. False Positives (Phone fall / sudden brake) handling
      // Detection Pipeline: Free fall (near 0) -> HIGH impact (>3g/30m/s2) -> Stillness
      let hasFreeFall = false;
      let hasImpact = false;
      let hasStillness = false;

      const recent = historyRef.current;
      
      if (recent.length > 30) {
        // Simplified heuristic
        const impact = recent.find(r => r.mag > 25);
        if (impact) {
          const beforeImpact = recent.filter(r => r.time < impact.time);
          const afterImpact = recent.filter(r => r.time > impact.time);
          
          hasFreeFall = beforeImpact.some(r => r.mag < 2); // Dropping phone
          hasStillness = afterImpact.length > 10 && afterImpact.every(r => r.mag < 5); // Unconscious or dropped and stayed

          // ML Prediction wrapper simulation:
          const isAIConfirmed = (impact.mag > 30 && hasStillness && !hasFreeFall); // Rule based + AI 

          if (isAIConfirmed) {
            setIsDetecting(false); 
            setAlertLevel('popup'); // Go to Stage 2: No User Response
          }
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isDetecting]);

  const startDetection = () => setIsDetecting(true);
  const stopDetection = () => setIsDetecting(false);

  return { isDetecting, startDetection, stopDetection, alertLevel, setAlertLevel };
}
