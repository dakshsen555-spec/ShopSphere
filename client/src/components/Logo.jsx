export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#FF9F00" />
      <circle cx="20" cy="21" r="11" stroke="#1E3A8A" strokeWidth="2.4" />
      <ellipse
        cx="20"
        cy="21"
        rx="14"
        ry="5.5"
        transform="rotate(-18 20 21)"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <path
        d="M15 17.5C15 14.8 17.2 12.6 20 12.6C22.8 12.6 25 14.8 25 17.5"
        stroke="#1E3A8A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="12" r="2.6" fill="#FB641B" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  );
}
