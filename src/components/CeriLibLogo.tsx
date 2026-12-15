interface CeriLibLogoProps {
  className?: string;
}

export function CeriLibLogo({ className = '' }: CeriLibLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="3"
          width="24"
          height="22"
          rx="3"
          stroke="#E3DDD3"
          strokeWidth="1.25"
          fill="#FFFFFF"
        />
        {/* Clean architectural book spine & open pages */}
        <path
          d="M7.5 8.5C9.5 7.5 12 7.5 14 9C16 7.5 18.5 7.5 20.5 8.5V19.5C18.5 18.6 16 18.6 14 20C12 18.6 9.5 18.6 7.5 19.5V8.5Z"
          stroke="#26211E"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M14 9V20"
          stroke="#7A2E3A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="14" cy="6.2" r="1.4" fill="#7A2E3A" />
      </svg>
      <span className="font-serif text-xl font-bold tracking-tight text-[#26211E] whitespace-nowrap">
        Ceri<span className="text-[#7A2E3A]">Lib</span>
      </span>
    </span>
  );
}
