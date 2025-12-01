import React, { useEffect, useRef, useState } from 'react';

const SystemClock: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const requestRef = useRef<number>(0);

  const animate = () => {
    setTime(new Date());
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const formatUnit = (num: number, pad = 2) => num.toString().padStart(pad, '0');

  return (
    <div className="bg-black/40 border border-green-900/50 p-6 rounded-xl flex flex-col items-center justify-center shadow-[0_0_15px_rgba(0,255,0,0.1)]">
      <div className="text-sm text-green-500 font-mono tracking-widest uppercase mb-2 flex items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
        Local System Clock
      </div>
      <div className="text-5xl md:text-6xl font-mono font-bold text-white tabular-nums tracking-tight flex items-baseline">
        <span>{formatUnit(time.getHours())}</span>
        <span className="animate-pulse text-green-500 mx-1">:</span>
        <span>{formatUnit(time.getMinutes())}</span>
        <span className="animate-pulse text-green-500 mx-1">:</span>
        <span>{formatUnit(time.getSeconds())}</span>
        <span className="text-2xl md:text-3xl text-green-400 ml-2">.{formatUnit(time.getMilliseconds(), 3)}</span>
      </div>
      <div className="text-xs text-gray-500 mt-2 font-mono">
        Host Machine Time: {time.toLocaleDateString()}
      </div>
    </div>
  );
};

export default SystemClock;