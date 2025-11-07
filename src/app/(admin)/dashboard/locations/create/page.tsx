"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import axiosInstance from "@/utils/axiosInstance";
import { useFormik } from "formik";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import { createLocationSchema } from "../schemas/createLocationSchema";

export default function Page() {
  const session = useSession();

  const formik = useFormik({
    initialValues: {
      city: "",
      address: "",
      country: "",
    },
    validationSchema: createLocationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        console.log("Form values being sent:", values); // Debug log
        await axiosInstance.post(
          "/api/locations/create-location",
          {
            city: values?.city,
            address: values?.address,
            country: values?.country,
          },
          {
            headers: {
              Authorization: `Bearer ${session?.data?.user?.accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        toast.success("Location created successfully!");
        resetForm();
      } catch (error) {
        alert("Failed to create location. Please try again.");
        console.error("Location creation error:", error);
      }
    },
  });

  return (
    <div>
      <ToastContainer />
      <HeaderPageTitle title="Create New Location" />

      <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 my-5">
        <h2 className="text-xl font-bold text-gray-500 mb-5">
          Form Create Event Location
        </h2>

        <form
          onSubmit={formik?.handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          {/* City */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">City</legend>
            <input
              name="city"
              onChange={formik?.handleChange}
              value={formik?.values?.city}
              type="text"
              placeholder="City"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.city && formik?.touched?.city && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.city}
              </p>
            )}
          </fieldset>

          {/* Destination */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Address</legend>
            <input
              name="address"
              onChange={formik?.handleChange}
              value={formik?.values?.address}
              type="text"
              placeholder="Address"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.address && formik?.touched?.address && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.address}
              </p>
            )}
          </fieldset>

          {/* Country */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">Country</legend>
            <input
              name="country"
              onChange={formik?.handleChange}
              value={formik?.values?.country}
              type="text"
              placeholder="Country"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.country && formik?.touched?.country && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.country}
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
