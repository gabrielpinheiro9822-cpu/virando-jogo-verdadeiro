import React from 'react';
import { KitDesign } from '../types/game';

interface KitPreviewProps {
  kit: KitDesign;
  label?: string;
  size?: number;
  hideLabel?: boolean;
  isGoalkeeper?: boolean;
  shirtNumber?: number;
  className?: string;
}

function resolveGoalkeeperKit(baseKit: KitDesign): KitDesign {
  const hex = baseKit.primaryColor.toLowerCase();
  const isPurplePrimary =
    hex.includes('6d28') ||
    hex.includes('7c3a') ||
    hex.includes('5b21') ||
    hex.includes('482e') ||
    hex.includes('6334');
  return {
    primaryColor: isPurplePrimary ? '#059669' : '#6D28D9',
    secondaryColor: isPurplePrimary ? '#065F46' : '#4C1D95',
    accentColor: '#E2E8F0',
    pattern: 'sleeves',
  };
}

export const KitPreview: React.FC<KitPreviewProps> = ({
  kit,
  label = 'Uniforme',
  size = 76,
  hideLabel = false,
  isGoalkeeper = false,
  shirtNumber,
  className = '',
}) => {
  const clipId = React.useId().replace(/:/g, '');
  const [imgFailed, setImgFailed] = React.useState(false);

  const effectiveKit = isGoalkeeper ? resolveGoalkeeperKit(kit) : kit;

  React.useEffect(() => {
    setImgFailed(false);
  }, [effectiveKit.customImageUrl]);

  if (effectiveKit.customImageUrl && !imgFailed) {
    return (
      <div className={`flex flex-col items-center gap-1 ${className}`}>
        <div
          className="relative overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900 flex items-center justify-center"
          style={{ width: size, height: size }}
        >
          <img
            src={effectiveKit.customImageUrl}
            alt={label}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain p-0.5"
          />
          {shirtNumber !== undefined && (
            <span className="absolute bottom-0.5 right-0.5 rounded bg-slate-950/85 px-1 font-mono text-[9px] font-bold text-white">
              {shirtNumber}
            </span>
          )}
        </div>
        {!hideLabel && <span className="text-xs text-slate-400">{label}</span>}
      </div>
    );
  }

  const shirtPath =
    'M22,12 L30,10 C32,14 40,14 42,10 L50,12 L64,22 L57,35 L50,31 L50,62 L22,62 L22,31 L15,35 L8,22 Z';

  // Contrast check for optional tiny shirt number
  const isLightBody = ['#ffffff', '#f8fafc', '#facc15', '#fde100', '#fedd00', '#fbe100'].includes(
    effectiveKit.primaryColor.toLowerCase()
  );

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 72 72"
        aria-label={label}
        className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <clipPath id={`kit_${clipId}`}>
            <path d={shirtPath} />
          </clipPath>
        </defs>
        <g clipPath={`url(#kit_${clipId})`}>
          <rect x="0" y="0" width="72" height="72" fill={effectiveKit.primaryColor} />
          {effectiveKit.pattern === 'vertical' && (
            <>
              <rect x="24" y="0" width="5" height="72" fill={effectiveKit.secondaryColor} />
              <rect x="33.5" y="0" width="5" height="72" fill={effectiveKit.secondaryColor} />
              <rect x="43" y="0" width="5" height="72" fill={effectiveKit.secondaryColor} />
            </>
          )}
          {effectiveKit.pattern === 'hoops' && (
            <>
              <rect x="0" y="18" width="72" height="7" fill={effectiveKit.secondaryColor} />
              <rect x="0" y="32" width="72" height="7" fill={effectiveKit.secondaryColor} />
              <rect x="0" y="46" width="72" height="7" fill={effectiveKit.secondaryColor} />
            </>
          )}
          {effectiveKit.pattern === 'halves' && (
            <rect x="36" y="0" width="36" height="72" fill={effectiveKit.secondaryColor} />
          )}
          {effectiveKit.pattern === 'sash' && (
            <polygon points="14,10 26,10 56,64 44,64" fill={effectiveKit.secondaryColor} />
          )}
          {effectiveKit.pattern === 'sleeves' && (
            <>
              <rect x="0" y="0" width="22" height="40" fill={effectiveKit.secondaryColor} />
              <rect x="50" y="0" width="22" height="40" fill={effectiveKit.secondaryColor} />
            </>
          )}
          {effectiveKit.pattern === 'tricolor_vertical' && (
            <>
              <rect x="22" y="0" width="7" height="72" fill={effectiveKit.secondaryColor} />
              <rect x="29" y="0" width="3" height="72" fill={effectiveKit.accentColor} />
              <rect x="32" y="0" width="8" height="72" fill={effectiveKit.primaryColor} />
              <rect x="40" y="0" width="3" height="72" fill={effectiveKit.accentColor} />
              <rect x="43" y="0" width="7" height="72" fill={effectiveKit.secondaryColor} />
            </>
          )}
          {effectiveKit.pattern === 'tricolor_horizontal' && (
            <>
              <rect x="0" y="23" width="72" height="6" fill={effectiveKit.secondaryColor} />
              <rect x="0" y="29" width="72" height="3" fill={effectiveKit.accentColor} />
              <rect x="0" y="32" width="72" height="6" fill={effectiveKit.secondaryColor} />
            </>
          )}
          {effectiveKit.pattern === 'chevron' && (
            <polygon points="8,16 36,34 64,16 64,25 36,43 8,25" fill={effectiveKit.secondaryColor} />
          )}
          {/* Subtle chest shading for depth */}
          <rect x="0" y="10" width="72" height="4" fill="#000000" opacity="0.1" />
        </g>
        <path d={shirtPath} fill="none" stroke={effectiveKit.accentColor} strokeWidth="2" />
        <path d="M30,10 C32,15 40,15 42,10" fill="none" stroke={effectiveKit.accentColor} strokeWidth="2.2" />
        {shirtNumber !== undefined && (
          <text
            x="36"
            y="43"
            textAnchor="middle"
            fill={isLightBody ? '#0F172A' : '#FFFFFF'}
            stroke={isLightBody ? '#FFFFFF' : '#0F172A'}
            strokeWidth="2.2"
            paintOrder="stroke"
            fontSize="14"
            fontWeight="800"
            fontFamily="monospace"
          >
            {shirtNumber}
          </text>
        )}
      </svg>
      {!hideLabel && <span className="text-xs font-medium text-slate-300">{label}</span>}
    </div>
  );
};
