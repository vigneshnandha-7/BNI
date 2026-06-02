import { useNavigate } from "react-router-dom";
import sampleOwnerPhoto from "@/assets/sample-owner-photo.png";
import SponsorLogo from "./SponsorLogo";
export type Sponsor = {
  name: string;
  tier: string;
  description: string;
  highlight: string;
  benefits: string[];
  owner: {
    name: string;
    role: string;
    photoUrl?: string;
    bio: string;
  };
  company: {
    industry: string;
    location: string;
    summary: string;
  };
  relatedTopics: string[];
};

export const getSponsorSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const sponsors: Sponsor[] = [
  {
    name: "Tata",
    tier: "Title Sponsor",
    description: "Tata Group is one of India’s largest and most respected multinational conglomerates, headquartered in Mumbai. Founded in 1868 by Jamsetji Tata, the group has grown into a global enterprise with operations in over 100 countries across six continents.With a strong legacy of trust, innovation, and ethical business practices, Tata Group operates in diverse sectors including steel, automobiles, information technology, telecommunications, power, hospitality, and consumer goods. Some of its major companies include Tata Consultancy Services (TCS), Tata Motors, Tata Steel, Tata Power, and Indian Hotels Company Limited A defining feature of Tata Group is its commitment to social responsibility. A significant portion of the group’s profits is invested in philanthropic initiatives through trusts, supporting education, healthcare, rural development, and community welfare.",
    highlight: "Tournament naming and premium on-ground visibility",
    benefits: ["Brand presence across tournament screens", "Featured logo placement", "Priority event visibility"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Represents the brand partnership and supports the tournament's sponsor engagement activities.",
    },
    company: {
      industry: "Business Group",
      location: "India",
      summary: "A leading sponsor brand associated with trust, scale, and premium event visibility.",
    },
    relatedTopics: ["Brand Visibility", "Tournament Naming", "Community Presence"],
  },
  {
    name: "Dream11",
    tier: "Official Partner",
    description: "Official partner connected with match-day excitement and fan engagement.",
    highlight: "Fantasy cricket and audience engagement partner",
    benefits: ["Match-day fan activations", "Sponsor mentions", "Digital visibility"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Coordinates sponsor presence around digital engagement and match-day fan activity.",
    },
    company: {
      industry: "Sports Technology",
      location: "India",
      summary: "A sports-focused brand connected with interactive cricket experiences and audience participation.",
    },
    relatedTopics: ["Fan Engagement", "Fantasy Cricket", "Digital Activation"],
  },
  {
    name: "CRED",
    tier: "Official Partner",
    description: "Official partner associated with premium member experiences during the tournament.",
    highlight: "Member rewards and premium activations",
    benefits: ["Premium audience reach", "Member engagement", "Event branding support"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Supports premium sponsor experiences and member-focused event engagement.",
    },
    company: {
      industry: "Financial Services",
      location: "India",
      summary: "A premium brand partner positioned around rewards, member value, and high-trust experiences.",
    },
    relatedTopics: ["Member Rewards", "Premium Experience", "Brand Trust"],
  },
  {
    name: "Swiggy",
    tier: "Official Partner",
    description: "Official partner helping add convenience and energy around the event.",
    highlight: "Food, refreshment, and event support",
    benefits: ["Refreshment visibility", "Crowd engagement", "On-ground partner recognition"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Helps connect the brand with event convenience, refreshments, and crowd activity.",
    },
    company: {
      industry: "Food Delivery",
      location: "India",
      summary: "A convenience-led brand partner supporting food, refreshment, and event-day energy.",
    },
    relatedTopics: ["Food Support", "Crowd Experience", "Event Convenience"],
  },
  {
    name: "Jio",
    tier: "Digital Streaming",
    description: "Digital streaming sponsor supporting online visibility for tournament moments.",
    highlight: "Streaming and digital reach partner",
    benefits: ["Online match visibility", "Digital sponsor placement", "Highlight reach"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Represents digital reach, streaming visibility, and online sponsor presence.",
    },
    company: {
      industry: "Telecom and Digital",
      location: "India",
      summary: "A digital-first partner helping extend the tournament audience through online visibility.",
    },
    relatedTopics: ["Digital Reach", "Streaming", "Online Highlights"],
  },
  {
    name: "Upstox",
    tier: "Official Partner",
    description: "Official partner backing the tournament's professional and growth-focused spirit.",
    highlight: "Financial technology partner",
    benefits: ["Professional audience reach", "Brand association", "Tournament partner visibility"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Connects the brand with professional growth, finance, and tournament partnership value.",
    },
    company: {
      industry: "Financial Technology",
      location: "India",
      summary: "A finance-focused partner associated with investment awareness and professional audiences.",
    },
    relatedTopics: ["Finance", "Professional Network", "Growth"],
  },
  {
    name: "PhonePe",
    tier: "Official Partner",
    description: "Official partner supporting simple digital payment experiences for event activity.",
    highlight: "Digital payments and transaction partner",
    benefits: ["Payment partner visibility", "Event activity support", "Digital-first brand placement"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Supports digital payment visibility and transaction-led event experiences.",
    },
    company: {
      industry: "Digital Payments",
      location: "India",
      summary: "A payments partner focused on simple, fast, and accessible digital transaction experiences.",
    },
    relatedTopics: ["Digital Payments", "Transactions", "Event Support"],
  },
  {
    name: "Unacademy",
    tier: "Education Partner",
    description: "Education partner celebrating learning, preparation, and performance.",
    highlight: "Learning and development partner",
    benefits: ["Education partner recognition", "Community learning visibility", "Performance-focused brand fit"],
    owner: {
      name: "Sponsor Owner",
      role: "Company Representative",
      photoUrl: sampleOwnerPhoto,
      bio: "Represents the education partnership and its focus on learning, preparation, and development.",
    },
    company: {
      industry: "Education Technology",
      location: "India",
      summary: "A learning-focused partner connected with preparation, performance, and community development.",
    },
    relatedTopics: ["Learning", "Performance", "Education Partner"],
  },
];


