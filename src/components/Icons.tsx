import type { ReactNode } from "react";

/**
 * Small line icons drawn with currentColor, so they follow the theme.
 * They are generic shapes, not brand logos. Use your own logo assets for providers.
 */
function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconGithub = (p: { size?: number }) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" {...stroke} />
    <path d="M9 18.5c-2.5.8-2.5-1.5-3.5-1.8M15 19v-2.2c0-.8-.1-1.2-.6-1.6 2-.2 4-1 4-4.4 0-1-.3-1.8-.9-2.4.1-.3.4-1.2-.1-2.4 0 0-.8-.2-2.5 1-1.5-.4-3-.4-4.5 0-1.7-1.2-2.5-1-2.5-1-.5 1.2-.2 2.1-.1 2.4-.6.6-.9 1.4-.9 2.4 0 3.4 2 4.2 4 4.4-.4.4-.6 1-.6 1.6V19" {...stroke} />
  </Icon>
);

export const IconGoogle = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M19.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.2h4.2c-.2 1-.7 1.8-1.5 2.4v2h2.4c1.4-1.3 2.4-3.3 2.4-5.9z" fill="currentColor" />
    <path d="M12 20c2 0 3.7-.7 4.9-1.8l-2.4-2c-.7.5-1.5.8-2.5.8-1.9 0-3.6-1.3-4.1-3.1H5.4v2.1C6.6 18.2 9.1 20 12 20z" fill="currentColor" opacity=".7" />
    <path d="M7.9 13.9c-.2-.5-.3-1.1-.3-1.9s.1-1.3.3-1.9V8.1H5.4C4.8 9.3 4.5 10.6 4.5 12s.3 2.7.9 3.9l2.5-2z" fill="currentColor" opacity=".5" />
    <path d="M12 7.1c1.1 0 2.1.4 2.9 1.1l2.2-2.2C15.7 4.8 14 4 12 4 9.1 4 6.6 5.8 5.4 8.1l2.5 2c.5-1.8 2.2-3 4.1-3z" fill="currentColor" opacity=".85" />
  </Icon>
);

export const IconApple = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M15.5 6.5c-1.3.1-2.4.8-3 .8s-1.6-.8-2.7-.8C8.3 6.5 7 7.3 6.3 8.6c-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.2 2.6 2.1 1 0 1.4-.7 2.7-.7s1.6.7 2.7.7c1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2.2-.9-2.2-3.4 0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6z" fill="currentColor" />
    <path d="M14.5 4c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" fill="currentColor" />
  </Icon>
);

export const IconMicrosoft = (p: { size?: number }) => (
  <Icon {...p}>
    <rect x="4" y="4" width="7" height="7" fill="currentColor" />
    <rect x="13" y="4" width="7" height="7" fill="currentColor" opacity=".8" />
    <rect x="4" y="13" width="7" height="7" fill="currentColor" opacity=".7" />
    <rect x="13" y="13" width="7" height="7" fill="currentColor" opacity=".6" />
  </Icon>
);

export const IconMail = (p: { size?: number }) => (
  <Icon {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="2" {...stroke} />
    <path d="M4 7l8 6 8-6" {...stroke} />
  </Icon>
);

export const IconLock = (p: { size?: number }) => (
  <Icon {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" {...stroke} />
    <path d="M8 10.5V8a4 4 0 018 0v2.5" {...stroke} />
  </Icon>
);

export const IconUser = (p: { size?: number }) => (
  <Icon {...p}>
    <circle cx="12" cy="9" r="3.5" {...stroke} />
    <path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5" {...stroke} />
  </Icon>
);

export const IconUpload = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" {...stroke} />
    <path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4" {...stroke} />
  </Icon>
);

export const IconSparkle = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" {...stroke} />
    <path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" />
  </Icon>
);

export const IconGear = (p: { size?: number }) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="3" {...stroke} />
    <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" {...stroke} />
  </Icon>
);

export const IconFile = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M6 3h8l4 4v14H6z" {...stroke} />
    <path d="M14 3v4h4" {...stroke} />
  </Icon>
);

export const IconChevron = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M7 10l5 5 5-5" {...stroke} />
  </Icon>
);

export const IconCheck = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} />
  </Icon>
);

export const IconClose = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6L6 18" {...stroke} />
  </Icon>
);

export const IconExplorer = (p: { size?: number }) => (
  <Icon {...p}>
    <path d="M4 5h6l2 2h8v12H4z" {...stroke} />
  </Icon>
);

export const IconSearch = (p: { size?: number }) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6" {...stroke} />
    <path d="M20 20l-4.5-4.5" {...stroke} />
  </Icon>
);

export const IconTerminal = (p: { size?: number }) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" {...stroke} />
    <path d="M7 9l3 3-3 3M12 15h5" {...stroke} />
  </Icon>
);
