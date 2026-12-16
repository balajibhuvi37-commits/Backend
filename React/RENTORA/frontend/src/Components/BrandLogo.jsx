import React from 'react';

export default function BrandLogo({ dark = false, size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={dark ? '#10B981' : '#0B192C'}
        />
        <path
          d="M20 7.5C13.925 7.5 9 12.26 9 18.13C9 25.08 17.56 32.16 19.34 33.54C19.73 33.84 20.27 33.84 20.66 33.54C22.44 32.16 31 25.08 31 18.13C31 12.26 26.075 7.5 20 7.5Z"
          fill={dark ? '#0B192C' : '#10B981'}
        />
        <path
          d="M20 12.2L13.8 17.2V24.2C13.8 24.64 14.16 25 14.6 25H18.1V20.5C18.1 20.06 18.46 19.7 18.9 19.7H21.1C21.54 19.7 21.9 20.06 21.9 20.5V25H25.4C25.84 25 26.2 24.64 26.2 24.2V17.2L20 12.2Z"
          fill="#FFFFFF"
        />
      </svg>
      <div className="leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${titleSize} ${
            dark ? 'text-white' : 'text-navy-900'
          }`}
        >
          RENT<span className="text-emerald-500">ORA</span>
        </span>
        {showTagline && (
          <p
            className={`text-[11px] font-medium tracking-wide mt-0.5 ${
              dark ? 'text-navy-200' : 'text-navy-500'
            }`}
          >
            Find Your Space. Feel at Home.
          </p>
        )}
      </div>
    </div>
  );
}