const tierAccent = (tier: string) => {
  const t = tier.toLowerCase();
  if (t.includes("title")) return "from-[#682994] via-[#682994] to-[#3F0470]";
  if (t.includes("digital") || t.includes("streaming"))
    return "from-[#3F0470] via-[#682994] to-[#1a1a1a]";
  if (t.includes("education"))
    return "from-[#A67C00] via-[#F0C040] to-[#682994]";
  return "from-[#682994] via-[#1a1a1a] to-[#682994]";
};

const SponsorsSection = () => {
  const navigate = useNavigate();

  return (
    <section
      id="sponsors"
      className="with-side-pattern-light relative overflow-hidden bg-[#420672] px-4 py-16 md:py-24"
    >
      {/* Stadium light beams */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#682994] blur-[120px]" />
        <div className="absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#682994] blur-[140px]" />
        <div className="absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#3F0470] blur-[100px]" />
      </div>

      <div className="container relative mx-auto">
        {/* Header */}
        <div className="mb-12 text-center md:mb-16">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e63946]/50 bg-[#e63946]/10 shadow-[0_0_15px_rgba(230,57,70,0.5)] px-4 py-1.5 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e63946]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#e63946]">
              Powered Partnerships
            </span>
          </div>
          <h2 className="text-4xl font-black tracking-tight text-white uppercase font-heading md:text-6xl">
            Official{" "}
            <span className="text-[#e63946]">
              Sponsors
            </span>
          </h2>
          <p className="max-w-xl mx-auto mt-3 text-sm text-white/70 md:text-base">
            Premium brands powering every moment of the BNI Premier League.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-[#e63946] to-transparent" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {sponsors.map((sponsor, index) => (
            <button
              key={sponsor.name}
              type="button"
              className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl p-[1.5px] text-center transition-all duration-500 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#682994] animate-fade-up"
              style={{ animationDelay: `${index * 80}ms` }}
              onClick={() =>
                navigate(`/sponsors/${getSponsorSlug(sponsor.name)}`)
              }
              aria-label={`View ${sponsor.name} sponsor details`}
            >
              {/* Animated gradient border */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${tierAccent(
                  sponsor.tier,
                )} opacity-50 transition-opacity duration-500 group-hover:opacity-100`}
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#682994]/0 via-white/0 to-[#682994]/0 opacity-0 blur-xl transition-all duration-500 group-hover:from-[#682994]/40 group-hover:to-[#682994]/30 group-hover:opacity-100" />

              {/* Card body */}
              <div className="relative h-full rounded-2xl bg-gradient-to-br from-[#F8F8F8] via-[#ebe7e0] to-[#f3e6cc] p-5 backdrop-blur-xl sm:p-6">
                {/* Spotlight sweep */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
                  <div className="absolute h-32 transition-all duration-700 opacity-0 -inset-x-12 -top-12 rotate-12 bg-gradient-to-r from-transparent via-[#f3f2f2] to-transparent group-hover:translate-x-12 group-hover:opacity-100" />
                </div>

                {/* Tier badge */}
                <div className="flex justify-center mb-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#682994]/40 bg-[#682994]/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#682994] backdrop-blur">
                    {sponsor.tier}
                  </span>
                </div>

                {/* Logo spotlight */}
                <div className="relative flex items-center justify-center w-20 h-20 mx-auto mb-4 sm:h-24 sm:w-24">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/95 to-white/80 shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]" />
                  <div className="absolute inset-0 rounded-2xl bg-[#682994]/0 transition-all duration-500 group-hover:bg-[#682994]/10 group-hover:shadow-[0_0_30px_rgba(230,57,70,0.5)]" />
                  <div className="relative flex items-center justify-center w-full h-full p-3">
                    <SponsorLogo name={sponsor.name} />
                  </div>
                </div>

                <h3 className="text-base font-bold tracking-wide text-[#332E28] uppercase font-heading sm:text-lg">
                  {sponsor.name}
                </h3>
                <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-[#332E28]/50">
                  Tap to explore
                </p>

                {/* Bottom accent */}
                <div className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-[#682994]/60 to-transparent opacity-40 transition-opacity duration-500 group-hover:opacity-100" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SponsorsSection;
