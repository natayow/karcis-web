"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function UpgradeToAdminPage() {
  const { data: session } = useSession();
  const router = useRouter();

  // Redirect if already admin
  if (session?.user?.role === "ADMIN") {
    router.push("/dashboard/events");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Become an Event Organizer
              </h1>
              <p className="text-lg text-gray-600">
                Create amazing events by registering as an Event Organizer!
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">
                What you'll get as an Event Organizer:
              </h2>
              <ul className="space-y-3 text-blue-800">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">✓</span>
                  Create and manage unlimited events
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">✓</span>
                  Access to comprehensive event analytics
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">✓</span>
                  Manage event categories and locations
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">✓</span>
                  Track ticket sales and revenue
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">✓</span>
                  Professional organizer dashboard
                </li>
              </ul>
            </div>

            <div className="text-center">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
                <div className="flex items-center justify-center mb-4">
                  <div className="bg-yellow-100 rounded-full p-3">
                    <svg
                      className="w-8 h-8 text-yellow-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                  Admin Account Required
                </h3>
                <p className="text-yellow-700 mb-4">
                  To create events, you need to register a new account as an
                  Event Organizer. You cannot upgrade your existing user
                  account.
                </p>
              </div>

              {session?.user && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700 mb-2">
                    <strong>Current User:</strong> {session.user.fullName}
                  </p>
                  <p className="text-gray-600">
                    <strong>Current Role:</strong>
                    <span className="inline-block ml-2 px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm">
                      {session.user.role}
                    </span>
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <button
                  onClick={() => router.push("/register-admin")}
                  className="w-full py-3 px-6 rounded-lg font-semibold text-white bg-[#4F4CEE] hover:bg-[#3F3BDE] active:bg-[#2F2BCE] transition-colors"
                >
                  Register as Event Organizer
                </button>

                <p className="text-sm text-gray-500">
                  Already have an admin account?{" "}
                  <button
                    onClick={() => router.push("/login")}
                    className="text-[#4F4CEE] hover:text-[#3F3BDE] underline"
                  >
                    Login here
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => router.back()}
            className="text-[#4F4CEE] hover:text-[#3F3BDE] transition-colors"
          >
            ← Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
