"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useFormik } from "formik";
import { loginSchema } from "./schemas/loginSchema";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
// import useAuthStore from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";

export default function Login() {
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      const response = await signIn("credentials", {
        email: values?.email,
        password: values?.password,
        redirect: false,
      });
      console.log(response);
      if (response?.ok) {
        toast.success("Login successful!");
        router.push("/");
      }

      toast.error(response?.error);
    },
  });

  const router = useRouter();
  const onHandleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };
  return (
    <main className="bg-white pt-[72px]">
      <ToastContainer />
      <div className="flex justify-center py-8 md:py-12 px-4 sm:px-6 md:px-10 bg-white">
        <div className="w-full md:w-3/4 lg:w-2/3 xl:w-1/2 max-w-xl">
          <h1 className="text-black text-lg md:text-xl font-bold mb-6">
            Login Account
          </h1>
          <form
            onSubmit={formik?.handleSubmit}
            className="w-full space-y-6"
            action=""
          >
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
                <p id="feedback" className="text-red-500 text-sm mt-1">
                  {formik?.errors?.password}
                </p>
              )}
            </fieldset>
            <button
              type="submit"
              className="btn btn-primary w-full flex justify-center items-center font-normal"
            >
              Submit
            </button>
            {!formik.isValid &&
              formik.touched.email &&
              formik.touched.password && (
                <p className="text-red-500 text-sm mt-2">
                  Please fix the errors above before submitting
                </p>
              )}
          </form>
        </div>
      </div>
    </main>
  );
}
