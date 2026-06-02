import { useEffect, useState } from "react";
import { ArrowRight, Eye, MapPin, Newspaper, PlayCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getNewsItems, getNewsItemsAsync, subscribeToNewsItems, type NewsItem } from "@/lib/newsStorage";

const NewsBlogsSection = () => {
  const navigate   = useNavigate();
  const [newsItems, setNewsItems] = useState<NewsItem[]>(() => getNewsItems());

  // Load from API on mount, then stay reactive via subscription
  useEffect(() => {
    void getNewsItemsAsync();                              // fills cache & fires event
    return subscribeToNewsItems(() => setNewsItems(getNewsItems()));
  }, []);

  const featuredNews = newsItems.slice(0, 3);

  return (
    <section id="news-blogs" className="relative px-4 py-12 md:py-16 bg-gradient-to-b from-[#6C2691] to-[#3F0470]">
      <div className="with-side-pattern-light absolute inset-0 pointer-events-none"></div>
      <div className="container relative z-10 mx-auto">
        <div className="mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-white/80">Latest Updates</p>
            <h2 className="font-heading text-3xl font-bold uppercase text-white md:text-4xl">News & Blogs</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
              Tournament news, match stories, venue updates, and YouTube media added from the admin panel.
            </p>
          </div>
          <button type="button" className="gold-button inline-flex items-center gap-2 self-start" onClick={() => navigate("/news")}>
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            View All
          </button>
        </div>

        {featuredNews.length === 0 ? (
          <p className="text-muted-foreground text-sm">No news yet. Check back soon!</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredNews.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className="group overflow-hidden rounded-lg border border-primary/25 bg-white text-left shadow-[0_16px_34px_rgba(52,48,39,0.13)] transition hover:-translate-y-1 hover:shadow-[0_22px_42px_rgba(52,48,39,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onClick={() => navigate("/news")}
              >
                <div className="relative aspect-video overflow-hidden bg-[#1F1B13]">
                  {item.mediaEmbedUrl ? (
                    <div className="flex h-full w-full items-center justify-center bg-black">
                      <PlayCircle className="h-14 w-14 text-primary opacity-90" />
                    </div>
                  ) : (
                    <img
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      src="https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=800"
                      alt={item.newsTitle.en}
                      loading="lazy"
                    />
                  )}
                  {index === 0 && (
                    <span className="absolute bottom-3 left-3 rounded-md bg-primary px-3 py-1 text-xs font-semibold uppercase text-primary-foreground">Latest</span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-2xl font-bold leading-7 text-foreground">{item.newsTitle.en}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{item.newsDescription.en}</p>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {item.venue.en && (
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{item.venue.en}</span>
                    )}
                    <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{item.audience.toLocaleString()} views</span>
                    {item.matchTime.en && (
                      <span className="ml-auto font-medium text-primary">{item.matchTime.en}</span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Read More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsBlogsSection;
