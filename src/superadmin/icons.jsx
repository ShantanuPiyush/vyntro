const S = ({ children, size = 20, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const I = {
  menu: <S size={22}><path d="M4 6h16M4 12h16M4 18h16" /></S>,
  search: <S size={20}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></S>,
  bell: <S size={23}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0" /></S>,
  chevDown: <S size={16} sw={2.3}><path d="M6 9l6 6 6-6" /></S>,
  chevUp: <S size={16} sw={2.3}><path d="M6 15l6-6 6 6" /></S>,
  chevL: <S size={16} sw={2.3}><path d="M15 6l-6 6 6 6" /></S>,
  chevR: <S size={16} sw={2.3}><path d="M9 6l6 6-6 6" /></S>,
  home: <S><path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" /></S>,
  building: <S><rect x="4" y="3" width="10" height="18" rx="1" /><path d="M14 9h6v12h-6M8 7h2M8 11h2M8 15h2" /></S>,
  users: <S><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.3c2.3.7 4 2.6 4 5.7" /></S>,
  shield: <S><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" /></S>,
  shieldCheck: <S><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></S>,
  gear: <S><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></S>,
  plus: <S size={20}><path d="M12 5v14M5 12h14" /></S>,
  pencil: <S size={18}><path d="M4 20h4L19 9l-4-4L4 16v4z" /></S>,
  dots: <S sw={3}><path d="M5 12h.01M12 12h.01M19 12h.01" /></S>,
  grid: <S><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></S>,
  list: <S><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></S>,
  mail: <S size={17}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></S>,
  calendar: <S size={17}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></S>,
  check: <S size={26}><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></S>,
  pause: <S size={26}><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></S>,
  logout: <S size={18}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></S>,
  eye: <S size={20}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></S>,
  eyeOff: <S size={20}><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></S>,
  lock: <S size={20}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></S>,
  mailBig: <S size={20}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></S>,
  headset: <S size={20}><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></S>,
  catalog: <S size={24}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z" /><path d="M8 7h7M8 11h7" /></S>,
  chart: <S size={24}><path d="M5 20v-6M10 20V6M15 20v-9M20 20V9" /></S>,
  collapse: <S size={22} sw={2}><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" /></S>,
  crown: <S size={20}><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z" /></S>,
  rocket: <S size={16}><path d="M5 19c0-3 1-5 3-7l4-4c3-3 7-4 9-4 0 2-1 6-4 9l-4 4c-2 2-4 3-7 3" /><circle cx="15" cy="9" r="1.5" /></S>,
  layers: <S size={16}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></S>,
  warn: <S size={18}><path d="M12 3l10 18H2L12 3z" /><path d="M12 10v5M12 18h.01" /></S>,
  refresh: <S size={18}><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" /></S>,
  globe: <S><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></S>,
  phone: <S><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></S>,
  briefcase: <S><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></S>,
  pin: <S><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></S>,
  hash: <S><path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16" /></S>,
  doc: <S><path d="M6 3h9l4 4v14H6V3z" /><path d="M14 3v5h5M9 13h7M9 17h7" /></S>,
  bank: <S><path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" /></S>,
  stack: <S><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" /></S>,
  user: <S><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></S>,
  userBig: <S size={30}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></S>,
  buildingBig: <S size={30}><rect x="4" y="3" width="10" height="18" rx="1" /><path d="M14 9h6v12h-6M8 7h2M8 11h2M8 15h2" /></S>,
};

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 44 40" aria-hidden="true">
      <defs>
        <linearGradient id="vyG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ec4899" />
          <stop offset="0.5" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <path d="M1 3h11l10 19L32 3h11L27 37H17z" fill="url(#vyG)" />
    </svg>
  );
}

export function Brand({ size = 34, color = "#fff", text = 24 }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <LogoMark size={size} />
      <span style={{ color, fontSize: text, fontWeight: 800, letterSpacing: 0.5, lineHeight: 1 }}>
        VYNTRO<sup style={{ fontSize: text * 0.35, fontWeight: 600, marginLeft: 1 }}>™</sup>
      </span>
    </span>
  );
}
