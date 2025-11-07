"use client";
import HeaderPageTitle from "@/components/Dashboard/HeaderPage";
import axiosInstance from "@/utils/axiosInstance";
import { useFormik } from "formik";
import { useSession } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import { createCategorySchema } from "../schemas/createCategorySchema";

export default function Page() {
  const session = useSession();

  const formik = useFormik({
    initialValues: {
      name: "",
    },
    validationSchema: createCategorySchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        console.log("Form values being sent:", values); // Debug log
        await axiosInstance.post(
          "/api/categories/create-category",
          {
            name: values?.name,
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
      <HeaderPageTitle title="Create New Category" />

      <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 my-5">
        <h2 className="text-xl font-bold text-gray-500 mb-5">
          Form Create Event Category
        </h2>

        <form
          onSubmit={formik?.handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          {/* Event Category */}
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-black">
              Category Name
            </legend>
            <input
              name="name"
              onChange={formik?.handleChange}
              value={formik?.values?.name}
              type="text"
              placeholder="Category Name"
              className="input input-bordered w-full text-gray-300 focus:outline-none focus:ring-0 focus:border-gray-500"
            />
            {formik?.errors?.name && formik?.touched?.name && (
              <p id="feedback" className="text-red-500 text-sm mt-1">
                {formik?.errors?.name}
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
