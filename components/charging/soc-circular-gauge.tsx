"use client";

import { BatteryCharging } from "lucide-react";

interface SocCircularGaugeProps {
  soc: number;
  powerKW: number;
}

const RADIUS = 80;
const STROKE_WIDTH = 10;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function SocCircularGauge({ soc, powerKW }: SocCircularGaugeProps) {
  const strokeDashoffset = CIRCUMFERENCE - (soc / 100) * CIRCUMFERENCE;

  return (
    <div className="relative w-64 h-64 flex items-center justify-center mb-6">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="ilifeGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#249cd4" />
            <stop offset="55%" stopColor="#6c63d8" />
            <stop offset="100%" stopColor="#d61f8b" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r={RADIUS}
          className="stroke-slate-200 fill-white"
          strokeWidth={STROKE_WIDTH}
        />
        <circle
          cx="100"
          cy="100"
          r={RADIUS}
          stroke="url(#ilifeGaugeGrad)"
          className="fill-none transition-all duration-500 ease-out"
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>

      <div className="absolute text-center flex flex-col items-center justify-center">
        <BatteryCharging
          size={30}
          className="text-[#249cd4] mb-1.5 animate-bounce"
        />
        <span className="text-4xl font-extrabold font-mono text-slate-900 tracking-tighter">
          {soc}%
        </span>
        <span className="text-3xs text-slate-500 uppercase tracking-widest mt-1">
          State of Charge
        </span>
        <span className="text-2xs text-white font-mono font-bold mt-1.5 ilife-gradient px-3 py-0.5 rounded-full shadow-xs">
          ⚡ {powerKW} kW
        </span>
      </div>

      <div className="absolute inset-0 rounded-full glow-active-blue -z-10 pointer-events-none scale-90" />
    </div>
  );
}
