"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import axiosInstance from "@/utils/axiosInstance";
// import SummaryCards from "@/components/Dashboard/SummaryCards";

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
  event?: {
    id: string;
    name: string;
    isPublished: boolean;
  };
}

export default function Page() {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Format price helper
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Fetch tickets data
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get("api/tickets/");

      if (response.data.success) {
        setTickets(response.data.data || []);
      } else {
        setError("Failed to fetch tickets");
        toast.error("Failed to fetch tickets");
      }
    } catch (error: any) {
      console.error("Error fetching tickets:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to fetch tickets. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchTickets();
  }, []);

  // Retry function
  const handleRetry = () => {
    fetchTickets();
  };

  return (
    <div>
      <HeaderPageTitle
        title="Tickets"
        createLabel="New Ticket"
        createUrl="/dashboard/tickets/create"
      />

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
        <div className="overflow-x-auto rounded-box border border-base-content/5 bg-gray-300 ">
          <table className="table text-black">
            {/* head */}
            <thead className="text-md text-black">
              <tr>
                <th className="w-16">#</th>
                <th>Ticket Name</th>
                <th>Event</th>
                <th>Price</th>
                <th>Available/Total</th>
                <th>Max Per Order</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody className="text-md">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8">
                    <div className="flex justify-center items-center space-x-2">
                      <span className="loading loading-spinner loading-md"></span>
                      <span>Loading tickets...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="text-center py-8">
                    <div className="text-error mb-4">{error}</div>
                    <button
                      onClick={handleRetry}
                      className="btn btn-primary btn-sm"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    No tickets found. Create your first ticket!
                  </td>
                </tr>
              ) : (
                tickets.map((ticket, index) => (
                  <tr key={ticket.id} className="hover:bg-gray-200">
                    <th>{index + 1}</th>
                    <td className="font-medium">{ticket.name}</td>
                    <td
                      className="max-w-xs truncate"
                      title={ticket.event?.name || "Unknown Event"}
                    >
                      {ticket.event?.name || "Unknown Event"}
                    </td>
                    <td className="font-semibold text-green-600">
                      {formatPrice(ticket.priceIdr)}
                    </td>
                    <td>
                      <span
                        className={`${
                          ticket.availableQuota === 0
                            ? "text-red-600"
                            : "text-blue-600"
                        }`}
                      >
                        {ticket.availableQuota}
                      </span>
                      <span className="text-gray-500"> / {ticket.quota}</span>
                    </td>
                    <td>{ticket.maxPerOrder}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span
                          className={`badge badge-sm ${
                            ticket.availableQuota === 0
                              ? "badge-error"
                              : ticket.availableQuota < ticket.quota * 0.2
                              ? "badge-warning"
                              : "badge-success"
                          }`}
                        >
                          {ticket.availableQuota === 0
                            ? "Sold Out"
                            : ticket.availableQuota < ticket.quota * 0.2
                            ? "Low Stock"
                            : "Available"}
                        </span>
                        {ticket.event?.isPublished && (
                          <span className="badge badge-info badge-sm">
                            Published
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Show total count and statistics */}
        {!loading && !error && (
          <div className="mt-4 flex justify-center gap-8 text-sm text-gray-600">
            <div>Total tickets: {tickets.length}</div>
            <div>
              Available: {tickets.filter((t) => t.availableQuota > 0).length}
            </div>
            <div>
              Sold out: {tickets.filter((t) => t.availableQuota === 0).length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
