"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { IoCalendarClearOutline, IoLocationOutline } from "react-icons/io5";
import { useParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";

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
  organizer?: Organizer;
}

interface EventImage {
  url: string;
}

interface Location {
  city: string;
  address: string;
}

interface Category {
  id: string;
  name: string;
}

interface Organizer {
  id: string;
  name: string;
  email?: string;
}

interface ApiResponse {
  data: Event;
}

export default function EventDetail() {
  const params = useParams();
  const eventId = params.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get<ApiResponse>(
          `http://localhost:8000/api/events/${eventId}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const eventData = response.data.data;
        // Fetch category data if categoryId exists
        if (eventData.categoryId) {
          try {
            const categoryResponse = await axios.get(
              `http://localhost:8000/api/categories/${eventData.categoryId}`,
              {
                headers: {
                  "Content-Type": "application/json",
                },
              }
            );

            // Check if the API returned actual category data
            if (categoryResponse.data.success && categoryResponse.data.data) {
              eventData.category = categoryResponse.data.data;
            }
          } catch (categoryErr) {
            console.error("Failed to fetch category:", categoryErr);
            // Continue without category data
          }
        }

        setEvent(eventData);
      } catch (err: any) {
        console.error("Fetch error:", err);
        setError("Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      fetchEvent();
    }
  }, [eventId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <main className="mt-[70px] bg-white">
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Loading event details...</p>
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="mt-[70px] bg-white">
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">Error: {error || "Event not found"}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mt-[70px] bg-white py-12">
      <div className="relative w-full h-full min-h-[300px] rounded-xl max-w-[400px] mx-auto">
        <Image
          src={`http://localhost:8000/uploads/${event.images[0].url}`}
          alt={event.name}
          fill
          className="object-cover rounded-xl"
          unoptimized
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 px-6 md:px-12 gap-6 py-9 xl:px-55">
        <div className="flex flex-col text-[#1B1B25] gap-2">
          <div className="flex gap-3">
            <h1 className="font-semibold text-2xl md:text-3xl">{event.name}</h1>
            {event.category && event.category.name && (
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold border-2 shadow-sm bg-blue-100 text-blue-800 border-blue-200 w-fit">
                {event.category.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <IoLocationOutline className="text-xl text-gray-600" />
            <p className="font-light">
              {event.location.city}, {event.location.address}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <IoCalendarClearOutline className="text-xl text-gray-600" />
            <p className="font-light">
              {formatDate(event.startAt)} - {formatDate(event.endAt)}
            </p>
          </div>
          <div>
            <p className="font-light leading-relaxed">{event.description}</p>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">Available Seats</p>
            <p className="text-lg font-semibold">
              {event.availableSeats} / {event.totalSeats}
            </p>
          </div>
        </div>
        <div className="relative inline-block w-full md:w-3/4 justify-self-center md:justify-self-end">
          {/* Purple shadow layer */}
          <div className="absolute inset-1 h-45 translate-x-4 md:translate-x-7 translate-y-0 rounded-xl bg-blue-800"></div>

          {/* Foreground card */}
          <div className="relative flex flex-col gap-2 rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
            <p className="text-[#4F4F4F] font-light text-center">
              Tickets starting at
            </p>
            <h2 className="text-center text-2xl text-[#1B1B25] font-semibold">
              {formatPrice(event.basePriceIdr)}
            </h2>
            <Link
              href={`/buy-ticket/${eventId}`}
              className="btn btn-primary w-full text-center"
            >
              Buy Tickets
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
