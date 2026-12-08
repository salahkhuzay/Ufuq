"use client";

import { useRef, useState } from "react";
import type { DragEvent as ReactDragEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { IconUpload } from "./icons";

interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label: string;
  hint?: string;
}

/**
 * منطقة رفع ملفات تدعم السحب والإفلات والنقر
 * تُستخدم في جميع الوحدات لتوحيد تجربة الرفع
 */
export default function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  label,
  hint,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: ReactDragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  const handleKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Enter") inputRef.current?.click();
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      onKeyDown={handleKey}
      role="button"
      tabIndex={0}
      className={`card flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-14 text-center transition-colors ${
        dragging
          ? "border-brand-500 bg-brand-50"
          : "border-slate-300 hover:border-brand-400 hover:bg-slate-50"
      }`}
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <IconUpload className="h-8 w-8" />
      </span>
      <p className="text-lg font-bold text-slate-700">{label}</p>
      {hint && <p className="max-w-md text-sm leading-6 text-slate-500">{hint}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const f = Array.from(e.target.files ?? []);
          if (f.length) onFiles(multiple ? f : f.slice(0, 1));
          e.target.value = "";
        }}
      />
    </div>
  );
}
