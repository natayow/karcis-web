"use client";
import React, { useState } from "react";
import Image from "next/image";
import { IoCalendarClearOutline, IoSearch } from "react-icons/io5";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    // Create URL search params
    const params = new URLSearchParams();
    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    }
    if (selectedDate) {
      params.set("date", selectedDate);
    }

    // Navigate to concerts page with search parameters
    const searchQuery = params.toString();
    const url = searchQuery ? `/concerts?${searchQuery}` : "/concerts";
    router.push(url);
  };

  return (
    <section className="bg-white mt-[50px] sm:mt-[50px] md:mt-[20px]">
      <div className="relative w-full h-full flex-col flex items-center justify-center">
        <img
          src="/static/Frame 1355.svg"
          alt="hero"
          className="w-full h-full object-cover"
        />
        <h1 className="absolute top-2/6 xl:top-2/7 left-1/2 transform -translate-x-1/2 w-full max-w-3xl text-center text-[#4F4CEE] font-semibold leading-tight text-base sm:text-lg md:text-2xl lg:text-4xl xl:text-5xl xl:w-full">
          Exclusive events, priceless moments
        </h1>
        <form
          onSubmit={handleSearch}
          className="relative mt-4 mx-4 flex w-auto max-w-5xl flex-wrap items-center gap-3 rounded-sm border-2 border-black bg-white px-4 py-2 shadow-sm md:absolute md:w-3/4 md:top-[210px] md:flex-nowrap md:gap-4 md:px-6 md:py-2 xl:top-[426px]"
        >
          {/* Search input */}
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <input
              id="q"
              name="q"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by events, name, location, and more"
              className="block w-full min-w-0 flex-1 appearance-none border-0 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0 md:text-base"
            />
          </div>

          {/* Divider (hidden on small) */}
          <div className="hidden h-6 w-px bg-gray-300 md:block" />

          {/* Date picker */}
          <label htmlFor="date" className="sr-only">
            Select date
          </label>
          <div className="flex flex-1 items-center md:flex-none">
            {/* calendar */}
            <IoCalendarClearOutline className="text-[#5C5C5F] text-xl" />
            <input
              id="date"
              name="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-white px-3 py-2 text-sm text-gray-700 placeholder:text-gray-300 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 md:w-56"
              placeholder="Select date"
            />
          </div>

          {/* CTA */}
          <button
            type="submit"
            className="btn btn-primary items-center font-normal"
          >
            <IoSearch className="" />
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
