import React from "react";

interface KalpakAvatarProps {
  className?: string;
  size?: number | string;
  showStatusDot?: boolean;
  statusDotColor?: string; // e.g. "bg-emerald-500"
}

export const KalpakAvatar: React.FC<KalpakAvatarProps> = ({
  className = "w-11 h-11",
  showStatusDot = false,
  statusDotColor = "bg-emerald-500",
}) => {
  return (
    <div
      className={`relative rounded-full flex items-center justify-center select-none shadow-sm overflow-hidden bg-gradient-to-b from-[#FAF7F2] to-[#ECE3D5] border border-[#DCD1C0] ${className}`}
      title="Digital Aksakal • Ак калпак"
    >
      {/* Authentic Graphically Drawn Kyrgyz Ak-Kalpak */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[86%] h-[86%] drop-shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
      >
        <defs>
          {/* Subtle felt shading */}
          <linearGradient id="kalpakFeltL" x1="25" y1="30" x2="50" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EDE6DB" />
          </linearGradient>
          <linearGradient id="kalpakFeltR" x1="75" y1="30" x2="50" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F9F5EF" />
            <stop offset="100%" stopColor="#E2D8C9" />
          </linearGradient>
          <linearGradient id="kalpakVelvet" x1="50" y1="58" x2="50" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A2725" />
            <stop offset="100%" stopColor="#141210" />
          </linearGradient>
        </defs>

        {/* --- Top Tassel (Чок / Чачык) --- */}
        {/* Cord loop on crown apex */}
        <path
          d="M50 21C50 18 48 16 46 16C44 16 43 17.5 43 19C43 21 47 22.5 50 23"
          stroke="#1E1B18"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Hanging Tassel */}
        <path
          d="M45 18.5C40 21 37 25 36 30"
          stroke="#1E1B18"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Tassel tuft */}
        <path
          d="M36 30C35.5 32 34 35 34.5 37"
          stroke="#1E1B18"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M36.5 30C37 32.5 36.5 35 37 37"
          stroke="#3D3732"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* --- Four-paneled White Felt Crown (Ак кийиз талаалары) --- */}
        {/* Left main wedge */}
        <path
          d="M50 22C44 26 30 44 26 67C33 69 43 70 50 70V22Z"
          fill="url(#kalpakFeltL)"
        />
        {/* Right main wedge */}
        <path
          d="M50 22C56 26 70 44 74 67C67 69 57 70 50 70V22Z"
          fill="url(#kalpakFeltR)"
        />

        {/* Side panels seam lines (traditional black border stitching) */}
        <path
          d="M50 22C40 34 32 50 26 67"
          stroke="#8C8275"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M50 22C60 34 68 50 74 67"
          stroke="#8C8275"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Center vertical seam */}
        <line
          x1="50"
          y1="22"
          x2="50"
          y2="69"
          stroke="#9E9485"
          strokeWidth="1.2"
          strokeDasharray="2.5 1.5"
        />

        {/* --- Traditional Kyrgyz Kochkor-Muyuz Embroidery on Felt (Оймо) --- */}
        {/* Center stem & horn spirals */}
        <g stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Top diamond / bud */}
          <path d="M50 37L52 40L50 43L48 40Z" fill="#1C1917" strokeWidth="1" />
          {/* Left horn curl */}
          <path d="M50 44C46 43 41 44 40 48C39 52 42 55 45 54C47.5 53 47.5 50 46 49C44.5 48 43 49 43 50.5" />
          {/* Right horn curl */}
          <path d="M50 44C54 43 59 44 60 48C61 52 58 55 55 54C52.5 53 52.5 50 54 49C55.5 48 57 49 57 50.5" />
          {/* Base connector */}
          <path d="M50 43V58" strokeWidth="1.8" />
          {/* Lower horn accent */}
          <path d="M46 54C47.5 56 49 57 50 57C51 57 52.5 56 54 54" strokeWidth="1.4" />
        </g>

        {/* --- Turned-up Black Velvet Brim (Кайрылган талаасы / Кыюу) --- */}
        {/* Left flap of brim */}
        <path
          d="M20 64C23 57 28 55 33 55C40 55 46 60 49 66C49 75 40 77 34 77C26 77 21 72 20 64Z"
          fill="url(#kalpakVelvet)"
        />
        {/* Right flap of brim */}
        <path
          d="M80 64C77 57 72 55 67 55C60 55 54 60 51 66C51 75 60 77 66 77C74 77 79 72 80 64Z"
          fill="url(#kalpakVelvet)"
        />
        {/* Center front fold connection & notch (кыюунун ачылышы) */}
        <path
          d="M33 55C40 55 45 59 49 64C50 65.5 50 65.5 51 64C55 59 60 55 67 55C75 55 81 62 80 68C79 76 72 79 65 79C56 79 52 75 50 72C48 75 44 79 35 79C28 79 21 76 20 68C19 62 25 55 33 55Z"
          fill="url(#kalpakVelvet)"
        />

        {/* Fine gold/white velvet trim border highlight along turned-up edge */}
        <path
          d="M21 64C23 57.5 28 56 34 56C42 56 47 61 50 66C53 61 58 56 66 56C72 56 77 57.5 79 64"
          stroke="#443F3A"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Center split notch slit */}
        <line x1="50" y1="65" x2="50" y2="72" stroke="#FAF7F2" strokeWidth="1.2" strokeLinecap="round" />
      </svg>

      {/* Online indicator status dot if requested */}
      {showStatusDot && (
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${statusDotColor}`}
        />
      )}
    </div>
  );
};
