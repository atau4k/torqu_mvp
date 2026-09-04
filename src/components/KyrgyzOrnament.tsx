import React from "react";

interface OrnamentProps {
  className?: string;
  variant?: "crest" | "bull-crest" | "divider" | "corner" | "seal";
  color?: string;
}

export const KyrgyzOrnament: React.FC<OrnamentProps> = ({
  className = "w-6 h-6",
  variant = "divider",
  color = "#8B1E1E",
}) => {
  if (variant === "bull-crest") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Kyrgyz Horn / Tuyduk ethnic horned bull symbol */}
        <path
          d="M60 10C45 10 20 22 15 45C12 58 18 70 28 72C38 74 44 65 42 55C40 45 48 35 60 35C72 35 80 45 78 55C76 65 82 74 92 72C102 70 108 58 105 45C100 22 75 10 60 10Z"
          fill={color}
        />
        {/* Head and Horns (Кочкор мүйүз / Бука мүйүз) */}
        <path
          d="M38 52L44 80L60 102L76 80L82 52C82 52 74 62 60 62C46 62 38 52 38 52Z"
          fill={color}
        />
        {/* Eyes & Ethnic Center Motif */}
        <circle cx="50" cy="70" r="3.5" fill="#FAF7F2" />
        <circle cx="70" cy="70" r="3.5" fill="#FAF7F2" />
        <path
          d="M60 74L56 84H64L60 74Z"
          fill="#FAF7F2"
        />
        <circle cx="60" cy="94" r="2.5" fill="#FAF7F2" />
      </svg>
    );
  }

  if (variant === "crest") {
    return (
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Traditional Kyrgyz Oymo / Kochkor Muyuz element */}
        <path
          d="M50 8C35 8 18 18 15 36C12 50 25 58 35 50C42 44 40 32 50 32C60 32 58 44 65 50C75 58 88 50 85 36C82 18 65 8 50 8Z"
          fill={color}
        />
        <path
          d="M50 92C35 92 18 82 15 64C12 50 25 42 35 50C42 56 40 68 50 68C60 68 58 56 65 50C75 42 88 50 85 64C82 82 65 92 50 92Z"
          fill={color}
        />
        <circle cx="50" cy="50" r="7" fill={color} />
      </svg>
    );
  }

  if (variant === "seal") {
    return (
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <circle cx="40" cy="40" r="36" stroke={color} strokeWidth="2.5" strokeDasharray="3 3" />
        <circle cx="40" cy="40" r="30" stroke={color} strokeWidth="1.5" />
        <path
          d="M40 18L44 32H58L46 41L50 55L40 46L30 55L34 41L22 32H36L40 18Z"
          fill={color}
          opacity="0.25"
        />
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fontSize="8"
          fontWeight="bold"
          fill={color}
          fontFamily="sans-serif"
        >
          ВЕТ-КӨЗӨМӨЛ
        </text>
        <text
          x="40"
          y="54"
          textAnchor="middle"
          fontSize="7"
          fontWeight="600"
          fill={color}
          fontFamily="sans-serif"
        >
          КР №1 / 2026
        </text>
      </svg>
    );
  }

  // Default ornamental band / divider
  return (
    <svg
      viewBox="0 0 240 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M0 12H40M200 12H240"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Repeating ethnic curls */}
      <path
        d="M50 12C60 6 70 6 80 12C70 18 60 18 50 12Z"
        fill={color}
      />
      <path
        d="M80 12C90 6 100 6 110 12C100 18 90 18 80 12Z"
        fill={color}
      />
      <circle cx="120" cy="12" r="4.5" fill={color} />
      <path
        d="M130 12C140 6 150 6 160 12C150 18 140 18 130 12Z"
        fill={color}
      />
      <path
        d="M160 12C170 6 180 6 190 12C180 18 170 18 160 12Z"
        fill={color}
      />
    </svg>
  );
};
