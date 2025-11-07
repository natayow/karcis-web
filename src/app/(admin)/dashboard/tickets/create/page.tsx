"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import axiosInstance from "@/utils/axiosInstance";
import { useFormik } from "formik";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import { createTicketSchema } from "../schemas/createTicketSchema";
import { useState, useEffect } from "react";

interface Event {
  id: string;
  name: string;
  isPublished: boolean;
}

export default function Page() {
  const session = useSession();
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  // Fetch events for dropdown
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoadingEvents(true);
        const response = await axiosInstance.get("api/events/", {
          headers: {
            Authorization: `Bearer ${session?.data?.user?.accessToken}`,
          },
        });

        if (response.data.success) {
          setEvents(response.data.data || []);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
        toast.error("Failed to load events");
      } finally {
        setLoadingEvents(false);
      }
    };

    if (session?.data?.user?.accessToken) {
      fetchEvents();
    }
  }, [session?.data?.user?.accessToken]);

  const formik = useFormik({
    initialValues: {
      eventId: "",
      name: "",
      description: "",
      priceIdr: "",
      quota: "",
      availableQuota: "",
      maxPerOrder: "",
    },
    validationSchema: createTicketSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        console.log("Form values being sent:", values); // Debug log

        // Convert string values to numbers where needed
        const ticketData = {
          eventId: values.eventId,
          name: values.name,
          description: values.description,
          priceIdr: parseInt(values.priceIdr),
          quota: parseInt(values.quota),
          availableQuota: parseInt(values.availableQuota),
          maxPerOrder: parseInt(values.maxPerOrder),
        };

        await axiosInstance.post("api/tickets/create-ticket", ticketData, {
          headers: {
            Authorization: `Bearer ${session?.data?.user?.accessToken}`,
            "Content-Type": "application/json",
          },
        });

        toast.success("Ticket created successfully!");
        resetForm();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message ||
          "Failed to create ticket. Please try again.";
        toast.error(errorMessage);
        console.error("Ticket creation error:", error);
      }
    },
  });

  return (
    <div>
      <ToastContainer />
      <HeaderPageTitle title="Create New Ticket" />

      <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 my-5">
        <h2 className="text-xl font-bold text-gray-500 mb-5">
          Form Create Event Ticket
        </h2>

        <form
          onSubmit={formik?.handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          {/* Event Selection */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Event *</legend>
            <select
              name="eventId"
              onChange={formik?.handleChange}
              value={formik?.values?.eventId}
              className="select select-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
              disabled={loadingEvents}
            >
              <option value="" disabled>
                {loadingEvents ? "Loading events..." : "Select an event"}
              </option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name} {event.isPublished ? "(Published)" : "(Draft)"}
                </option>
              ))}
            </select>
            {formik?.errors?.eventId && formik?.touched?.eventId && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.eventId}
              </p>
            )}
          </fieldset>

          {/* Ticket Name */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Ticket Name *
            </legend>
            <input
              name="name"
              onChange={formik?.handleChange}
              value={formik?.values?.name}
              type="text"
              placeholder="e.g., Early Bird, VIP, Regular"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.name && formik?.touched?.name && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.name}
              </p>
            )}
          </fieldset>

          {/* Price */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Price (IDR) *
            </legend>
            <input
              name="priceIdr"
              onChange={formik?.handleChange}
              value={formik?.values?.priceIdr}
              type="number"
              min="0"
              placeholder="0"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.priceIdr && formik?.touched?.priceIdr && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.priceIdr}
              </p>
            )}
          </fieldset>

          {/* Quota */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Total Quota *
            </legend>
            <input
              name="quota"
              onChange={(e) => {
                formik.handleChange(e);
                // Automatically set availableQuota to match quota
                formik.setFieldValue("availableQuota", e.target.value);
              }}
              value={formik?.values?.quota}
              type="number"
              min="1"
              placeholder="100"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.quota && formik?.touched?.quota && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.quota}
              </p>
            )}
          </fieldset>

          {/* Available Quota */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Available Quota *
            </legend>
            <input
              name="availableQuota"
              onChange={formik?.handleChange}
              value={formik?.values?.availableQuota}
              type="number"
              min="0"
              max={formik?.values?.quota || undefined}
              placeholder="100"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.availableQuota &&
              formik?.touched?.availableQuota && (
                <p id="feedback" className="text-red-500 text-sm mt-1">
                  {formik?.errors?.availableQuota}
                </p>
              )}
          </fieldset>

          {/* Max Per Order */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Max Per Order *
            </legend>
            <input
              name="maxPerOrder"
              onChange={formik?.handleChange}
              value={formik?.values?.maxPerOrder}
              type="number"
              min="1"
              max={formik?.values?.quota || undefined}
              placeholder="5"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.maxPerOrder && formik?.touched?.maxPerOrder && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.maxPerOrder}
              </p>
            )}
          </fieldset>

          {/* Description */}
          <fieldset className="fieldset col-span-2">
            <legend className="fieldset-legend text-black">
              Description *
            </legend>
            <textarea
              name="description"
              onChange={formik?.handleChange}
              value={formik?.values?.description}
              placeholder="Describe what's included with this ticket type..."
              rows={4}
              className="textarea textarea-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.description && formik?.touched?.description && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.description}
              </p>
            )}
          </fieldset>

          {/* Submit Button */}
          <div className="col-span-full flex justify-end mt-5">
            <button
              type="submit"
              disabled={formik.isSubmitting || loadingEvents}
              className="btn btn-primary w-full md:w-auto flex justify-center items-center font-normal disabled:opacity-50"
            >
              {formik.isSubmitting ? (
                <>
                  <span className="loading loading-spinner loading-sm mr-2"></span>
                  Creating...
                </>
              ) : (
                "Create Ticket"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
