import React from "react";

export default function Offer() {
  return (
    <section className="bg-white pb-8 sm:pb-12 px-9 md:pb-16 lg:pb-24  sm:px-6 md:px-12 lg:px-24">
      <h1 className="text-[#1B1B25] mb-4 sm:mb-5 md:mb-6 font-bold text-xl sm:text-xl md:text-2xl">
        Hot Offers
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-3 md:gap-3">
        <img className="w-full" src="/static/offer1.png" alt="offer1" />
        <img className="w-full" src="/static/offer2.png" alt="offer2" />
      </div>
    </section>
  );
}
