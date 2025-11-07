"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import axiosInstance from "@/utils/axiosInstance";
// import SummaryCards from "@/components/Dashboard/SummaryCards";

interface Location {
  id: string;
  city: string;
  address: string;
  country: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function Page() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch locations data
  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get("/api/locations/");

      if (response.data.success) {
        setLocations(response.data.data || []);
      } else {
        setError("Failed to fetch locations");
        toast.error("Failed to fetch locations");
      }
    } catch (error: any) {
      console.error("Error fetching locations:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to fetch locations. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchLocations();
  }, []);

  // Retry function
  const handleRetry = () => {
    fetchLocations();
  };

  return (
    <div>
      <HeaderPageTitle
        title="Locations"
        createLabel="New Location"
        createUrl="/dashboard/locations/create"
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
                <th>City</th>
                <th>Address</th>
                <th>Country</th>
              </tr>
            </thead>
            <tbody className="text-md">
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-8">
                    <div className="flex justify-center items-center space-x-2">
                      <span className="loading loading-spinner loading-md"></span>
                      <span>Loading locations...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={4} className="text-center py-8">
                    <div className="text-error mb-4">{error}</div>
                    <button
                      onClick={handleRetry}
                      className="btn btn-primary btn-sm"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : locations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-gray-500">
                    No locations found. Create your first location!
                  </td>
                </tr>
              ) : (
                locations.map((location, index) => (
                  <tr key={location.id} className="hover:bg-gray-200">
                    <th>{index + 1}</th>
                    <td className="font-medium">{location.city}</td>
                    <td className="max-w-xs truncate" title={location.address}>
                      {location.address}
                    </td>
                    <td>{location.country}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Show total count */}
        {!loading && !error && (
          <div className="mt-4 text-center text-gray-600">
            Total locations: {locations.length}
          </div>
        )}
      </div>
    </div>
  );
}
