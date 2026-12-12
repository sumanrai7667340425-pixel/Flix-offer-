import React from 'react';

interface PlixLogoProps {
  className?: string;
  color?: string;
  kids?: boolean;
}

export const PlixLogo: React.FC<PlixLogoProps> = ({
  className = 'h-7',
  color = '#FFFFFF',
  kids = false,
}) => {
  return (
    <span className={`inline-flex items-center gap-1 select-none ${className}`}>
      <svg
        viewBox="0 0 124 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto"
        aria-label={kids ? 'PLIX kids' : 'PLIX'}
      >
        {/* P */}
        <path
          d="M2 5H17.5C24.4 5 29 9.1 29 15.2C29 21.3 24.4 25.5 17.5 25.5H11.5V34H2V5ZM11.5 18.2H16.5C18.8 18.2 20 17 20 15.2C20 13.4 18.8 12.2 16.5 12.2H11.5V18.2Z"
          fill={color}
        />
        {/* L */}
        <path
          d="M34 5H43.5V26H56V34H34V5Z"
          fill={color}
        />
        {/* Signature I with dotted/leaf stack */}
        <rect x="61" y="5" width="9.5" height="6.5" rx="1.2" fill={color} />
        <rect x="61" y="14.5" width="9.5" height="7" rx="1.2" fill={color} />
        <rect x="61" y="24.5" width="9.5" height="9.5" rx="1.2" fill={color} />
        {/* X */}
        <path
          d="M76 5H87.2L93.5 14.3L99.8 5H111L99.6 19.3L111.8 34H100.4L93.5 24.3L86.6 34H75.2L87.4 19.3L76 5Z"
          fill={color}
        />
      </svg>
      {kids && (
        <span
          className="text-[11px] font-bold tracking-tight lowercase self-end mb-0.5 leading-none"
          style={{ color }}
        >
          kids
        </span>
      )}
    </span>
  );
};
