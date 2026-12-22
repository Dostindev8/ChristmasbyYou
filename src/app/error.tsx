"use client";

import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { useI18n } from "@/i18n/client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  return (
    <AppWindow>
      <div className="info-page" role="alert">
        <h1>{t.common.errorTitle}</h1>
        <p className="info-lead">{t.common.errorBody}</p>
        <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-gold" onClick={reset}>
            {t.common.retry}
          </button>
          <Link className="btn btn-ghost" href="/">
            {t.common.goHomeButton}
          </Link>
        </p>
      </div>
    </AppWindow>
  );
}
