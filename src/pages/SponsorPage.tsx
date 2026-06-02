import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import SponsorDetailsPage from "@/components/SponsorDetailsPage";
import { getSponsorSlug, sponsors } from "@/components/SponsorsSection";
import NotFound from "./NotFound";

const SponsorPage = () => {
  const { sponsorSlug } = useParams();
  const sponsor = sponsors.find((item) => getSponsorSlug(item.name) === sponsorSlug);

  if (!sponsor) return <NotFound />;

  return (
    <main>
      <div className="relative min-h-[calc(100vh-4rem)] bg-gradient-card">
        <Link
          to="/"
          state={{ scrollTarget: "sponsors" }}
          className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-md bg-white/80 px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Sponsors
        </Link>
        <SponsorDetailsPage sponsor={sponsor} />
      </div>
    </main>
  );
};

export default SponsorPage;
