"use client";
import React, { useState } from "react";
import { IoCalendarClearOutline, IoSearch } from "react-icons/io5";

interface SearchProps {
  onSearch: (searchTerm: string, date: string) => void;
}

export default function Search({ onSearch }: SearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm, selectedDate);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    // Real-time search as user types
    onSearch(value, selectedDate);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSelectedDate(value);
    onSearch(searchTerm, value);
  };

  return (
    <form onSubmit={handleSearch}>
      <div className="mx-auto flex w-full flex-wrap md:flex-nowrap items-center gap-2 md:gap-4 rounded-sm border-2 border-black bg-white px-3 md:px-6 py-2 shadow-sm">
        {/* Search input */}
        <label htmlFor="q" className="sr-only">
          Search
        </label>
        <div className="flex min-w-0 flex-1 w-full md:w-auto items-center gap-2 md:gap-3">
          <input
            id="q"
            name="q"
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            placeholder="Search by events, name, location, and more"
            className="block w-full min-w-0 flex-1 appearance-none border-0 bg-transparent text-xs md:text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>

        {/* Divider (hidden on small) */}
        <div className="hidden h-6 w-px bg-gray-300 md:block" />

        {/* Date picker */}
        <label htmlFor="date" className="sr-only">
          Select date
        </label>
        <div className="flex flex-1 w-full md:w-auto justify-end items-center md:flex-none">
          {/* calendar */}
          <IoCalendarClearOutline className="text-[#5C5C5F] text-lg md:text-xl" />
          <input
            id="date"
            name="date"
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="w-full bg-white px-2 md:px-3 py-1 md:py-2 text-xs md:text-sm text-gray-700 placeholder:text-gray-300 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 md:w-56"
            placeholder="Select date"
          />
        </div>

        {/* CTA */}
        <button
          type="submit"
          className="btn btn-primary items-center font-normal w-full md:w-auto text-sm md:text-base py-2 md:py-3"
        >
          <IoSearch className="text-base md:text-lg" />
          Search
        </button>
      </div>
    </form>
  );
}
