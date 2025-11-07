"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import axiosInstance from "@/utils/axiosInstance";
import { useFormik } from "formik";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { useState, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { createEventSchema } from "../schemas/createEventSchema";

// Types for categories and locations
interface Category {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface Location {
  id: string;
  city: string;
  createdAt: string;
  updatedAt: string;
}

export default function Page() {
  const session = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch categories and locations on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch categories and locations in parallel
        const [categoriesResponse, locationsResponse] = await Promise.all([
          axiosInstance.get("/api/categories", {
            headers: {
              Authorization: `Bearer ${session?.data?.user?.accessToken}`,
            },
          }),
          axiosInstance.get("/api/locations", {
            headers: {
              Authorization: `Bearer ${session?.data?.user?.accessToken}`,
            },
          }),
        ]);

        console.log("📋 Categories response:", categoriesResponse.data);
        console.log("📋 Locations response:", locationsResponse.data);

        setCategories(categoriesResponse.data.data || []);
        setLocations(locationsResponse.data.data || []);
      } catch (error) {
        console.error("Error fetching categories and locations:", error);
        toast.error("Failed to load categories and locations");
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.data?.user?.accessToken) {
      fetchData();
    }
  }, [session?.data?.user?.accessToken]);

  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
      categoryId: "",
      locationId: "",
      startAt: "",
      endAt: "",
      basePriceIdr: 0,
      totalSeats: 0,
      availableSeats: 0,
      isPublished: false,
      images: [],
    },
    validationSchema: createEventSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        console.log("Form values being sent:", values); // Debug log
        console.log("Current user ID:", session?.data?.user?.id); // Debug log for user ID

        // Check if user is logged in
        if (!session?.data?.user?.id) {
          toast.error("You must be logged in to create an event");
          return;
        }

        const eventData = new FormData();
        eventData.append("name", values?.name);
        eventData.append("description", values?.description);
        eventData.append("categoryId", values?.categoryId);
        eventData.append("locationId", values?.locationId);
        eventData.append("organizerId", session?.data?.user?.id); // Automatically set organizerId from current user
        eventData.append("startAt", values?.startAt);
        eventData.append("endAt", values?.endAt);
        eventData.append("basePriceIdr", values?.basePriceIdr.toString());
        eventData.append("totalSeats", values?.totalSeats.toString());
        eventData.append("availableSeats", values?.availableSeats.toString());
        eventData.append("isPublished", values?.isPublished.toString());
        eventData.append("eventImages", values?.images[0]);

        // const eventData = {
        //   name: values?.name,
        //   description: values?.description,
        //   categoryId: values?.categoryId,
        //   locationId: values?.locationId,
        //   organizerId: session?.data?.user?.id, // Automatically set organizerId from current user
        //   startAt: values?.startAt,
        //   endAt: values?.endAt,
        //   basePriceIdr: values?.basePriceIdr,
        //   totalSeats: values?.totalSeats,
        //   availableSeats: values?.availableSeats,
        //   isPublished: values?.isPublished,
        //   images: values?.images,
        // };

        console.log("Complete event data with organizerId:", eventData); // Debug log

        await axiosInstance.post("/api/events/create-event", eventData, {
          headers: {
            Authorization: `Bearer ${session?.data?.user?.accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        });

        toast.success("Event created successfully!");
        resetForm();
      } catch (error) {
        alert("Failed to create Event. Please try again.");
        console.error("Event creation error:", error);
      }
    },
  });
  return (
    <div>
      <HeaderPageTitle title="Create New Event" />

      {isLoading && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-md my-5">
          <p className="text-sm">🔄 Loading categories and locations...</p>
        </div>
      )}

      <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 my-5">
        <h2 className="text-xl font-bold text-gray-500 mb-5">
          Form Create Event
        </h2>

        {/* Organizer Info */}
        {session?.data?.user && (
          <div className="mb-5 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-800">
              <strong>👤 Event Organizer:</strong>{" "}
              {session.data.user.name || session.data.user.email}
              <br />
              <span className="text-xs text-green-600">
                This event will be automatically assigned to your account as the
                organizer.
              </span>
            </p>
          </div>
        )}

        <form
          onSubmit={formik?.handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          {/* Event name */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Event Name</legend>
            <input
              name="name"
              onChange={formik?.handleChange}
              value={formik?.values?.name}
              type="text"
              placeholder="Enter Event Name"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.name && formik?.touched?.name && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.name}
              </p>
            )}
          </fieldset>

          {/* Event Description */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Event Description
            </legend>
            <input
              name="description"
              onChange={formik?.handleChange}
              value={formik?.values?.description}
              type="text"
              placeholder="Enter event description"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.description && formik?.touched?.description && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.description}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Category</legend>
            <select
              name="categoryId"
              onChange={(e) => {
                console.log("Category selected:", e.target.value); // Debug log
                formik?.handleChange(e);
              }}
              value={formik?.values?.categoryId}
              className="select select-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
              disabled={isLoading}
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {isLoading && (
              <p className="text-blue-500 text-sm mt-1">
                Loading categories...
              </p>
            )}
            {formik?.errors?.categoryId && formik?.touched?.categoryId && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.categoryId}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Location</legend>
            <select
              name="locationId"
              onChange={(e) => {
                console.log("Location selected:", e.target.value); // Debug log
                formik?.handleChange(e);
              }}
              value={formik?.values?.locationId}
              className="select select-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
              disabled={isLoading}
            >
              <option value="">Select Location</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.city}
                </option>
              ))}
            </select>
            {isLoading && (
              <p className="text-blue-500 text-sm mt-1">Loading locations...</p>
            )}
            {formik?.errors?.locationId && formik?.touched?.locationId && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.locationId}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Start At</legend>
            <input
              name="startAt"
              onChange={formik?.handleChange}
              value={formik?.values?.startAt}
              type="date"
              placeholder="Enter Start Date"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.startAt && formik?.touched?.startAt && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.startAt}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">End at</legend>
            <input
              name="endAt"
              onChange={formik?.handleChange}
              value={formik?.values?.endAt}
              type="date"
              placeholder="Enter End Date"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.endAt && formik?.touched?.endAt && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.endAt}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Base Price (IDR)
            </legend>
            <input
              name="basePriceIdr"
              onChange={formik?.handleChange}
              value={formik?.values?.basePriceIdr}
              type="number"
              placeholder="Enter event price"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.basePriceIdr && formik?.touched?.basePriceIdr && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.basePriceIdr}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Total Seat</legend>
            <input
              name="totalSeats"
              onChange={formik?.handleChange}
              value={formik?.values?.totalSeats}
              type="number"
              placeholder="Enter total seats"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.totalSeats && formik?.touched?.totalSeats && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.totalSeats}
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Available Seats
            </legend>
            <input
              name="availableSeats"
              onChange={formik?.handleChange}
              value={formik?.values?.availableSeats}
              type="number"
              placeholder="Enter available seats"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.availableSeats &&
              formik?.touched?.availableSeats && (
                <p id="feedback" className="text-red-500 text-sm mt-1">
                  {formik?.errors?.availableSeats}
                </p>
              )}
          </fieldset>

          <fieldset className="fieldset ">
            <legend className="fieldset-legend text-black">
              Published Status
            </legend>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                name="isPublished"
                type="checkbox"
                checked={formik?.values?.isPublished}
                onChange={formik?.handleChange}
                className="checkbox bg-gray-500 border-gray-300 focus:ring-0 focus:ring-offset-0 focus:border-gray-500"
              />
              <span className="text-gray-700">Publish Event</span>
            </label>
            {formik?.errors?.isPublished && formik?.touched?.isPublished && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.isPublished}
              </p>
            )}
          </fieldset>

          {/* Img file input */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Select 1 Image
            </legend>
            <input
              name="images"
              onChange={(e) => {
                if (e?.currentTarget?.files) {
                  formik.setFieldValue(
                    "images",
                    Array.from(e?.currentTarget.files)
                  );
                }
              }}
              multiple
              type="file"
              className="file-input w-full"
            />
            {formik?.errors?.images && formik?.touched?.images && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.images}
              </p>
            )}
          </fieldset>

          {/* Submit Button */}
          <div className="col-span-full flex justify-end mt-5">
            <button
              type="submit"
              className="btn btn-primary w-full md:w-auto flex justify-center items-center font-normal"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
