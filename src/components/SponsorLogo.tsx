import { useState } from "react";
import { SPONSOR_LOGOS } from "@/lib/logos";

type SponsorLogoProps = {
  name: string;
};

const SponsorLogo = ({ name }: SponsorLogoProps) => {
  const [failed, setFailed] = useState(false);
  const src = SPONSOR_LOGOS[name];

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-md bg-muted text-lg font-bold text-primary">
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} logo`}
      className="h-full w-full object-contain"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export default SponsorLogo;
