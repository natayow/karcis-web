"use client";
import axiosInstance from "@/utils/axiosInstance";
import { useFormik } from "formik";
import React, { useState, useEffect } from "react";
import { registerSchema } from "./schemas/registerSchema";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";

export default function Register() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      fullName: "",
      password: "",
      phoneNumber: "",
      referralCode: "",
    },
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setIsLoading(true);
        setSubmitting(true);

        const response = await axiosInstance.post("/api/auth/register", {
          email: values.email,
          fullName: values.fullName,
          password: values.password,
          phoneNumber: values.phoneNumber,
          referralCode: values.referralCode,
        });

        // Registration successful
        toast.success("Registration successful! Please login to continue.");

        // Redirect to login page
        router.push("/login");
      } catch (error: any) {
        // Handle error response
        const errorMessage =
          error.response?.data?.message ||
          "Registration failed. Please try again.";
        toast.error(errorMessage);
        console.error("Registration error:", error);
      } finally {
        setIsLoading(false);
        setSubmitting(false);
      }
    },
    validationSchema: registerSchema,
  });

  // Pre-fill referral code from URL parameter
  useEffect(() => {
    const refCode = searchParams.get("ref");
    if (refCode) {
      formik.setFieldValue("referralCode", refCode);
      toast.info(`Referral code "${refCode}" has been applied!`);
    }
  }, [searchParams]);

  return (
    <main className="bg-white pt-[72px]">
      <div className="flex justify-center py-8 md:py-12 px-4 sm:px-6 md:px-10 bg-white">
        <div className="w-full md:w-3/4 lg:w-2/3 xl:w-1/2 max-w-xl">
          <h1 className="text-black text-lg md:text-xl font-bold mb-6">
            Register Account
          </h1>
          <form
            onSubmit={formik?.handleSubmit}
            className="w-full space-y-6"
            action=""
          >
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-black text-sm font-medium mb-2">
                Input your name
              </legend>
              <input
                type="text"
                className="input w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-500 focus:border-[#545BE8] focus:ring-1 focus:ring-[#545BE8] transition-all"
                placeholder="Type here"
                name="fullName"
                onChange={formik?.handleChange}
                value={formik?.values?.fullName}
              />
              {formik?.errors?.fullName && formik?.touched?.fullName && (
                <p id="feedback" className="text-red-500 text-sm mt-1">
                  {formik?.errors?.fullName}
                </p>
              )}
            </fieldset>
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-black text-sm font-medium mb-2">
                Input your email
              </legend>
              <input
                type="email"
                className="input w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-500 focus:border-[#545BE8] focus:ring-1 focus:ring-[#545BE8] transition-all"
                placeholder="Type here"
                name="email"
                onChange={formik?.handleChange}
                value={formik?.values?.email}
              />
              {formik?.errors?.email && formik?.touched?.email && (
                <p id="feedback" className="text-red-500 text-sm mt-1">
                  {formik?.errors?.email}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-black text-sm font-medium mb-2">
                Password
              </legend>
              <input
                type="password"
                className="input w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-500 focus:border-[#545BE8] focus:ring-1 focus:ring-[#545BE8] transition-all"
                placeholder="Type here"
                name="password"
                onChange={formik?.handleChange}
                value={formik?.values?.password}
              />
              {formik?.errors?.password && formik?.touched?.password && (
                <p id="feedback" className="text-red-500">
                  {formik?.errors?.password}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-black text-sm font-medium mb-2">
                Phone Number
              </legend>
              <input
                type="phoneNumber"
                className="input w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-500 focus:border-[#545BE8] focus:ring-1 focus:ring-[#545BE8] transition-all"
                placeholder="Type here"
                name="phoneNumber"
                onChange={formik?.handleChange}
                value={formik?.values?.phoneNumber}
              />
              {formik?.errors?.phoneNumber && formik?.touched?.phoneNumber && (
                <p id="feedback" className="text-red-500">
                  {formik?.errors?.phoneNumber}
                </p>
              )}
            </fieldset>
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-black text-sm font-medium mb-2">
                Referral Code (Optional)
              </legend>
              <input
                type="text"
                className="input w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-500 focus:border-[#545BE8] focus:ring-1 focus:ring-[#545BE8] transition-all"
                placeholder="Enter referral code from a friend"
                name="referralCode"
                onChange={formik?.handleChange}
                value={formik?.values?.referralCode}
              />
              {formik?.errors?.referralCode &&
                formik?.touched?.referralCode && (
                  <p id="feedback" className="text-red-500">
                    {formik?.errors?.referralCode}
                  </p>
                )}
            </fieldset>
            <button
              type="submit"
              disabled={formik.isSubmitting || isLoading}
              className="btn btn-primary w-full flex justify-center items-center font-normal disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm mr-2"></span>
                  Registering...
                </>
              ) : (
                "Register"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
