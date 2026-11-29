import React from 'react';

interface LabBackdropProps {
  mouseOffset: { x: number; y: number };
  activeAuraColor?: string;
  activeAccentColor?: string;
  isCoarsePointer?: boolean;
  isDiving?: boolean;
}

const LAB_MOTES = [
  { left: '8%', top: '16%', size: 2.5, dur: 9.2, delay: 0.3 },
  { left: '19%', top: '76%', size: 2, dur: 11.4, delay: 1.5 },
  { left: '31%', top: '26%', size: 2, dur: 8.4, delay: 2.2 },
  { left: '46%', top: '12%', size: 3, dur: 10.6, delay: 0.7 },
  { left: '61%', top: '82%', size: 2, dur: 9.6, delay: 1.9 },
  { left: '74%', top: '20%', size: 2.5, dur: 11.2, delay: 0.9 },
  { left: '87%', top: '38%', size: 2, dur: 8.8, delay: 2.8 },
  { left: '91%', top: '74%', size: 2.5, dur: 10.1, delay: 1.2 },
  { left: '14%', top: '48%', size: 2, dur: 9.8, delay: 3.1 },
  { left: '68%', top: '56%', size: 2, dur: 10.4, delay: 2.1 },
];

/**
 * Architectural obsidian lab atmosphere with dynamic per-exhibit adaptive ambient aura lighting,
 * perfectly centered orbital hairline geometry separated from inner parallax transforms,
 * micro-grain texture, portal-dive ring pulse, and touch-safe subtle mouse parallax.
 */
export const LabBackdrop: React.FC<LabBackdropProps> = ({
  mouseOffset,
  activeAuraColor = 'rgba(56, 189, 248, 0.22)',
  activeAccentColor = '#38bdf8',
  isCoarsePointer = false,
  isDiving = false,
}) => {
  const mx = isCoarsePointer ? 0 : mouseOffset.x;
  const my = isCoarsePointer ? 0 : mouseOffset.y;
  const ringScale = isDiving ? 1.04 : 1;
  const auraScale = isDiving ? 1.03 : 1;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Architectural Obsidian Base */}
      <div className="absolute inset-0 bg-[#07070a]" />

      {/* Centered Wrapper + Inner Parallax Layer for Dynamic Adaptive Ambient Aura */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-[1080px] h-[720px] -mt-[14vh] rounded-full transition-all duration-700 ease-out will-change-transform shrink-0"
          style={{
            transform: `translate3d(${mx * -14}px, ${my * -12}px, 0) scale(${auraScale})`,
            background: `radial-gradient(ellipse at center, ${activeAuraColor} 0%, rgba(14, 14, 19, 0.22) 48%, rgba(7, 7, 10, 0) 74%)`,
          }}
        />
      </div>

      {/* Secondary Subtle Cool Obsidian Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.03) 0%, transparent 55%), radial-gradient(circle at 50% 100%, rgba(0,0,0,0.65) 0%, transparent 65%)',
        }}
      />

      {/* Centered Wrapper + Inner Parallax Layer for Concentric Orbital Hairlines */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative flex items-center justify-center transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${mx * 10}px, ${my * 8}px, 0) scale(${ringScale})`,
          }}
        >
          <div
            className={`w-[460px] h-[460px] rounded-full border transition-colors duration-500 ${
              isDiving ? 'border-white/[0.085]' : 'border-white/[0.04]'
            }`}
          />
          <div
            className={`absolute w-[780px] h-[780px] rounded-full border transition-colors duration-500 ${
              isDiving ? 'border-white/[0.065]' : 'border-white/[0.035]'
            }`}
          />
          <div
            className={`absolute w-[1140px] h-[1140px] rounded-full border transition-colors duration-500 ${
              isDiving ? 'border-white/[0.045]' : 'border-white/[0.025]'
            }`}
          />
        </div>
      </div>

      {/* Pure GPU Floating Ambient Micro-Particles */}
      <div className="absolute inset-0">
        {LAB_MOTES.map((mote, i) => (
          <span
            key={i}
            className="animate-mote absolute rounded-full transition-colors duration-700"
            style={
              {
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                backgroundColor: i % 3 === 0 ? activeAccentColor : '#e4e4e7',
                '--mote-dur': `${mote.dur}s`,
                '--mote-delay': `${mote.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle Tactile Film Grain Overlay */}
      <div className="obsidian-grain absolute inset-0 opacity-75" />
    </div>
  );
};
