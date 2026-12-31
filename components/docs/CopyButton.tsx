"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Check, Copy } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";

interface CopyButtonProps {
  value: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export function CopyButton({
  value,
  label,
  ariaLabel,
  className = "",
}: CopyButtonProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    let ok = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    }
  }

  const buttonText = copied
    ? t.docsPage.copiedBtn
    : (label ?? t.docsPage.copyBtn);

  return (
    <Button
      aria-label={ariaLabel ?? buttonText}
      className={`h-7 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs font-medium ${className}`.trim()}
      size="sm"
      variant={copied ? "primary" : "secondary"}
      onPress={handleCopy}
    >
      {copied ? (
        <Check aria-hidden="true" className="size-3.5" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
      <span>{buttonText}</span>
    </Button>
  );
}
