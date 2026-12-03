import { useState } from "react";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ANNOUNCEMENT_COPIES = [0, 1, 2, 3];

export default function AnnouncementTicker() {
  const [hovered, setHovered] = useState(false);
  const [clickPaused, setClickPaused] = useState(false);
  const { t } = useTranslation();
  const paused = hovered || clickPaused;

  function togglePaused() {
    setClickPaused((current) => !current);
  }

  return (
    <div
      role="region"
      aria-label={t("announcements.label")}
      className="flex h-10 items-center gap-2 border-t border-primary/15 bg-primary/5 px-2 text-xs text-foreground sm:gap-3 sm:px-4 sm:text-sm"
      onClick={togglePaused}
    >
      <div
        className="min-w-0 flex-1 overflow-hidden"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className="announcement-track flex w-max items-center"
          style={{ animationPlayState: paused ? "paused" : "running" }}
          aria-live="off"
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-8 px-4 sm:gap-12 sm:px-6"
            >
              {ANNOUNCEMENT_COPIES.map((announcement) => (
                <span
                  key={announcement}
                  aria-hidden={copy === 1 || announcement > 0}
                  className="inline-flex shrink-0 items-center gap-2"
                >
                  <Sparkles size={15} className="shrink-0 text-primary" aria-hidden="true" />
                  <span className="font-semibold text-primary">{t("announcements.new")}</span>
                  <span>{t("announcements.favorites")}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Link
        to="/settings"
        onClick={(event) => event.stopPropagation()}
        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-medium text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary sm:px-3"
      >
        <span className="hidden sm:inline">{t("announcements.action")}</span>
        <span className="sm:hidden">{t("announcements.actionShort")}</span>
        <ArrowRight size={14} aria-hidden="true" />
      </Link>

      <button
        type="button"
        aria-label={t(clickPaused ? "announcements.resume" : "announcements.pause")}
        aria-pressed={clickPaused}
        onClick={(event) => {
          event.stopPropagation();
          togglePaused();
        }}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-foreground/60 hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
      >
        {clickPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}
