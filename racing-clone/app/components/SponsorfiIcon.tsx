type SponsorfiIconProps = {
  className?: string;
};

export default function SponsorfiIcon({ className = "w-7 h-7" }: SponsorfiIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <mask id="sponsorfi-cutout">
          <rect width="64" height="64" fill="white" />
          <path
            d="M32 25c2.8 5.6 5 7.9 10.6 10.6-5.6 2.7-7.8 5-10.6 10.6-2.8-5.6-5-7.9-10.6-10.6 5.6-2.7 7.8-5 10.6-10.6z"
            fill="black"
          />
        </mask>
      </defs>
      <g
        mask="url(#sponsorfi-cutout)"
        stroke="currentColor"
        strokeWidth="10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="32" cy="32" rx="20" ry="11" transform="rotate(-30 32 32)" />
        <ellipse cx="32" cy="32" rx="20" ry="11" transform="rotate(26 32 32)" />
        <ellipse cx="32" cy="32" rx="20" ry="11" transform="rotate(88 32 32)" />
      </g>
    </svg>
  );
}
