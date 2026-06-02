import HeroSection from "@/components/HeroSection";
import TeamsSection from "@/components/TeamsSection";
import NewsBlogsSection from "@/components/NewsBlogsSection";
import SponsorsSection from "@/components/SponsorsSection";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    const target = (location.state as { scrollTarget?: string } | null)?.scrollTarget;
    if (target) {
      window.setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.key, location.state]);

  return (
    <>
      <HeroSection />
      <SponsorsSection />
      <TeamsSection />
      <NewsBlogsSection />
    </>
  );
};

export default Index;
