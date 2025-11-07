import Hero from "@/components/hero";
import Offer from "@/components/offer";
import StepsFlow from "@/components/steps";

import Upcoming from "@/components/upcoming";
import Image from "next/image";

export default function Home() {
  return (
    <main>
      <Hero />
      <Upcoming />
      <Offer />
    </main>
  );
}
