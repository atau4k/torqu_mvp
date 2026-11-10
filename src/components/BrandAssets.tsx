import React from "react";
import stallionBarnImg from "../assets/images/kyrgyz_stallion_barn_1794235372825.jpg";
import sheepFlockImg from "../assets/images/hissar_sheep_flock_1794235374107.jpg";
import bullBarnImg from "../assets/images/alatau_bull_barn_1794235376161.jpg";
import horsePastureImg from "../assets/images/kyrgyz_horse_pasture_1794235376995.jpg";
import goatFlockImg from "../assets/images/kyrgyz_mountain_goats_1794238965126.jpg";
import aksakalAvatarImg from "../assets/images/aksakal_elder_portrait_1794235378170.jpg";

interface TorquLogoProps {
  className?: string;
  iconOnly?: boolean;
  color?: string;
}

/**
 * Brand logo of Torqu matching the attached reference image (/public/assets/aistudio/image_10155f46.png):
 * Bull head with curved horns, 4-pointed star on top, negative-space 'T' crossbar in the center of the head,
 * and geometric 'orqu' lettering to the right of the head.
 * Default color is maroon (#661a21) per design.
 */
export const TorquLogo: React.FC<TorquLogoProps> = ({
  className = "h-9",
  iconOnly = false,
  color = "#661a21",
}) => {
  return (
    <div className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <svg
        viewBox={iconOnly ? "0 0 155 150" : "0 0 325 150"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto shrink-0"
        aria-label="Torqu"
      >
        {/* 4-Pointed Star above the horns */}
        <path
          d="M78 8 C80 25, 84 29, 101 31 C84 33, 80 37, 78 54 C76 37, 72 33, 55 31 C72 29, 76 25, 78 8 Z"
          fill={color}
        />

        {/* Left Upper Curved Horn */}
        <path
          d="M14 10 C8 40, 14 58, 36 60 C55 61, 66 66, 70 82 L53 82 C49 69, 39 63, 25 60 C12 57, 10 38, 14 10 Z"
          fill={color}
        />
        <path
          d="M14 10 C22 30, 35 37, 54 41 C67 44, 74 55, 75 82 L55 82 C54 64, 45 58, 28 57 C14 56, 9 40, 14 10 Z"
          fill={color}
        />

        {/* Right Upper Curved Horn */}
        <path
          d="M142 10 C134 30, 121 37, 102 41 C89 44, 82 55, 81 82 L101 82 C102 64, 111 58, 128 57 C142 56, 147 40, 142 10 Z"
          fill={color}
        />

        {/* Left Ear + Left Lower Head (below the 'T' crossbar) */}
        <path
          d="M27 64 C35 62, 43 66, 48 74 L58 84 L75 86 L75 138 C69 138, 61 126, 57 115 C55 110, 56 105, 53 98 L42 76 C36 77, 30 72, 27 64 Z"
          fill={color}
        />

        {/* Right Ear + Right Lower Head (below the 'T' crossbar) */}
        <path
          d="M129 64 C121 62, 113 66, 108 74 L98 84 L81 86 L81 138 C87 138, 95 126, 99 115 C101 110, 100 105, 103 98 L114 76 C120 77, 126 72, 129 64 Z"
          fill={color}
        />

        {!iconOnly && (
          <g fill={color}>
            {/* 'o' */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M150 92 C139.5 92, 131 100.5, 131 111 C131 121.5, 139.5 130, 150 130 C160.5 130, 169 121.5, 169 111 C169 100.5, 160.5 92, 150 92 Z M150 97.5 C142.5 97.5, 136.5 103.5, 136.5 111 C136.5 118.5, 142.5 124.5, 150 124.5 C157.5 124.5, 163.5 118.5, 163.5 111 C163.5 103.5, 157.5 97.5, 150 97.5 Z"
            />
            {/* 'r' */}
            <path d="M185 93 H190.5 V100 C193 95, 198 92.5, 204 92.5 V98 C196.5 98, 190.5 102.5, 190.5 111 V129.5 H185 V93 Z" />
            {/* 'q' */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M233 92 C222.5 92, 214 100.5, 214 111 C214 121.5, 222.5 130, 233 130 C238.5 130, 243.5 127.5, 246.5 123.5 V144 H252 V93 H246.5 V98.5 C243.5 94.5, 238.5 92, 233 92 Z M233 97.5 C225.5 97.5, 219.5 103.5, 219.5 111 C219.5 118.5, 225.5 124.5, 233 124.5 C240.5 124.5, 246.5 118.5, 246.5 111 C246.5 103.5, 240.5 97.5, 233 97.5 Z"
            />
            {/* 'u' */}
            <path d="M269 93 H274.5 V113.5 C274.5 120.5, 279 124.5, 285.5 124.5 C292 124.5, 296.5 120.5, 296.5 113.5 V93 H302 V114 C302 124, 295.5 130, 285.5 130 C275.5 130, 269 124, 269 114 V93 Z" />
          </g>
        )}
      </svg>
    </div>
  );
};

interface GeminiSparkIconProps {
  className?: string;
}

/**
 * 4-pointed Gemini star icon for the central AI-Aksakal navigation button and header.
 */
export const GeminiSparkIcon: React.FC<GeminiSparkIconProps> = ({
  className = "w-6 h-6",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2 C12.8 7.8, 16.2 11.2, 22 12 C16.2 12.8, 12.8 16.2, 12 22 C11.2 16.2, 7.8 12.8, 2 12 C7.8 11.2, 11.2 7.8, 12 2 Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const TORQU_IMAGES = {
  stallionBarn: stallionBarnImg,
  sheepFlock: sheepFlockImg,
  bullBarn: bullBarnImg,
  horsePasture: horsePastureImg,
  goatFlock: goatFlockImg,
  aksakalAvatar: aksakalAvatarImg,
} as const;

export function resolveBundledImage(rawUrl?: string): string | undefined {
  if (!rawUrl || !rawUrl.trim()) return undefined;
  if (rawUrl.includes("kyrgyz_stallion_barn")) return TORQU_IMAGES.stallionBarn;
  if (rawUrl.includes("hissar_sheep_flock")) return TORQU_IMAGES.sheepFlock;
  if (rawUrl.includes("alatau_bull_barn")) return TORQU_IMAGES.bullBarn;
  if (rawUrl.includes("kyrgyz_horse_pasture")) return TORQU_IMAGES.horsePasture;
  if (rawUrl.includes("kyrgyz_mountain_goats")) return TORQU_IMAGES.goatFlock;
  if (rawUrl.includes("aksakal_elder_portrait")) return TORQU_IMAGES.aksakalAvatar;
  return rawUrl;
}

export function getLivestockImage(
  titleOrCategory?: string,
  explicitUrl?: string
): string {
  const mappedExplicit = resolveBundledImage(explicitUrl);
  if (mappedExplicit && !mappedExplicit.includes("unsplash.com")) {
    return mappedExplicit;
  }
  const q = (titleOrCategory || "").toLowerCase();
  if (q.includes("коз") || q.includes("goat") || q.includes("эчки")) {
    return TORQU_IMAGES.goatFlock;
  }
  if (
    q.includes("овц") ||
    q.includes("баран") ||
    q.includes("кочкор") ||
    q.includes("sheep")
  ) {
    return TORQU_IMAGES.sheepFlock;
  }
  if (
    q.includes("быч") ||
    q.includes("бык") ||
    q.includes("коров") ||
    q.includes("бука") ||
    q.includes("bull") ||
    q.includes("cow") ||
    q.includes("крс")
  ) {
    return TORQU_IMAGES.bullBarn;
  }
  if (q.includes("пастбищ") || q.includes("байтал") || q.includes("кобыл")) {
    return TORQU_IMAGES.horsePasture;
  }
  return TORQU_IMAGES.stallionBarn;
}

interface PhotoPlaceholderProps {
  className?: string;
  rounded?: string;
  dark?: boolean;
  src?: string;
  alt?: string;
  dashed?: boolean;
  scrim?: boolean;
  children?: React.ReactNode;
}

/**
 * High-fidelity image container with resilient fallback and optional dashed upload mode.
 */
export const PhotoPlaceholder: React.FC<PhotoPlaceholderProps> = ({
  className = "w-full h-44",
  rounded = "rounded-2xl",
  dark = false,
  src,
  alt = "Torqu",
  dashed = false,
  scrim = false,
  children,
}) => {
  const [imgError, setImgError] = React.useState(false);

  if (dashed) {
    return (
      <div
        className={`relative overflow-hidden ${rounded} ${
          dark
            ? "bg-[#3b181d] border-2 border-dashed border-[#caa77b]/45"
            : "bg-[#f5e6e0]/75 border-2 border-dashed border-[#c9b2a8]"
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  const resolvedSrc = resolveBundledImage(src) || TORQU_IMAGES.stallionBarn;

  return (
    <div
      className={`relative overflow-hidden ${rounded} ${
        dark ? "bg-[#280e12]" : "bg-[#e5dec9]"
      } ${className}`}
    >
      {!imgError && resolvedSrc && (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />
      )}
      {scrim && (
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1a080b]/80 via-[#1a080b]/25 to-[#1a080b]/20 pointer-events-none"
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
};

interface DualRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  minValue: number;
  maxValue: number;
  onChange: (newMin: number, newMax: number) => void;
}

/**
 * Single slider with two thumbs (min & max dots) on one track, matching Screen 03 · Фильтры.
 */
export const DualRangeSlider: React.FC<DualRangeSliderProps> = ({
  min,
  max,
  step = 1,
  minValue,
  maxValue,
  onChange,
}) => {
  const range = Math.max(1, max - min);
  const leftPercent = Math.max(0, Math.min(100, ((minValue - min) / range) * 100));
  const rightPercent = Math.max(0, Math.min(100, ((maxValue - min) / range) * 100));

  return (
    <div className="relative h-6 flex items-center select-none">
      {/* Base Track */}
      <div className="w-full h-1.5 rounded-full bg-[#f4e4de] relative overflow-hidden">
        {/* Active Maroon Segment between the two dots */}
        <div
          className="absolute top-0 bottom-0 bg-[#661a21] rounded-full"
          style={{
            left: `${leftPercent}%`,
            width: `${Math.max(0, rightPercent - leftPercent)}%`,
          }}
        />
      </div>

      {/* Left Thumb Input */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={minValue}
        onChange={(e) => {
          const val = Math.min(Number(e.target.value), maxValue - step);
          onChange(val, maxValue);
        }}
        className="dual-range-input absolute inset-0 w-full h-full m-0"
      />

      {/* Right Thumb Input */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={maxValue}
        onChange={(e) => {
          const val = Math.max(Number(e.target.value), minValue + step);
          onChange(minValue, val);
        }}
        className="dual-range-input absolute inset-0 w-full h-full m-0"
      />
    </div>
  );
};
