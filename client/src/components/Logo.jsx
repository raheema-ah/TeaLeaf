export default function Logo({ className = '', light = false }) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 select-none ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7 shrink-0 sm:h-8 sm:w-8"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="18"
          className={light ? 'fill-cream/15 stroke-gold/70' : 'fill-forest stroke-forest'}
          strokeWidth="2"
        />
        <path
          d="M46 18C31.5 18 19.5 27.5 18 45C35.5 43.2 46 32.5 46 18Z"
          fill="#C5A15A"
          fillOpacity="0.28"
          stroke="#C5A15A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 45C25.5 36.2 33 28.5 44.5 19.5"
          stroke="#F8F5EC"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M27.5 35.5L28.5 28.5M34.5 28.5L41 27.5"
          stroke="#F8F5EC"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[19px] font-semibold tracking-[0.06em] sm:text-[23px] ${
            light ? 'text-cream' : 'text-forest dark:text-cream'
          }`}
        >
          TeaLeaf
        </span>
        <span
          className={`whitespace-nowrap text-[7.5px] font-medium uppercase tracking-[0.16em] sm:text-[9px] sm:tracking-[0.26em] ${
            light ? 'text-gold-200' : 'text-espresso/60 dark:text-gold-200/80'
          }`}
        >
          Nature in Every Sip
        </span>
      </span>
    </span>
  );
}
