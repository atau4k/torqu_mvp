import React from "react";

interface KalpakAvatarProps {
  className?: string;
  showStatusDot?: boolean;
  statusDotColor?: string;
}

export const KalpakAvatar: React.FC<KalpakAvatarProps> = ({
  className = "w-11 h-11",
  showStatusDot = false,
  statusDotColor = "bg-emerald-500",
}) => {
  return (
    <div
      className={`relative rounded-full flex items-center justify-center select-none shadow-sm overflow-hidden bg-[#FAF7F2] border border-[#E5DFD5] ${className}`}
      title="Digital Aksakal • Ак калпак"
    >
      {/* 
        Authentic Graphic Kyrgyz Ak-Kalpak based directly on the reference stock vector:
        - 3/4 perspective bell-shaped white felt dome
        - Thick dividing black seam leading to front-left notch
        - Wide upturned black velvet brim with grey interior flaps
        - Traditional Kyrgyz Kochkor-Muyuz embroidery on both panels
      */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[92%] h-[92%] drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
      >
        {/* --- 1. Background interior grey felt flaps (inside of turned-up brim) --- */}
        {/* Left inner brim flap */}
        <path
          d="M16 63C15 56 19 53 25 53C29 53 33 57 33 64L23 71C18 69 16 66 16 63Z"
          fill="#D1D5DB"
          stroke="#000000"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Right inner brim flap */}
        <path
          d="M93 54C97 54 102 57 104 62C105 67 102 72 98 75L91 66C90 60 90 54 93 54Z"
          fill="#D1D5DB"
          stroke="#000000"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* --- 2. Main White Felt Crown (Купол калпака) --- */}
        <path
          d="M39 28
             C49 13 74 13 84 25
             C94 36 97 57 97 76
             C80 83 45 83 26 76
             C28 56 31 36 39 28Z"
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* --- 3. Left Panel Kyrgyz Ornament (Side view in 3/4 perspective) --- */}
        <g fill="#000000">
          {/* Top curl */}
          <path d="M33 34C36 32 39 34 39 37C39 40 35 41 33 39C32 38 32 36 33 34Z" />
          <path d="M32 40C36 39 40 41 40 45C40 48 35 50 33 48C31 46 31 42 32 40Z" />
          {/* Middle branch */}
          <path d="M34 47C38 48 42 51 41 55C40 58 36 58 33 56C31 54 32 50 34 47Z" />
          {/* Lower curl */}
          <path d="M34 56C38 56 42 60 41 64C40 67 36 67 33 65C31 63 32 58 34 56Z" />
          {/* Connecting vertical spine */}
          <path
            d="M37 35C41 43 41 57 36 66"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* --- 4. Main Front Kyrgyz Ornament (Кочкор мүйүз) --- */}
        <g fill="#000000" stroke="#000000" strokeLinejoin="round">
          {/* Central pointed diamond lozenge with side buds */}
          <path
            d="M68 49L72 53L68 57L64 53Z"
            strokeWidth="1.2"
          />
          <path d="M72 53L76 53L73 51Z" />
          <path d="M64 53L60 53L63 51Z" />

          {/* Upper Left Ram's Horn (curves up & curls inward) */}
          <path
            d="M66 49C65 44 60 38 53 38C46 38 43 43 46 48C48 53 55 52 56 48C57 44 54 42 50 44"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Upper Right Ram's Horn */}
          <path
            d="M70 49C71 44 76 38 83 38C90 38 93 43 90 48C88 53 81 52 80 48C79 44 82 42 86 44"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Lower Left Ram's Horn (curves down & curls inward) */}
          <path
            d="M66 57C64 62 59 67 52 67C46 67 44 62 47 57C50 52 56 53 56 57C56 61 52 62 49 60"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Lower Right Ram's Horn */}
          <path
            d="M70 57C72 62 77 67 84 67C90 67 92 62 89 57C86 52 80 53 80 57C80 61 84 62 87 60"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Top crowning finial */}
          <path
            d="M68 41L70.5 45H65.5L68 41Z"
            strokeWidth="0.8"
          />
          {/* Bottom finial */}
          <path
            d="M68 68L70.5 64H65.5L68 68Z"
            strokeWidth="0.8"
          />
        </g>

        {/* --- 5. Thick Black Vertical Seam (Разделительный кант) --- */}
        {/* Runs down from apex curving towards the V-notch cut */}
        <path
          d="M59 18C54 28 47 48 43 70L40 92"
          stroke="#000000"
          strokeWidth="4.8"
          strokeLinecap="round"
        />

        {/* --- 6. Curved Black Velvet Turned-Up Brim with V-Notch (Отворот) --- */}
        <path
          d="M15 67
             C15 80 23 93 37 99
             L41 85
             L46 100
             C69 103 91 97 106 75
             C106 67 102 61 97 58
             C92 78 72 87 47 87
             C45 80 40 70 34 68
             C27 65 20 61 15 67Z"
          fill="#000000"
          stroke="#000000"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* White inner slit accent highlighting the characteristic V-cut */}
        <path
          d="M37 99L41 83L46 100"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
