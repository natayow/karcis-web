"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCopy,
  FiAward,
  FiUsers,
  FiGift,
  FiShield,
  FiShare2,
} from "react-icons/fi";
import { toast } from "react-toastify";

interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  referralCode: string;
  pointsBalance: number;
  createdAt: string;
  updatedAt: string;
}

interface ReferralStats {
  totalReferrals: number;
  totalPointsEarned: number;
}

interface Referral {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(
    null
  );
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    fetchUserData();
  }, [session, status, router]);

  const fetchUserData = async () => {
    if (!session?.user?.id) return;

    try {
      setLoading(true);

      // Fetch user profile
      const profileResponse = await axios.get(
        `http://localhost:8000/api/auth/user/${session.user.id}`,
        {
          headers: {
            Authorization: `Bearer ${(session.user as any)?.accessToken}`,
          },
        }
      );

      if (profileResponse.data.success) {
        setUserProfile(profileResponse.data.data);
      }

      // Fetch referral stats
      const statsResponse = await axios.get(
        `http://localhost:8000/api/auth/user/${session.user.id}/referral-stats`,
        {
          headers: {
            Authorization: `Bearer ${(session.user as any)?.accessToken}`,
          },
        }
      );

      if (statsResponse.data.success) {
        setReferralStats(statsResponse.data.data);
      }

      // Fetch referrals list
      const referralsResponse = await axios.get(
        `http://localhost:8000/api/auth/user/${session.user.id}/referrals`,
        {
          headers: {
            Authorization: `Bearer ${(session.user as any)?.accessToken}`,
          },
        }
      );

      if (referralsResponse.data.success) {
        setReferrals(referralsResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = async () => {
    if (!userProfile?.referralCode) return;

    try {
      await navigator.clipboard.writeText(userProfile.referralCode);
      toast.success("Referral code copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy referral code");
    }
  };

  const shareReferralLink = async () => {
    if (!userProfile?.referralCode) return;

    const referralLink = `${window.location.origin}/register?ref=${userProfile.referralCode}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Karcis with my referral code!",
          text: `Use my referral code ${userProfile.referralCode} to get started on Karcis!`,
          url: referralLink,
        });
      } catch (error) {
        // If sharing fails, fall back to copying
        try {
          await navigator.clipboard.writeText(referralLink);
          toast.success("Referral link copied to clipboard!");
        } catch (clipError) {
          toast.error("Failed to share referral link");
        }
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      try {
        await navigator.clipboard.writeText(referralLink);
        toast.success("Referral link copied to clipboard!");
      } catch (error) {
        toast.error("Failed to copy referral link");
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <main className="mt-[70px] bg-gray-50 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4F4CEE] mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (!userProfile) {
    return (
      <main className="mt-[70px] bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center py-20">
          <p className="text-red-500">Failed to load profile data</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mt-[70px] bg-gray-50 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">
            Manage your account information and referrals
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("profile")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "profile"
                    ? "border-[#4F4CEE] text-[#4F4CEE]"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Profile Information
              </button>
              <button
                onClick={() => setActiveTab("referrals")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "referrals"
                    ? "border-[#4F4CEE] text-[#4F4CEE]"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Referrals
              </button>
            </nav>
          </div>
        </div>

        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Information */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <FiUser className="mr-2" />
                  Personal Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <FiUser className="text-gray-400 mr-3" />
                      <span className="text-gray-900">
                        {userProfile.fullName}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <FiMail className="text-gray-400 mr-3" />
                      <span className="text-gray-900">{userProfile.email}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <FiPhone className="text-gray-400 mr-3" />
                      <span className="text-gray-900">
                        {userProfile.phoneNumber || "Not provided"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Role
                    </label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <FiShield className="text-gray-400 mr-3" />
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          userProfile.role === "ADMIN"
                            ? "bg-red-100 text-red-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {userProfile.role}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Member Since
                    </label>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <FiAward className="text-gray-400 mr-3" />
                      <span className="text-gray-900">
                        {formatDate(userProfile.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Points Balance */}
              <div className="bg-linear-to-br from-[#4F4CEE] to-[#3F3CDE] rounded-xl shadow-sm p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Points Balance</h3>
                  <FiGift className="text-2xl opacity-80" />
                </div>
                <div className="text-3xl font-bold mb-2">
                  {formatPrice(userProfile.pointsBalance)}
                </div>
                <p className="text-blue-100 text-sm">Available for discounts</p>
              </div>

              {/* Referral Code */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FiUsers className="mr-2" />
                  Your Referral Code
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-300">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl font-mono font-bold text-[#4F4CEE]">
                      {userProfile.referralCode}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={copyReferralCode}
                        className="p-2 text-gray-500 hover:text-[#4F4CEE] hover:bg-white rounded-lg transition-colors"
                        title="Copy referral code"
                      >
                        <FiCopy />
                      </button>
                      <button
                        onClick={shareReferralLink}
                        className="p-2 text-gray-500 hover:text-[#4F4CEE] hover:bg-white rounded-lg transition-colors"
                        title="Share referral link"
                      >
                        <FiShare2 />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={shareReferralLink}
                    className="w-full bg-[#4F4CEE] text-white py-2 px-4 rounded-lg hover:bg-[#3F3CDE] transition-colors text-sm font-medium"
                  >
                    Share Referral Link
                  </button>
                </div>
                <p className="text-sm text-gray-600 mt-3">
                  Share this code with friends to earn referral bonuses!
                </p>
              </div>

              {/* Referral Stats */}
              {referralStats && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Referral Statistics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Referrals</span>
                      <span className="font-semibold text-lg text-[#4F4CEE]">
                        {referralStats.totalReferrals}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Points Earned</span>
                      <span className="font-semibold text-lg text-green-600">
                        {formatPrice(referralStats.totalPointsEarned)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "referrals" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <FiUsers className="mr-2" />
                My Referrals ({referrals.length})
              </h2>
              <p className="text-gray-600 mt-1">
                People who joined using your referral code
              </p>
            </div>

            <div className="p-6">
              {referrals.length === 0 ? (
                <div className="text-center py-12">
                  <FiUsers className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No referrals yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Share your referral code with friends to start earning
                    bonuses!
                  </p>
                  <div className="bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-300 max-w-xs mx-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-mono font-bold text-[#4F4CEE]">
                        {userProfile.referralCode}
                      </span>
                      <button
                        onClick={copyReferralCode}
                        className="p-2 text-gray-500 hover:text-[#4F4CEE] hover:bg-white rounded-lg transition-colors"
                      >
                        <FiCopy />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {referrals.map((referral) => (
                    <div
                      key={referral.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-[#4F4CEE] rounded-full flex items-center justify-center text-white font-semibold">
                          {referral.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3">
                          <h4 className="font-medium text-gray-900">
                            {referral.fullName}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {referral.email}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        Joined {formatDate(referral.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
