"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { IoCalendarClearOutline, IoLocationOutline } from "react-icons/io5";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { CiSquareMinus, CiSquarePlus } from "react-icons/ci";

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

interface TicketType {
  id: string;
  eventId: string;
  name: string;
  description: string;
  priceIdr: number;
  quota: number;
  availableQuota: number;
  maxPerOrder: number;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

interface ApiResponse {
  data: Event;
}

interface TicketTypesResponse {
  success: boolean;
  message: string;
  data: TicketType[];
}

export default function Page() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [ticketQuantities, setTicketQuantities] = useState<{
    [key: string]: number;
  }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEventAndTickets = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch event details
        const eventResponse = await axios.get<ApiResponse>(
          `http://localhost:8000/api/events/${eventId}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const eventData = eventResponse.data.data;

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

            if (categoryResponse.data.success && categoryResponse.data.data) {
              eventData.category = categoryResponse.data.data;
            }
          } catch (categoryErr) {
            console.error("Failed to fetch category:", categoryErr);
          }
        }

        // Fetch ticket types for this event
        const ticketTypesResponse = await axios.get<TicketTypesResponse>(
          `http://localhost:8000/api/tickets/event/${eventId}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (ticketTypesResponse.data.success) {
          setTicketTypes(ticketTypesResponse.data.data);
          // Initialize quantities to 0 for all ticket types
          const initialQuantities: { [key: string]: number } = {};
          ticketTypesResponse.data.data.forEach((ticket) => {
            initialQuantities[ticket.id] = 0;
          });
          setTicketQuantities(initialQuantities);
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
      fetchEventAndTickets();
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

  const handleQuantityChange = (ticketId: string, change: number) => {
    setTicketQuantities((prev) => {
      const currentQuantity = prev[ticketId] || 0;
      const ticketType = ticketTypes.find((t) => t.id === ticketId);

      if (!ticketType) return prev;

      const newQuantity = Math.max(
        0,
        Math.min(
          currentQuantity + change,
          Math.min(ticketType.availableQuota, ticketType.maxPerOrder)
        )
      );

      return {
        ...prev,
        [ticketId]: newQuantity,
      };
    });
  };

  const getTotalPrice = () => {
    return ticketTypes.reduce((total, ticket) => {
      const quantity = ticketQuantities[ticket.id] || 0;
      return total + ticket.priceIdr * quantity;
    }, 0);
  };

  const getTotalTickets = () => {
    return Object.values(ticketQuantities).reduce(
      (total, quantity) => total + quantity,
      0
    );
  };

  const handleProceedToCheckout = () => {
    // Filter out tickets with 0 quantity
    const selectedTickets = Object.entries(ticketQuantities).reduce(
      (acc, [ticketId, quantity]) => {
        if (quantity > 0) {
          acc[ticketId] = quantity;
        }
        return acc;
      },
      {} as { [key: string]: number }
    );

    // Navigate to checkout with selected tickets as URL params
    const ticketsParam = encodeURIComponent(JSON.stringify(selectedTickets));
    router.push(`/checkout/${eventId}?tickets=${ticketsParam}`);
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
    <main className="mt-[70px] bg-white py-6 px-4 sm:py-8 sm:px-6 md:py-12 md:px-8 lg:px-12 xl:px-24">
      <h1 className="text-[#1B1B25] mb-6 sm:mb-8 md:mb-9 font-bold text-xl sm:text-2xl md:text-3xl">
        Ticket Options
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-9 items-start lg:items-center">
        <div className="relative w-full h-[250px] sm:h-[300px] md:h-[350px] lg:h-[400px] rounded-xl">
          <Image
            src={`http://localhost:8000/uploads/${event.images[0].url}`}
            alt={event.name}
            fill
            className="object-cover rounded-xl"
            unoptimized
          />
        </div>
        <div className="mt-6 lg:mt-0">
          <div className="flex flex-col text-[#1B1B25] gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">
                {event.name}
              </h1>
              {event.category && event.category.name && (
                <span className="inline-flex items-center px-3 py-1 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border-2 shadow-sm bg-blue-100 text-blue-800 border-blue-200 w-fit">
                  {event.category.name}
                </span>
              )}
            </div>
            <div className="flex items-start sm:items-center gap-2">
              <IoLocationOutline className="text-lg sm:text-xl text-gray-600 mt-0.5 sm:mt-0" />
              <p className="font-light text-sm sm:text-base">
                {event.location.city}, {event.location.address}
              </p>
            </div>
            <div className="flex items-start sm:items-center gap-2">
              <IoCalendarClearOutline className="text-lg sm:text-xl text-gray-600 mt-0.5 sm:mt-0" />
              <p className="font-light text-sm sm:text-base">
                {formatDate(event.startAt)} - {formatDate(event.endAt)}
              </p>
            </div>
            <div>
              <p className="font-light leading-relaxed text-sm sm:text-base">
                {event.description}
              </p>
            </div>
            <div className="mt-4 sm:mt-6">
              <p className="text-xs sm:text-sm text-gray-600">
                Available Seats
              </p>
              <p className="text-base sm:text-lg font-semibold">
                {event.availableSeats} / {event.totalSeats}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mx-auto border-t border-gray-300 my-8 sm:my-10"></div>

      {/* Ticket Types Section */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-[#1B1B25] mb-4 sm:mb-6 font-bold text-lg sm:text-xl">
          Available Tickets
        </h2>

        {ticketTypes.length === 0 ? (
          <div className="text-center py-6 sm:py-8">
            <p className="text-gray-500 text-sm sm:text-base">
              No ticket types available for this event
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {ticketTypes.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col gap-3 sm:gap-4 items-center justify-center text-center border border-[#828282] p-4 sm:p-6 rounded-lg text-[#1B1B25] min-h-[250px] sm:min-h-[300px]"
              >
                <h3 className="font-semibold text-lg sm:text-xl">
                  {ticket.name}
                </h3>
                <p className="font-extralight text-xs sm:text-sm leading-relaxed px-2">
                  {ticket.description}
                </p>
                <p className="text-lg sm:text-xl font-bold text-[#4F4CEE]">
                  {formatPrice(ticket.priceIdr)}
                </p>
                <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                  <p>
                    Available: {ticket.availableQuota} / {ticket.quota}
                  </p>
                  <p>Max per order: {ticket.maxPerOrder}</p>
                </div>

                {ticket.availableQuota > 0 ? (
                  <div className="flex gap-3 sm:gap-4 text-3xl sm:text-4xl justify-between items-center text-[#4F4CEE]">
                    <button
                      onClick={() => handleQuantityChange(ticket.id, -1)}
                      disabled={
                        !ticketQuantities[ticket.id] ||
                        ticketQuantities[ticket.id] === 0
                      }
                      className="disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 transition-transform"
                    >
                      <CiSquareMinus />
                    </button>
                    <span className="text-xl sm:text-2xl font-bold text-[#1B1B25] min-w-8 sm:min-w-12">
                      {ticketQuantities[ticket.id] || 0}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(ticket.id, 1)}
                      disabled={
                        (ticketQuantities[ticket.id] || 0) >=
                          ticket.availableQuota ||
                        (ticketQuantities[ticket.id] || 0) >= ticket.maxPerOrder
                      }
                      className="disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 transition-transform"
                    >
                      <CiSquarePlus />
                    </button>
                  </div>
                ) : (
                  <div className="text-red-500 font-semibold text-sm sm:text-base">
                    Sold Out
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Summary */}
      {getTotalTickets() > 0 && (
        <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border">
          <h3 className="text-lg sm:text-xl font-bold text-[#1B1B25] mb-3 sm:mb-4">
            Order Summary
          </h3>
          <div className="space-y-2">
            {ticketTypes.map((ticket) => {
              const quantity = ticketQuantities[ticket.id] || 0;
              if (quantity === 0) return null;

              return (
                <div
                  key={ticket.id}
                  className="flex justify-between items-center"
                >
                  <span className="text-gray-700 text-sm sm:text-base">
                    {ticket.name} x {quantity}
                  </span>
                  <span className="font-semibold text-[#1B1B25] text-sm sm:text-base">
                    {formatPrice(ticket.priceIdr * quantity)}
                  </span>
                </div>
              );
            })}
            <div className="border-t pt-2 mt-4">
              <div className="flex text-[#1B1B25] justify-between items-center text-base sm:text-lg font-bold">
                <span>Total ({getTotalTickets()} tickets)</span>
                <span className="text-[#4F4CEE]">
                  {formatPrice(getTotalPrice())}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleProceedToCheckout}
            className="w-full mt-4 sm:mt-6 bg-[#4F4CEE] text-white py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-[#3F3CDE] transition-colors text-sm sm:text-base"
          >
            Proceed to Checkout
          </button>
        </div>
      )}
    </main>
  );
}
