"use client";
import React, { useEffect, useState } from "react";
import { IoChevronForwardSharp, IoLocationOutline } from "react-icons/io5";
import { useRouter } from "next/navigation";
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
}

interface EventImage {
  url: string;
}

interface Location {
  city: string;
}

interface ApiResponse {
  data: Event[];
}

export default function Upcoming() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log(
          "Making public request to:",
          "http://localhost:8000/api/events/"
        );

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
        // Show only first 4 events for upcoming section
        setEvents(response.data.data.slice(0, 4));
      } catch (err: any) {
        console.error("Fetch error:", err);
        console.error("Error response:", err.response);
        console.error("Error request:", err.request);
        console.error("Error config:", err.config);

        if (err.code === "ERR_NETWORK") {
          setError(
            "Network error - Cannot connect to server. Check CORS settings."
          );
        } else if (err.response) {
          // Server responded with error status
          console.log("Server error details:", err.response.data);
          setError(
            `Server error: ${err.response.status} ${
              err.response.statusText
            } - ${JSON.stringify(err.response.data)}`
          );
        } else if (err.request) {
          // Request was made but no response received
          setError("No response from server. This might be a CORS issue.");
        } else {
          setError(err.message || "Failed to fetch events");
        }
      } finally {
        setLoading(false);
      }
    };

    // Fetch events immediately when component mounts
    fetchEvents();
  }, []); // Empty dependency array - only run once on mount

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

  const handleEventClick = (eventId: string) => {
    router.push(`/concerts/${eventId}`);
  };

  if (loading) {
    return (
      <section className="bg-white py-8 sm:py-12 md:py-16 lg:py-24 px-4 sm:px-6 md:px-12 lg:px-24">
        <div className="flex justify-between items-start sm:items-center mb-4 sm:mb-6">
          <h1 className="text-[#1B1B25] font-bold text-xl sm:text-xl md:text-2xl">
            Upcoming Events
          </h1>
        </div>
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Loading events...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white py-8 sm:py-12 md:py-16 lg:py-24 px-4 sm:px-6 md:px-12 lg:px-24">
        <div className="flex justify-between items-start sm:items-center mb-4 sm:mb-6">
          <h1 className="text-[#1B1B25] font-bold text-xl sm:text-xl md:text-2xl">
            Upcoming Events
          </h1>
        </div>
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-8 sm:py-12 md:py-16 lg:py-24 px-9 sm:px-6 md:px-9 lg:px-24">
      <div className="flex justify-between items-start sm:items-center mb-4 sm:mb-6">
        <h1 className="text-[#1B1B25] font-bold text-xl sm:text-xl md:text-2xl">
          Upcoming Events
        </h1>
        <a
          href="/concerts"
          className="flex items-center text-[#4F4CEE] gap-1 cursor-pointer hover:underline text-sm sm:text-base"
        >
          <p>View all </p>
          <IoChevronForwardSharp />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:flex gap-4">
        {events.length > 0 ? (
          events.map((event) => {
            const { month, day } = formatDate(event.startAt);
            return (
              <div
                key={event.id}
                onClick={() => handleEventClick(event.id)}
                className="w-full sm:w-auto lg:w-full h-auto lg:h-auto border rounded-sm border-gray-300 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <img
                  className="w-full h-[184px] rounded-t-sm object-cover"
                  src={`http://localhost:8000/uploads/${event.images[0].url}`}
                  alt={event.name}
                />

                <div className="flex gap-4 sm:gap-6 items-center w-full md:w-full lg:gap-4 md:gap-2  p-4">
                  <div className="flex flex-col items-center lg:w-2/5 w-1/5 text-[#1B1B25] text-center ">
                    <p className="text-sm sm:text-base">{month}</p>
                    <p className="text-lg sm:text-xl font-semibold">{day}</p>
                  </div>
                  <div className="text-[#1B1B25] text-sm w-full sm:text-base">
                    <p className="font-medium truncate" title={event.name}>
                      {event.name}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {formatPrice(event.basePriceIdr)}
                    </p>
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600">
                      <IoLocationOutline />
                      <span className="truncate">{event.location.city}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center py-8 w-full">
            <p className="text-gray-500">No upcoming events found.</p>
          </div>
        )}
      </div>
    </section>
  );
}
