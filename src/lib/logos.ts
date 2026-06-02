import azpireLogo from "@/assets/logo/azpire.png";
import benchmarkLogo from "@/assets/logo/benchmark.png";
import championsLogo from "@/assets/logo/champions.png";
import dmperorLogo from "@/assets/logo/dmperor.png";
import dynamicLogo from "@/assets/logo/dynamic.png";
import fortuneLogo from "@/assets/logo/fortune.png";
import gladiatorsLogo from "@/assets/logo/gladiators.png";
import harmonyLogo from "@/assets/logo/harmony.png";
import iconsLogo from "@/assets/logo/icons.png";
import jaaguarLogo from "@/assets/logo/jaaguar.png";
import kingsLogo from "@/assets/logo/kings.png";
import legendsLogo from "@/assets/logo/legends.png";
import millionaireLogo from "@/assets/logo/millionaire.png";
import nestLogo from "@/assets/logo/nest.png";
import pdaLogo from "@/assets/logo/pd a.png";
import pdbLogo from "@/assets/logo/pd b.png";
import princeLogo from "@/assets/logo/prince.png";
import sparkLogo from "@/assets/logo/sparkp.png";
import trichyALogo from "@/assets/logo/trichy a.png";
import trichyBLogo from "@/assets/logo/trichy b.png";

export const TEAM_LOGOS: Record<string, string> = {
  AZP: azpireLogo,
  BMK: benchmarkLogo,
  CHP: championsLogo,
  DYN: dynamicLogo,
  EMP: dmperorLogo,
  FOR: fortuneLogo,
  GLD: gladiatorsLogo,
  HMY: harmonyLogo,
  ICN: iconsLogo,
  JAG: jaaguarLogo,
  KNG: kingsLogo,
  LGD: legendsLogo,
  MLN: millionaireLogo,
  NST: nestLogo,
  PRC: princeLogo,
  SPK: sparkLogo,
  ROY: trichyALogo,
  WAR: trichyBLogo,
  OSC: pdaLogo,
  TYC: pdbLogo,
  CSK: "https://documents.iplt20.com/ipl/CSK/Logos/Roundbig/CSKroundbig.png",
  DC: "https://documents.iplt20.com/ipl/DC/Logos/Roundbig/DCroundbig.png",
  GT: "https://documents.iplt20.com/ipl/GT/Logos/Roundbig/GTroundbig.png",
  KKR: "https://documents.iplt20.com/ipl/KKR/Logos/Roundbig/KKRroundbig.png",
  LSG: "https://documents.iplt20.com/ipl/LSG/Logos/Roundbig/LSGroundbig.png",
  MI: "https://documents.iplt20.com/ipl/MI/Logos/Roundbig/MIroundbig.png",
  PBKS: "https://documents.iplt20.com/ipl/PBKS/Logos/Roundbig/PBKSroundbig.png",
  RR: "https://documents.iplt20.com/ipl/RR/Logos/Roundbig/RRroundbig.png",
  RCB: "https://documents.iplt20.com/ipl/RCB/Logos/Roundbig/RCBroundbig.png",
  SRH: "https://documents.iplt20.com/ipl/SRH/Logos/Roundbig/SRHroundbig.png",
};

export const TEAM_COLORS: Record<string, string> = {
  AZP: "#0F8EA8",
  BMK: "#A87312",
  CHP: "#1B4DB1",
  DYN: "#1E8F5A",
  EMP: "#7E2433",
  FOR: "#1E7A46",
  GLD: "#A43B2C",
  HMY: "#7856C9",
  ICN: "#2F4EC2",
  JAG: "#C96A12",
  KNG: "#6846AF",
  LGD: "#4F5D75",
  MLN: "#1F9D61",
  NST: "#8D5A2B",
  PDA: "#1994A8",
  PDB: "#4754B8",
  PRC: "#306BCB",
  SPK: "#C7492C",
  TRA: "#2D7A49",
  TRB: "#A85B1C",
  CSK: "#F9CD05",
  DC: "#004C93",
  GT: "#1B2133",
  KKR: "#3A225D",
  LSG: "#0E79C7",
  MI: "#004BA0",
  PBKS: "#DD1F2D",
  RR: "#EA1A85",
  RCB: "#D71920",
  SRH: "#F26522",
};

export type TeamTheme = {
  primary: string;
  secondary: string;
  highlight: string;
};

