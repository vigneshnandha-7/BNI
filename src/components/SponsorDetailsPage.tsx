import { BadgeCheck, Building2, Handshake, MapPin, Megaphone, UserRound } from "lucide-react";
import type { Sponsor } from "./SponsorsSection";
import SponsorLogo from "./SponsorLogo";

type SponsorDetailsPageProps = {
  sponsor: Sponsor;
};

const SponsorDetailsPage = ({ sponsor }: SponsorDetailsPageProps) => {
  const ownerInitials = sponsor.owner.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-[72vh] flex-col bg-white">
      <div className="grid flex-1 bg-white md:grid-cols-[0.9fr_1.4fr]">
        <aside className="flex flex-col justify-between border-r-2 border-[#D4AF37] bg-white p-6 pr-14 pt-20 sm:p-8 sm:pt-24 md:pr-8">
          <div>
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border-2 border-[#D4AF37] bg-white p-3 sm:h-28 sm:w-28">
              <SponsorLogo name={sponsor.name} />
            </div>

            <div className="mt-6">
              <p className="text-sm font-semibold uppercase text-[#B69018]">{sponsor.tier}</p>
              <h3 id="sponsor-details-title" className="mt-2 font-heading text-4xl font-bold text-[#8A6F10] sm:text-5xl">
                {sponsor.name}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#7B6729]">{sponsor.description}</p>
            </div>
          </div>

          <div className="mt-8 border-t-2 border-[#D4AF37] pt-5">
            <p className="text-xs font-semibold uppercase text-[#B69018]">Sponsor Type</p>
            <p className="mt-2 text-lg font-semibold text-[#8A6F10]">{sponsor.tier}</p>
          </div>
        </aside>

        <main className="space-y-6 bg-white p-6 sm:p-8 md:p-10">
          <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-lg border-2 border-[#D4AF37] bg-white p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-[#D4AF37] bg-white">
                  {sponsor.owner.photoUrl ? (
                    <img
                      src={sponsor.owner.photoUrl}
                      alt={`${sponsor.owner.name} profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-[#B69018]">{ownerInitials}</span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-[#B69018]">Company Owner</p>
                  <h4 className="mt-1 font-heading text-2xl font-bold text-[#8A6F10]">{sponsor.owner.name}</h4>
                  <p className="mt-1 text-sm font-semibold text-[#9C8230]">{sponsor.owner.role}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#7B6729]">{sponsor.owner.bio}</p>
            </div>

            <div className="rounded-lg border-2 border-[#D4AF37] bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37] bg-white text-[#B69018]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase text-[#B69018]">Company Details</p>
                  <h4 className="font-heading text-2xl font-bold text-[#8A6F10]">{sponsor.company.industry}</h4>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#7B6729]">{sponsor.company.summary}</p>
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#8A6F10]">
                <MapPin className="h-4 w-4 text-[#B69018]" aria-hidden="true" />
                {sponsor.company.location}
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37] bg-white text-[#B69018]">
                <Megaphone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-[#B69018]">Primary Highlight</p>
                <h4 className="font-heading text-2xl font-bold text-[#8A6F10]">Sponsor Visibility</h4>
              </div>
            </div>
            <p className="mt-4 rounded-lg border-2 border-[#D4AF37] bg-white p-5 text-base font-medium leading-7 text-[#7B6729]">
              {sponsor.highlight}
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37] bg-white text-[#B69018]">
                <BadgeCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-[#B69018]">Benefits</p>
                <h4 className="font-heading text-2xl font-bold text-[#8A6F10]">Partnership Value</h4>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {sponsor.benefits.map((benefit) => (
                <div key={benefit} className="rounded-lg border-2 border-[#D4AF37] bg-white p-4">
                  <p className="text-sm font-semibold leading-6 text-[#7B6729]">{benefit}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border-2 border-[#D4AF37] bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37] bg-white text-[#B69018]">
                <Handshake className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-[#B69018]">Partnership Notes</p>
                <h4 className="font-heading text-2xl font-bold text-[#8A6F10]">Event Presence</h4>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#7B6729]">
              {sponsor.name} is featured as part of the official sponsor lineup for the tournament, supporting the match-day
              experience and the wider BNI Trichy cricket community.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37] bg-white text-[#B69018]">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-[#B69018]">Related Topics</p>
                <h4 className="font-heading text-2xl font-bold text-[#8A6F10]">Sponsor Focus Areas</h4>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {sponsor.relatedTopics.map((topic) => (
                <span key={topic} className="rounded-md border-2 border-[#D4AF37] bg-white px-3 py-2 text-sm font-semibold text-[#8A6F10]">
                  {topic}
                </span>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default SponsorDetailsPage;
