import React from "react";

export function MoldovanStitchDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-6 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-[#D8CBB8]" />
      <svg
        width="108"
        height="18"
        viewBox="0 0 108 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Traditional geometric Moldovan diamond stitch motif */}
        <path d="M8 9L14 3L20 9L14 15L8 9Z" stroke="#8B1E24" strokeWidth="1.5" fill="none" />
        <path d="M12.5 9L14 7.5L15.5 9L14 10.5L12.5 9Z" fill="#2E5339" />

        <path d="M28 9L32 5L36 9L32 13L28 9Z" fill="#8B1E24" />
        <path d="M44 9L54 2L64 9L54 16L44 9Z" stroke="#8B1E24" strokeWidth="1.6" fill="#FAF6EE" />
        <path d="M49 9L54 5.5L59 9L54 12.5L49 9Z" fill="#8B1E24" />
        <circle cx="54" cy="9" r="1.4" fill="#C88E2B" />

        <path d="M72 9L76 5L80 9L76 13L72 9Z" fill="#8B1E24" />

        <path d="M88 9L94 3L100 9L94 15L88 9Z" stroke="#8B1E24" strokeWidth="1.5" fill="none" />
        <path d="M92.5 9L94 7.5L95.5 9L94 10.5L92.5 9Z" fill="#2E5339" />
      </svg>
      <div className="h-px flex-1 bg-[#D8CBB8]" />
    </div>
  );
}

export function OpenBookIllustration({ animated = false }: { animated?: boolean }) {
  return (
    <svg
      width="72"
      height="54"
      viewBox="0 0 72 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      {/* Leather cover */}
      <path
        d="M6 13C6 11.3431 7.34315 10 9 10H33C34.6569 10 36 11.3431 36 13V44C36 44 24 41 9 44C7.34315 44 6 42.6569 6 41V13Z"
        fill="#6D3B26"
        stroke="#3E2723"
        strokeWidth="1.5"
      />
      <path
        d="M66 13C66 11.3431 64.6569 10 63 10H39C37.3431 10 36 11.3431 36 13V44C36 44 48 41 63 44C64.6569 44 66 42.6569 66 41V13Z"
        fill="#6D3B26"
        stroke="#3E2723"
        strokeWidth="1.5"
      />
      {/* Parchment left page */}
      <path
        d="M10 12C18 10 28 11 35 14V41C27 38.5 18 38.5 10 40.5V12Z"
        fill="#FAF6EE"
        stroke="#D8CBB8"
        strokeWidth="1"
      />
      {/* Parchment right page */}
      <path
        d="M62 12C54 10 44 11 37 14V41C45 38.5 54 38.5 62 40.5V12Z"
        fill="#F4EDE0"
        stroke="#D8CBB8"
        strokeWidth="1"
      />
      {/* Turning page when loading */}
      {animated && (
        <path
          d="M36 14C44 9.5 53 9 60 11V38C52 36 43 37 36 41V14Z"
          fill="#FCF9F2"
          stroke="#C88E2B"
          strokeWidth="1.2"
          className="origin-left animate-page-flutter"
        />
      )}
      {/* Lines on left page */}
      <line x1="15" y1="19" x2="29" y2="19.5" stroke="#B6A48E" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="15" y1="24" x2="30" y2="24.5" stroke="#B6A48E" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="15" y1="29" x2="27" y2="29.5" stroke="#B6A48E" strokeWidth="1.2" strokeLinecap="round" />
      {/* Bookmark ribbon */}
      <path d="M35 41V50L37 48L39 50V41H35Z" fill="#8B1E24" />
    </svg>
  );
}