export const TEAM_THEMES: Record<string, TeamTheme> = {
  AZP: { primary: "#0F8EA8", secondary: "#153A69", highlight: "#6CE5E8" },
  BMK: { primary: "#A87312", secondary: "#2C2E35", highlight: "#F2C76E" },
  CHP: { primary: "#1B4DB1", secondary: "#101F52", highlight: "#F0B94A" },
  DYN: { primary: "#1E8F5A", secondary: "#0F4639", highlight: "#8EE7B2" },
  EMP: { primary: "#7E2433", secondary: "#241625", highlight: "#E7B36F" },
  FOR: { primary: "#1E7A46", secondary: "#123628", highlight: "#D8C06C" },
  GLD: { primary: "#A43B2C", secondary: "#2B2438", highlight: "#E9BE67" },
  HMY: { primary: "#7856C9", secondary: "#251A4A", highlight: "#E4C8FF" },
  ICN: { primary: "#2F4EC2", secondary: "#16264F", highlight: "#8AD5FF" },
  JAG: { primary: "#C96A12", secondary: "#322115", highlight: "#FFD57A" },
  KNG: { primary: "#6846AF", secondary: "#251B40", highlight: "#F1D57A" },
  LGD: { primary: "#4F5D75", secondary: "#1E2430", highlight: "#CBB577" },
  MLN: { primary: "#1F9D61", secondary: "#15352B", highlight: "#E7D27A" },
  NST: { primary: "#8D5A2B", secondary: "#2A231F", highlight: "#F0D09A" },
  PDA: { primary: "#1994A8", secondary: "#16395E", highlight: "#7BE1F4" },
  PDB: { primary: "#4754B8", secondary: "#251E4D", highlight: "#F19EBC" },
  PRC: { primary: "#306BCB", secondary: "#1B2758", highlight: "#F1A45C" },
  SPK: { primary: "#C7492C", secondary: "#4C171B", highlight: "#F6C55B" },
  TRA: { primary: "#2D7A49", secondary: "#163626", highlight: "#F0C85C" },
  TRB: { primary: "#A85B1C", secondary: "#1E3156", highlight: "#F5C66A" },
  CSK: { primary: "#F9CD05", secondary: "#0F3B73", highlight: "#FFF3B3" },
  DC: { primary: "#004C93", secondary: "#E02834", highlight: "#99D4FF" },
  GT: { primary: "#1B2133", secondary: "#5E6474", highlight: "#D9B35F" },
  KKR: { primary: "#3A225D", secondary: "#D4A93A", highlight: "#E8D7FF" },
  LSG: { primary: "#0E79C7", secondary: "#F47B20", highlight: "#C1F0FF" },
  MI: { primary: "#004BA0", secondary: "#D1A33B", highlight: "#A4D1FF" },
  PBKS: { primary: "#DD1F2D", secondary: "#5A1016", highlight: "#FFD3D6" },
  RR: { primary: "#EA1A85", secondary: "#143D8D", highlight: "#FFD1F0" },
  RCB: { primary: "#D71920", secondary: "#1F1B1C", highlight: "#F2C15B" },
  SRH: { primary: "#F26522", secondary: "#2C1B14", highlight: "#FFD59C" },
};

export const TEAM_LINKS: Record<string, string> = {
  CSK: "https://www.iplt20.com/teams/chennai-super-kings",
  DC: "https://www.iplt20.com/teams/delhi-capitals",
  GT: "https://www.iplt20.com/teams/gujarat-titans",
  KKR: "https://www.iplt20.com/teams/kolkata-knight-riders",
  LSG: "https://www.iplt20.com/teams/lucknow-super-giants",
  MI: "https://www.iplt20.com/teams/mumbai-indians",
  PBKS: "https://www.iplt20.com/teams/punjab-kings",
  RR: "https://www.iplt20.com/teams/rajasthan-royals",
  RCB: "https://www.iplt20.com/teams/royal-challengers-bangalore",
  SRH: "https://www.iplt20.com/teams/sunrisers-hyderabad",
};

export const SPONSOR_LOGOS: Record<string, string> = {
  Tata: "https://commons.wikimedia.org/wiki/Special:FilePath/Tata_logo.svg",
  Dream11: "https://commons.wikimedia.org/wiki/Special:FilePath/Dream11_Logo_2023.png",
  CRED: "https://commons.wikimedia.org/wiki/Special:FilePath/CRED-LOGO2.png",
  Swiggy: "https://commons.wikimedia.org/wiki/Special:FilePath/Swiggy_Text_Logo.png",
  Jio: "https://commons.wikimedia.org/wiki/Special:FilePath/Reliance_Jio_Logo.svg",
  Upstox: "https://assets.upstox.com/common/images/upstox-logo-primary.svg",
  PhonePe: "https://commons.wikimedia.org/wiki/Special:FilePath/PhonePe_Logo.svg",
  Unacademy: "https://commons.wikimedia.org/wiki/Special:FilePath/Unacademy-logo-official.svg",
};

export const SPONSOR_LINKS: Record<string, string> = {
  Tata: "https://www.tata.com/",
  Dream11: "https://www.dream11.com/",
  CRED: "https://cred.club/",
  Swiggy: "https://www.swiggy.com/",
  Jio: "https://www.jio.com/",
  Upstox: "https://upstox.com/",
  PhonePe: "https://www.phonepe.com/",
  Unacademy: "https://unacademy.com/",
};
