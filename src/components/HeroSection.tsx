import heroBg from "@/assets/BNI bg3.jpg.jpeg";
import { CalendarDays, Tv } from "lucide-react";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section
      className="relative mt-16 flex min-h-[78vh] items-center justify-center overflow-hidden bg-no-repeat bg-[center_top] bg-[length:100%_auto] sm:min-h-[84vh] sm:bg-[length:100%_auto] md:min-h-[88vh] md:bg-[46%_-260px] md:bg-[length:112%_auto] lg:min-h-[90vh] lg:bg-[44%_-420px] lg:bg-[length:101%_auto]"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="absolute inset-0 bg-white/20" />

      <div className="relative z-10 flex min-h-[78vh] w-full items-end justify-center px-4 pb-8 text-center sm:min-h-[84vh] md:min-h-[88vh] md:pb-14">
        <div
          className="flex w-full max-w-sm flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row sm:gap-4 animate-fade-up"
          style={{ animationDelay: "300ms" }}
        >
          <button
            onClick={() => navigate("/live-scores")}
            className="gold-button animate-float-gentle flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 font-heading text-base sm:w-auto sm:px-8 sm:text-lg"
          >
            <Tv className="h-5 w-5" /> Live Video
          </button>
          <button
            onClick={() => navigate("/matches")}
            className="gold-outline-button flex w-full items-center justify-center gap-2 rounded-lg border-2 px-6 py-3 font-heading text-base sm:w-auto sm:px-8 sm:text-lg"
          >
            <CalendarDays className="h-5 w-5" /> Schedule
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

