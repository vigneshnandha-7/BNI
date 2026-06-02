import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CalendarDays, Clock, Eye, MapPin, Newspaper, PlayCircle, Users, X } from "lucide-react";
import type { Language, NewsItem } from "@/lib/newsStorage";

type NewsDetailsPopupProps = {
  post: NewsItem | null;
  onClose: () => void;
  formatDate: (date: string) => string;
  language: Language;
  autoOpenVideo?: boolean;
};

const NewsDetailsPopup = ({ post, onClose, formatDate, language, autoOpenVideo = false }: NewsDetailsPopupProps) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (!post) {
      return;
    }

    window.requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
    });
    setVideoOpen(autoOpenVideo);
  }, [post, autoOpenVideo]);

  useEffect(() => {
    if (!post) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (videoOpen) {
          setVideoOpen(false);
          return;
        }
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [post, onClose, videoOpen]);

  if (!post) {
    return null;
  }

  const isTamil = language === "ta";
  const facts = [
    {
      label: isTamil ? "இடம்" : "Venue",
      value: post.venue[language],
      icon: MapPin,
    },
    {
      label: isTamil ? "நேரம்" : "Time",
      value: post.matchTime[language],
      icon: Clock,
    },
    {
      label: isTamil ? "பார்வைகள்" : "Audience",
      value: `${post.audience.toLocaleString("en-IN")} ${isTamil ? "பார்வைகள்" : "views"}`,
      icon: Users,
    },
    {
      label: isTamil ? "நிலை" : "Status",
      value: post.status[language],
      icon: CalendarDays,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999] bg-[#FFF8F0]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-detail-title"
    >
      <article className="flex h-dvh w-full flex-col overflow-hidden bg-[#FFF8F0] text-left">
        <div className="flex shrink-0 items-center justify-between border-b border-primary/25 bg-[#FFF8F0] px-4 py-3 sm:px-6">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={onClose}
            aria-label="Back to news"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isTamil ? "பின் செல்ல" : "Back"}
          </button>
          <button
            type="button"
            className="rounded-md bg-white p-2 text-foreground shadow-sm transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={onClose}
            aria-label="Close news detail"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto scroll-smooth">
          <section className="bg-[#F7E7AE] p-5 sm:p-7 lg:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase text-primary">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {formatDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-4 w-4" aria-hidden="true" />
                {post.audience.toLocaleString("en-IN")} {isTamil ? "பார்வைகள்" : "views"}
              </span>
            </div>

            <h2 id="news-detail-title" className="mt-4 max-w-5xl font-heading text-3xl font-bold leading-tight text-foreground md:text-5xl">
              {post.newsTitle[language]}
            </h2>
            <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
              {post.newsDescription[language]}
            </p>
          </section>

          <section className="p-5 pb-14 sm:p-7 lg:p-8 lg:pb-20">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {facts.map((fact) => {
                const Icon = fact.icon;

                return (
                  <div key={fact.label} className="rounded-lg border border-black/80 bg-white p-5">
                    <Icon className="h-6 w-6 text-foreground" aria-hidden="true" />
                    <p className="mt-4 text-xs font-bold uppercase text-foreground">{fact.label}</p>
                    <p className="mt-2 text-base font-bold leading-6 text-foreground">{fact.value}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 rounded-lg border border-black/80 bg-[#F7E7AE] p-5 sm:p-6">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-foreground">
                    <Newspaper className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase text-foreground">{isTamil ? "செய்தி விவரம்" : "News Detail"}</p>
                    <h3 className="font-heading text-3xl font-bold leading-8 text-foreground">{post.newsTitle[language]}</h3>
                    <p className="mt-5 max-w-4xl text-base leading-8 text-foreground">{post.newsDescription[language]}</p>
                  </div>
                </div>

                {/* <button
                  type="button"
                  className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-[0_16px_32px_rgba(52,48,39,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={() => setVideoOpen(true)}
                  aria-label={isTamil ? "முழு திரை வீடியோவை திற" : "Open full screen video"}
                >
                  <iframe
                    className="pointer-events-none h-full w-full"
                    src={`${post.mediaEmbedUrl}?rel=0&controls=0&modestbranding=1`}
                    title={post.newsTitle[language]}
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/35 text-white transition hover:bg-black/25">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-primary shadow-lg">
                      <PlayCircle className="h-8 w-8" aria-hidden="true" />
                    </span>
                    <span className="rounded-md bg-white px-3 py-1.5 text-xs font-bold uppercase text-foreground">
                      {isTamil ? "வீடியோ பார்க்க" : "Play Video"}
                    </span>
                  </span>
                </button> */}
              </div>
            </div>

            <main className="mt-7 rounded-lg border border-primary/25 bg-white p-5">
              <p className="text-xs font-semibold uppercase text-primary">{isTamil ? "போட்டி கதை" : "Match Story"}</p>
              <h3 className="mt-2 font-heading text-3xl font-bold text-foreground">{post.matchStoryTitle[language]}</h3>
              <p className="mt-4 max-w-4xl whitespace-pre-line text-base leading-8 text-foreground">
                {post.matchStoryDescription[language]}
              </p>
            </main>
          </section>
        </div>

        {videoOpen && (
          <div
            className="fixed inset-0 z-[10000] flex flex-col bg-black"
            role="dialog"
            aria-modal="true"
            aria-label="Full screen video player"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/15 px-4">
              <p className="line-clamp-1 text-sm font-semibold text-white">{post.newsTitle[language]}</p>
              <button
                type="button"
                className="rounded-md bg-white p-2 text-foreground transition hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onClick={() => setVideoOpen(false)}
                aria-label="Close full screen video"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <iframe
                className="h-full w-full"
                src={`${post.mediaEmbedUrl}?autoplay=1&rel=0`}
                title={post.newsTitle[language]}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

export default NewsDetailsPopup;
