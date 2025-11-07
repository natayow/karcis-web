"use client";
import Search from "@/components/search";
import React, { useEffect, useState } from "react";
import { IoLocationOutline } from "react-icons/io5";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";

interface Event {
  id: string;
  organizerId: string;
  name: string;
  description: string;
  categoryId: string;
  locationId: string;
  startAt: string;
  endAt: string;
  basePriceIdr: number;
  totalSeats: number;
  availableSeats: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  images: EventImage[];
  location: Location;
  category?: Category;
}

interface EventImage {
  url: string;
}

interface Location {
  city: string;
}

interface Category {
  id: string;
  name: string;
}

interface ApiResponse {
  data: Event[];
}

export default function Concerts() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("Making request to:", "http://localhost:8000/api/events/");

        const response = await axios.get<ApiResponse>(
          "http://localhost:8000/api/events/",
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("Response status:", response.status);
        console.log("Response data:", response.data);

        // Fetch categories for each event
        const eventsWithCategories = await Promise.all(
          response.data.data.map(async (event: Event) => {
            if (event.categoryId) {
              try {
                const categoryResponse = await axios.get(
                  `http://localhost:8000/api/categories/${event.categoryId}`,
                  {
                    headers: {
                      "Content-Type": "application/json",
                    },
                  }
                );
                return { ...event, category: categoryResponse.data.data };
              } catch (categoryErr) {
                console.error(
                  `Failed to fetch category for event ${event.id}:`,
                  categoryErr
                );
                return event;
              }
            }
            return event;
          })
        );

        // Show all events for concerts page
        setEvents(eventsWithCategories);
        setFilteredEvents(eventsWithCategories);
      } catch (err: any) {
        console.error("Fetch error:", err);

        if (err.code === "ERR_NETWORK") {
          setError(
            "Network error - Cannot connect to server. Check CORS settings."
          );
        } else if (err.response) {
          setError(
            `Server error: ${err.response.status} ${err.response.statusText}`
          );
        } else if (err.request) {
          setError("No response from server. This might be a CORS issue.");
        } else {
          setError(err.message || "Failed to fetch events");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Apply search parameters from URL when events are loaded
  useEffect(() => {
    if (events.length > 0) {
      const searchTerm = searchParams.get("search") || "";
      const date = searchParams.get("date") || "";

      if (searchTerm || date) {
        handleSearch(searchTerm, date);
      }
    }
  }, [events, searchParams]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString("en-US", { month: "short" });
    const day = date.getDate().toString().padStart(2, "0");
    return { month, day };
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getCategoryStyle = (categoryName: string) => {
    const categoryLower = categoryName.toLowerCase();

    // Define color schemes for different categories
    if (categoryLower.includes("music") || categoryLower.includes("concert")) {
      return "bg-purple-100 text-purple-800 border-purple-200";
    } else if (categoryLower.includes("sport")) {
      return "bg-green-100 text-green-800 border-green-200";
    } else if (
      categoryLower.includes("theater") ||
      categoryLower.includes("drama")
    ) {
      return "bg-red-100 text-red-800 border-red-200";
    } else if (categoryLower.includes("comedy")) {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    } else if (
      categoryLower.includes("conference") ||
      categoryLower.includes("workshop")
    ) {
      return "bg-blue-100 text-blue-800 border-blue-200";
    } else if (
      categoryLower.includes("art") ||
      categoryLower.includes("exhibition")
    ) {
      return "bg-pink-100 text-pink-800 border-pink-200";
    } else {
      return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleSearch = (searchTerm: string, date: string) => {
    let filtered = events;

    // Filter by search term (name, location, description)
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (event) =>
          event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.location.city
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          event.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by date
    if (date) {
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.startAt).toISOString().split("T")[0];
        return eventDate === date;
      });
    }

    setFilteredEvents(filtered);
  };

  const handleEventClick = (eventId: string) => {
    router.push(`/concerts/${eventId}`);
  };

  if (loading) {
    return (
      <main className="bg-white mt-5 p-4 sm:p-6 md:p-12 lg:p-24">
        <h1 className="text-2xl text-black font-bold py-4">Concerts Page</h1>
        <Search onSearch={handleSearch} />
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Loading events...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-white mt-5 p-4 sm:p-6 md:p-12 lg:p-24">
        <h1 className="text-2xl text-black font-bold py-4">Concerts Page</h1>
        <Search onSearch={handleSearch} />
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white mt-5 p-4 sm:p-6 md:p-12 lg:p-24">
      <h1 className="text-2xl text-black font-bold py-4">Concerts Page</h1>
      <Search onSearch={handleSearch} />
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event) => {
            const { month, day } = formatDate(event.startAt);
            return (
              <div
                key={event.id}
                onClick={() => handleEventClick(event.id)}
                className="w-full max-w-sm mx-auto sm:max-w-none sm:mx-0 h-auto border rounded-sm border-gray-300 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <img
                  className="w-full h-40 sm:h-44 md:h-48 lg:h-48 rounded-t-sm object-cover"
                  src={`http://localhost:8000/uploads/${event.images[0].url}`}
                  alt={event.name}
                />

                <div className="flex gap-3 sm:gap-4 md:gap-6 items-center justify-center p-3 sm:p-4">
                  <div className="flex flex-col text-[#1B1B25] text-center min-w-8 sm:min-w-10">
                    <p className="text-xs sm:text-sm md:text-base">{month}</p>
                    <p className="text-base sm:text-lg md:text-xl font-semibold">
                      {day}
                    </p>
                  </div>
                  <div className="text-[#1B1B25] text-xs sm:text-sm md:text-base flex-1 min-w-0">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium truncate" title={event.name}>
                        {event.name}
                      </p>
                      {event.category && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getCategoryStyle(
                            event.category.name
                          )} w-fit`}
                        >
                          {event.category.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      {formatPrice(event.basePriceIdr)}
                    </p>
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600">
                      <IoLocationOutline className="shrink-0" />
                      <span className="truncate">{event.location.city}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full flex items-center justify-center py-8">
            <p className="text-gray-500">No events found.</p>
          </div>
        )}
      </div>
    </main>
  );
}
