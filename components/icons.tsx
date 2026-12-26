import type { ReactNode } from "react";

/**
 * أيقونات SVG خفيفة بأسلوب stroke — تُستخدم في جميع واجهات التطبيق
 * (بدون مكتبات خارجية لتقليل حجم الحزمة)
 */

interface IconProps {
  className?: string;
}

function Base({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-5 w-5"}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** شعار مبنى بلدي */
export function IconLandmark({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M3 21h18" />
      <path d="M4 18h16" />
      <path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7" />
      <path d="m12 3 9 5H3z" />
    </Base>
  );
}

export function IconHome({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </Base>
  );
}

export function IconTable({ className }: IconProps) {
  return (
    <Base className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M9 4v16" />
      <path d="M15 4v16" />
    </Base>
  );
}

export function IconFileText({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6M9 17h6" />
    </Base>
  );
}

export function IconImage({ className }: IconProps) {
  return (
    <Base className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-4.5-4.5L6 21" />
    </Base>
  );
}

export function IconInfo({ className }: IconProps) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </Base>
  );
}

export function IconMenu({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Base>
  );
}

export function IconX({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Base>
  );
}

export function IconDownload({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </Base>
  );
}

export function IconUpload({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m17 8-5-5-5 5" />
      <path d="M12 3v12" />
    </Base>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M12 5v14M5 12h14" />
    </Base>
  );
}

export function IconTrash({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </Base>
  );
}

export function IconSearch({ className }: IconProps) {
  return (
    <Base className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </Base>
  );
}

export function IconRotateCw({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </Base>
  );
}

export function IconType({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M4 7V5h16v2" />
      <path d="M12 5v14" />
      <path d="M9 19h6" />
    </Base>
  );
}

export function IconStamp({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M5 22h14" />
      <path d="M19.3 13.7A2.5 2.5 0 0 0 17.5 13h-11a2.5 2.5 0 0 0-1.8.7l-.7.8a2.5 2.5 0 0 0 1.8 4.2h12.4a2.5 2.5 0 0 0 1.8-4.2z" />
      <path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13" />
    </Base>
  );
}

export function IconHighlighter({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m9 11-6 6v3h3l6-6" />
      <path d="m12 8 4 4" />
      <path d="m14 4 6 6-3 3-6-6z" />
    </Base>
  );
}

export function IconEyeOff({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.2 1.5M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.2-1.5" />
      <path d="m3 3 18 18" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </Base>
  );
}

export function IconLayers({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m12 2 9 5-9 5-9-5z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </Base>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M20 6 9 17l-5-5" />
    </Base>
  );
}

export function IconCopy({ className }: IconProps) {
  return (
    <Base className={className}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Base>
  );
}

export function IconCursor({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
    </Base>
  );
}

export function IconArchive({ className }: IconProps) {
  return (
    <Base className={className}>
      <rect x="2" y="3" width="20" height="5" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </Base>
  );
}

export function IconFilePlus({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M12 12v6M9 15h6" />
    </Base>
  );
}

export function IconArrowUp({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </Base>
  );
}

export function IconArrowDown({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </Base>
  );
}

export function IconSparkles({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m12 3-1.2 4.2L7 8.5l3.8 1.3L12 14l1.2-4.2L17 8.5l-3.8-1.3z" />
      <path d="m19 14-.7 2.3L16 17l2.3.7L19 20l.7-2.3L22 17l-2.3-.7z" />
      <path d="m5 14-.6 1.9L2.5 16l1.9.6L5 18.5l.6-1.9 1.9-.6-1.9-.6z" />
    </Base>
  );
}

export function IconArrowLeft({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </Base>
  );
}

export function IconShield({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </Base>
  );
}

export function IconCode({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m8 9-4 3 4 3" />
      <path d="m16 9 4 3-4 3" />
      <path d="m14 5-4 14" />
    </Base>
  );
}

export function IconBookmark({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z" />
    </Base>
  );
}

export function IconClock({ className }: IconProps) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Base>
  );
}

export function IconSettings({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      <path d="m19.4 15 .1.1a2 2 0 0 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4V19a2 2 0 0 1-4 0v-.2a2 2 0 0 0-3.4-1.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A2 2 0 0 0 3.6 11H3.5a2 2 0 0 1 0-4h.2a2 2 0 0 0 1.4-3.4L5 3.5a2 2 0 1 1 2.8-2.8l.1.1A2 2 0 0 0 11.3 0h.2a2 2 0 0 1 4 0v.2a2 2 0 0 0 3.4 1.4l.1-.1A2 2 0 1 1 21.8 4l-.1.1A2 2 0 0 0 23.1 7h.2a2 2 0 0 1 0 4h-.2a2 2 0 0 0-1.4 3.4z" transform="translate(-1.5 1.5) scale(.88)" />
    </Base>
  );
}

export function IconMore({ className }: IconProps) {
  return (
    <Base className={className}>
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
    </Base>
  );
}

export function IconChevronDown({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="m6 9 6 6 6-6" />
    </Base>
  );
}

export function IconFilePdf({ className }: IconProps) {
  return (
    <Base className={className}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 15h2a2 2 0 0 0 0-4H8v6M13 17v-6h2a2 2 0 0 1 0 4h-2M19 11h-3v6" />
    </Base>
  );
}

export function IconFileSpreadsheet({ className }: IconProps) {
  return (
    <Base className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 3v18M15 3v18M3 15h18" />
    </Base>
  );
}
