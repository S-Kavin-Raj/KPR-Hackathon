import { useState, useEffect, useRef, useCallback } from 'react';

const safeFormat = (val) => {
  if (typeof val === 'number' && !isNaN(val)) return val.toFixed(2);
  if (typeof val === 'string' && !isNaN(parseFloat(val))) return parseFloat(val).toFixed(2);
  return '0.00';
};

export default function useDetection() {
  const [isDetecting, setIsDetecting] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [demoStep, setDemoStep] = useState(0); 
  const [alertLevel, setAlertLevel] = useState('safe'); 
  const [confidence, setConfidence] = useState(0); 
  const [permissions, setPermissions] = useState({ gps: 'prompt', motion: 'prompt' });
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [baselineJerk, setBaselineJerk] = useState(0); 

  const [sensorData, setSensorData] = useState({
    lat: null, lng: null, speed: 0, accel: { x: '0.00', y: '0.00', z: '0.00', mag: '0.00' }
  });

  // Smartwatch real state
  const [watchConnected, setWatchConnected] = useState(false);
  const [watchHR, setWatchHR] = useState(null);
  const [watchMovement, setWatchMovement] = useState(null);

  const [chartData, setChartData] = useState([]);

  const historyRef = useRef([]);
  const geoWatchId = useRef(null);
  
  const lastUpdateRef = useRef(0);
  const lastAccelRef = useRef({ mag: 0, time: 0 });
  const speedHistoryRef = useRef([]);

  const requestPermissions = async () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => setPermissions(p => ({ ...p, gps: 'granted' })),
        () => setPermissions(p => ({ ...p, gps: 'denied' })),
        { enableHighAccuracy: true }
      );
    } else setPermissions(p => ({ ...p, gps: 'denied' }));

    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const state = await DeviceMotionEvent.requestPermission();
        setPermissions(p => ({ ...p, motion: state === 'granted' ? 'granted' : 'denied' }));
      } catch (err) { setPermissions(p => ({ ...p, motion: 'denied' })); }
    } else setPermissions(p => ({ ...p, motion: 'granted' }));
  };

  const calibrateSensors = () => {
    setIsCalibrating(true);
    let tempJerks = [];
    const stopTime = Date.now() + 3000;
    
    const calibHandler = (e) => {
       if (Date.now() > stopTime) {
          window.removeEventListener('devicemotion', calibHandler);
          const maxBase = Math.max(...tempJerks, 0);
          setBaselineJerk(Math.min(maxBase + 2, 8)); 
          setIsCalibrating(false);
          return;
       }
       const { x=0, y=0, z=0 } = e.acceleration || {};
       const mag = Math.sqrt(x*x + y*y + z*z);
       const deltaT = (Date.now() - lastAccelRef.current.time) / 1000 || 0.1;
       const jerk = Math.abs(mag - lastAccelRef.current.mag) / deltaT;
       lastAccelRef.current = { mag, time: Date.now() };
       tempJerks.push(jerk);
    };
    window.addEventListener('devicemotion', calibHandler);
  };

  useEffect(() => {
    if (permissions.gps !== 'granted' || demoMode) return;
    geoWatchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        let currentSpeed = pos.coords.speed || 0;
        speedHistoryRef.current.push({ speed: currentSpeed, time: Date.now() });
        if (speedHistoryRef.current.length > 5) speedHistoryRef.current.shift();
        
        const avgSpeed = speedHistoryRef.current.reduce((sum, item) => sum + item.speed, 0) / speedHistoryRef.current.length;
        setSensorData(prev => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude, speed: avgSpeed }));
      },
      () => setPermissions(p => ({ ...p, gps: 'denied' })),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 5000 }
    );
    return () => { if (geoWatchId.current) navigator.geolocation.clearWatch(geoWatchId.current); };
  }, [permissions.gps, demoMode]);

  useEffect(() => {
    if (!isDetecting || permissions.motion !== 'granted' || demoMode || isCalibrating) return;

    const handleMotion = (event) => {
      const now = Date.now();
      const avgSpeed = speedHistoryRef.current[speedHistoryRef.current.length-1]?.speed || 0;
      
      const isIdle = avgSpeed < 1.0; 

      const { x=0, y=0, z=0 } = event.acceleration || {};
      const mag = Math.sqrt(x*x + y*y + z*z);
      
      const deltaT = (now - lastAccelRef.current.time) / 1000 || 0.1;
      const jerk = Math.abs(mag - lastAccelRef.current.mag) / deltaT;
      lastAccelRef.current = { mag, time: now };

      if (jerk < baselineJerk && isIdle && historyRef.current.length > 0) return;

      historyRef.current.push({ mag, jerk, time: now });
      if (historyRef.current.length > 100) historyRef.current.shift();

      if (now - lastUpdateRef.current > 200) {
        setSensorData(prev => ({ ...prev, accel: { x: safeFormat(x), y: safeFormat(y), z: safeFormat(z), mag: safeFormat(mag) } }));
        setChartData(prev => {
          const newArr = [...prev, { time: new Date().toLocaleTimeString().substring(0,8), accel: parseFloat(safeFormat(mag)), speed: parseFloat(safeFormat(avgSpeed)) }];
          if (newArr.length > 20) newArr.shift(); return newArr;
        });
        lastUpdateRef.current = now;
      }

      const recent = historyRef.current;
      if (recent.length > 40) {
        const impact = recent.find(r => r.mag > 25 && r.jerk > 40);
        
        if (impact) {
          const afterImpact = recent.filter(r => r.time > impact.time);
          const stillnessScore = afterImpact.filter(r => r.mag < 3).length / (afterImpact.length || 1); 
          const hasStillness = afterImpact.length > 15 && stillnessScore > 0.8;

          let speedDropScore = 1.0; 
          if (speedHistoryRef.current.length >= 2) {
             const preCrashSpeed = speedHistoryRef.current[0].speed;
             const postCrashSpeed = speedHistoryRef.current[speedHistoryRef.current.length-1].speed;
             if (preCrashSpeed > 5) speedDropScore = Math.max(0, (preCrashSpeed - postCrashSpeed) / preCrashSpeed);
          }

          const gForceConf = Math.min((impact.mag / 50) * 40, 40); 
          const stillnessConf = stillnessScore * 40;
          const speedConf = speedDropScore * 20;
          const conf = Math.floor(gForceConf + stillnessConf + speedConf);
          
          setConfidence(conf);

          if (conf > 80 && hasStillness) {
             // Smartwatch Verification logic:
             // IF: crash detected (phone sensors) AND (heart rate > 130 OR movement = "No Movement") -> trigger P1
             if (!watchConnected) {
               triggerAlert();
             } else if (watchHR > 130 || watchMovement === 'No Movement') {
               triggerAlert();
             }
          }
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isDetecting, permissions.motion, demoMode, baselineJerk, isCalibrating]);
  
  const triggerAlert = useCallback(() => {
     setIsDetecting(false);
     setAlertLevel('popup');
  }, []);

  const resetSystem = useCallback(() => {
    setIsDetecting(permissions.gps === 'granted' && permissions.motion === 'granted');
    setAlertLevel('safe');
    setDemoMode(false);
    setDemoStep(0);
    setConfidence(0);
    historyRef.current = [];
    speedHistoryRef.current = [];
    lastAccelRef.current = { mag: 0, time: 0 };
    setChartData([]);
    setSensorData({ lat: null, lng: null, speed: 0, accel: { x: '0.00', y: '0.00', z: '0.00', mag: '0.00' } });
  }, [permissions]);

  const runStoryMode = () => {
    if (!demoMode) return;
    setDemoStep(1); 
    setChartData([{ time: 'NOW', accel: 2, speed: 25 }]);
    setSensorData(prev => ({ ...prev, speed: 25, accel: { x: '1.00', y: '1.00', z: '1.00', mag: '2.00' } }));
    
    setTimeout(() => {
      setDemoStep(2); 
      setChartData(prev => [...prev, { time: '+2s', accel: 65, speed: 0 }]); 
      setConfidence(94); 
      setSensorData(prev => ({ ...prev, speed: 0, accel: { x: '50.00', y: '30.00', z: '20.00', mag: '65.00' } }));
      
      setTimeout(() => {
        setDemoStep(3); 
        setChartData(prev => [...prev, { time: '+3s', accel: 0.1, speed: 0 }]); 
        setSensorData(prev => ({ ...prev, speed: 0, accel: { x: '0.10', y: '0.10', z: '0.10', mag: '0.10' } }));
        triggerAlert();
        
        // Auto reset after 8 seconds
        setTimeout(() => {
           resetSystem();
        }, 8000);
      }, 1500);
    }, 3000);
  };

  useEffect(() => {
    if (permissions.gps === 'granted' && permissions.motion === 'granted') {
      setIsDetecting(true);
    } else {
      setIsDetecting(false);
    }
  }, [permissions]);

  return { 
    isDetecting, startDetection: () => setIsDetecting(true), stopDetection: () => setIsDetecting(false), 
    alertLevel, setAlertLevel, permissions, requestPermissions, sensorData, 
    chartData, demoMode, setDemoMode: (val) => { setDemoMode(val); setDemoStep(0); }, 
    runStoryMode, demoStep, confidence, calibrateSensors, isCalibrating, resetSystem,
    watchConnected, setWatchConnected, watchHR, setWatchHR, watchMovement, setWatchMovement
  };
}
