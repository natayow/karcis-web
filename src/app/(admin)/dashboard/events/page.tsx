"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import axiosInstance from "@/utils/axiosInstance";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
// import SummaryCards from "@/components/Dashboard/SummaryCards";

interface Event {
  id: string;
  name: string;
  description: string;
  organizerId: string;
  organizerName?: string;
  category: string | { id: string; name: string; createdAt: string };
  location: string | { id: string; city: string; createdAt: string };
  startAt: string;
  endAt: string;
}

export default function Page() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch events data
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get("/api/events/");

      if (response.data.success) {
        const eventsData = response.data.data || [];

        // Fetch organizer details for each event using organizerId
        const eventsWithOrganizerNames = await Promise.all(
          eventsData.map(async (event: Event) => {
            try {
              if (event.organizerId) {
                // Try different possible API endpoints for user data
                let organizerResponse;
                try {
                  organizerResponse = await axiosInstance.get(
                    `/auth/user/${event.organizerId}`
                  );
                } catch (firstError) {
                  try {
                    organizerResponse = await axiosInstance.get(
                      `/api/auth/user/${event.organizerId}`
                    );
                  } catch (secondError) {
                    try {
                      organizerResponse = await axiosInstance.get(
                        `/api/auth/${event.organizerId}`
                      );
                    } catch (thirdError) {
                      console.warn(
                        `All API endpoints failed for organizer ${event.organizerId}:`,
                        { firstError, secondError, thirdError }
                      );
                      return {
                        ...event,
                        organizerName: `Organizer ID: ${event.organizerId}`,
                      };
                    }
                  }
                }

                if (organizerResponse?.data?.success) {
                  const organizerData = organizerResponse.data.data;
                  const organizerName =
                    organizerData.fullName ||
                    organizerData.name ||
                    `User ${event.organizerId}`;

                  return {
                    ...event,
                    organizerName: organizerName,
                  };
                } else {
                  return {
                    ...event,
                    organizerName: `Organizer ID: ${event.organizerId}`,
                  };
                }
              }
              return {
                ...event,
                organizerName: "Unknown Organizer",
              };
            } catch (error) {
              console.warn(
                `Failed to fetch organizer for event ${event.id}:`,
                error
              );
              return {
                ...event,
                organizerName: `Organizer ID: ${event.organizerId}`,
              };
            }
          })
        );

        setEvents(eventsWithOrganizerNames);
      } else {
        setError("Failed to fetch events");
        toast.error("Failed to fetch events");
      }
    } catch (error: any) {
      console.error("Error fetching events:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to fetch events. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchEvents();
  }, []);

  // Retry function
  const handleRetry = () => {
    fetchEvents();
  };
  return (
    <div>
      <HeaderPageTitle
        title="Events"
        createLabel="New Event"
        createUrl="/dashboard/events/create"
      />
      {/* <SummaryCards /> */}

      <div className="py-10">
        <button
          onClick={handleRetry}
          disabled={loading}
          className="btn btn-ghost btn-sm text-gray-600 hover:text-gray-800 mb-3"
        >
          {loading ? (
            <span className="loading loading-spinner loading-sm"></span>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          )}
          Refresh
        </button>
        <div className="overflow-x-auto">
          <div className="overflow-x-auto rounded-box border border-base-content/5 bg-gray-300 ">
            <table className="table text-black">
              {/* head */}
              <thead className="text-md text-black">
                <tr>
                  <th className="w-16"></th>
                  <th>Event Name</th>
                  <th>Description</th>
                  <th>Organizer</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Start At</th>
                  <th>End At</th>
                </tr>
              </thead>
              <tbody className="text-md">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8">
                      <div className="flex justify-center items-center space-x-2">
                        <span className="loading loading-spinner loading-md"></span>
                        <span>Loading events...</span>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8">
                      <div className="text-error mb-4">{error}</div>
                      <button
                        onClick={handleRetry}
                        className="btn btn-primary btn-sm"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : events.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No events found. Create your first event!
                    </td>
                  </tr>
                ) : (
                  events.map((event, index) => (
                    <tr key={event.id} className="hover:bg-gray-200">
                      <th>{index + 1}</th>
                      <td className="font-medium">{event.name}</td>
                      <td>{event.description}</td>
                      <td className="font-medium">
                        {event.organizerName ||
                          `Organizer ID: ${event.organizerId}`}
                      </td>
                      <td>
                        {typeof event.category === "object"
                          ? event.category.name
                          : event.category}
                      </td>
                      <td>
                        {typeof event.location === "object"
                          ? event.location.city
                          : event.location}
                      </td>
                      <td>{event.startAt}</td>
                      <td>{event.endAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        {!loading && !error && (
          <div className="mt-4 text-center text-gray-600">
            Total events: {events.length}
          </div>
        )}
      </div>
    </div>
  );
}
