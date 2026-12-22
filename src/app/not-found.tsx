import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { getDictionary } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getDictionary();
  return (
    <AppWindow>
      <div className="info-page">
        <h1>{t.common.notFoundTitle}</h1>
        <p className="info-lead">{t.common.notFoundBody}</p>
        <Link className="btn btn-gold" href="/">
          {t.common.goHomeButton}
        </Link>
      </div>
    </AppWindow>
  );
}
