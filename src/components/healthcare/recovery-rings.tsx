"use client";

import { motion } from "framer-motion";

interface RecoveryRingsProps {
  score: number; // 0–100 (Recovery / Symptom Index)
  medsAdherence: number; // 0–100 (Treatment Adherence)
  waterPercent: number; // 0–100 (Daily Goals)
  size?: number;
}

export function RecoveryRings({
  score,
  medsAdherence,
  waterPercent,
  size = 200
}: RecoveryRingsProps) {
  const center = size / 2;
  const sw = 12; // stroke width
  const gap = 6;

  const r1 = center - sw / 2 - 2;
  const r2 = r1 - sw - gap;
  const r3 = r2 - sw - gap;

  const circ = (r: number) => 2 * Math.PI * r;
  const offset = (r: number, pct: number) =>
    circ(r) - (Math.min(100, Math.max(0, pct)) / 100) * circ(r);

  const rings = [
    {
      r: r1,
      pct: score,
      color: "#FF3B30", // Apple Red
      delay: 0.1
    },
    {
      r: r2,
      pct: medsAdherence,
      color: "#007AFF", // Apple Blue
      delay: 0.3
    },
    {
      r: r3,
      pct: waterPercent,
      color: "#34C759", // Apple Green
      delay: 0.5
    }
  ];

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        {rings.map((ring, i) => (
          <g key={i}>
            {/* Track */}
            <circle
              cx={center}
              cy={center}
              r={ring.r}
              fill="none"
              stroke={ring.color}
              strokeWidth={sw}
              opacity={0.15}
            />
            {/* Progress */}
            <motion.circle
              cx={center}
              cy={center}
              r={ring.r}
              fill="none"
              stroke={ring.color}
              strokeWidth={sw}
              strokeDasharray={circ(ring.r)}
              initial={{ strokeDashoffset: circ(ring.r) }}
              animate={{ strokeDashoffset: offset(ring.r, ring.pct) }}
              transition={{
                duration: 1.2,
                delay: ring.delay,
                ease: [0.34, 1.56, 0.64, 1]
              }}
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>

      {/* Center readout */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 260, damping: 22 }}
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span className="metric-number text-4xl font-bold leading-none tracking-tighter text-foreground">
          {score}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
          Recovery
        </span>
      </motion.div>
    </div>
  );
}
