"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import axios from "axios";
import Image from "next/image";
import { IoCalendarClearOutline, IoLocationOutline } from "react-icons/io5";
import { FiUpload, FiX } from "react-icons/fi";

interface Event {
  id: string;
  name: string;
  description: string;
  startAt: string;
  endAt: string;
  images: EventImage[];
  location: Location;
  category?: Category;
}

interface EventImage {
  url: string;
}

interface Location {
  city: string;
  address: string;
}

interface Category {
  name: string;
}

interface TicketType {
  id: string;
  name: string;
  description: string;
  priceIdr: number;
}

interface CheckoutItem {
  ticketTypeId: string;
  quantity: number;
  ticketType: TicketType;
}

interface CustomerInfo {
  fullName: string;
  email: string;
  phoneNumber: string;
}

interface VoucherInfo {
  code: string;
  discountAmountIdr: number;
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const eventId = params.id as string;

  // Parse tickets from URL params using useMemo to prevent infinite re-renders
  const parsedTickets = useMemo((): { [key: string]: number } => {
    const ticketsParam = searchParams.get("tickets");
    try {
      return ticketsParam ? JSON.parse(decodeURIComponent(ticketsParam)) : {};
    } catch (error) {
      console.error("Error parsing tickets param:", error);
      return {};
    }
  }, [searchParams]);

  const [event, setEvent] = useState<Event | null>(null);
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    fullName: "",
    email: "",
    phoneNumber: "",
  });
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherInfo | null>(
    null
  );
  const [pointsToUse, setPointsToUse] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [loadingPoints, setLoadingPoints] = useState(false);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchingRef = useRef(false);

  useEffect(() => {
    const fetchEventAndTickets = async () => {
      // Prevent multiple simultaneous requests
      if (fetchingRef.current) return;

      try {
        fetchingRef.current = true;
        setLoading(true);
        setError(null);

        // Fetch event details
        const eventResponse = await axios.get(
          `http://localhost:8000/api/events/${eventId}`
        );
        const eventData = eventResponse.data.data;

        // Fetch ticket types
        const ticketTypesResponse = await axios.get(
          `http://localhost:8000/api/tickets/event/${eventId}`
        );

        if (ticketTypesResponse.data.success) {
          const ticketTypes = ticketTypesResponse.data.data;
          const items: CheckoutItem[] = [];

          // Create checkout items from URL params
          Object.entries(parsedTickets).forEach(([ticketTypeId, quantity]) => {
            const numQuantity =
              typeof quantity === "number" ? quantity : Number(quantity);
            if (numQuantity > 0) {
              const ticketType = ticketTypes.find(
                (t: TicketType) => t.id === ticketTypeId
              );
              if (ticketType) {
                items.push({
                  ticketTypeId,
                  quantity: numQuantity,
                  ticketType,
                });
              }
            }
          });

          setCheckoutItems(items);
        }

        // Fetch user points if user is logged in
        if (session?.user?.id) {
          try {
            console.log("Fetching user points for user:", session.user.id);
            setLoadingPoints(true);
            const userResponse = await axios.get(
              `http://localhost:8000/api/auth/user/${session.user.id}`,
              {
                headers: {
                  Authorization: `Bearer ${(session.user as any)?.accessToken}`,
                },
              }
            );

            console.log("User response:", userResponse.data);
            if (userResponse.data.success && userResponse.data.data) {
              const points = userResponse.data.data.pointsBalance || 0;
              console.log("Setting user points to:", points);
              setUserPoints(points);
            }
          } catch (userErr: any) {
            console.error("Failed to fetch user points:", userErr);
            if (userErr.response) {
              console.error("Error response:", userErr.response.data);
            }
            // Don't fail the entire checkout if user points can't be fetched
            setUserPoints(0);
          } finally {
            setLoadingPoints(false);
          }
        } else {
          console.log("No session or user ID found, setting points to 0");
          setUserPoints(0);
          setLoadingPoints(false);
        }

        setEvent(eventData);
      } catch (err: any) {
        console.error("Fetch error:", err);
        setError("Failed to load checkout data");
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    };

    console.log("useEffect triggered", {
      eventId,
      parsedTicketsLength: Object.keys(parsedTickets).length,
    });

    if (eventId && Object.keys(parsedTickets).length > 0) {
      fetchEventAndTickets();
    } else if (eventId && Object.keys(parsedTickets).length === 0) {
      console.log("Redirecting to buy-ticket page - no tickets selected");
      router.replace(`/buy-ticket/${eventId}`);
    }
  }, [eventId, parsedTickets, router, session]);

  // Pre-fill customer info from session
  useEffect(() => {
    if (session?.user && customerInfo.fullName === "") {
      setCustomerInfo({
        fullName: session.user.fullName || "",
        email: session.user.email || "",
        phoneNumber: "", // Phone number not available in session
      });
    }
  }, [session, customerInfo.fullName]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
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

  const getSubtotal = () => {
    return checkoutItems.reduce(
      (total, item) => total + item.ticketType.priceIdr * item.quantity,
      0
    );
  };

  const getDiscountAmount = () => {
    return (appliedVoucher?.discountAmountIdr || 0) + pointsToUse;
  };

  const getFinalTotal = () => {
    return Math.max(0, getSubtotal() - getDiscountAmount());
  };

  const handleCustomerInfoChange = (
    field: keyof CustomerInfo,
    value: string
  ) => {
    setCustomerInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;

    try {
      const response = await axios.post(
        `http://localhost:8000/api/transactions/vouchers/validate`,
        {
          eventId,
          code: voucherCode,
          orderAmount: getSubtotal(),
        }
      );

      if (response.data.success) {
        setAppliedVoucher(response.data.data);
        setVoucherCode("");
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Invalid voucher code");
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type and size
      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "application/pdf",
      ];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        alert("Please upload a valid image (JPG, PNG) or PDF file");
        return;
      }

      if (file.size > maxSize) {
        alert("File size must be less than 5MB");
        return;
      }

      setPaymentProof(file);
    }
  };

  const handleSubmitOrder = async () => {
    if (
      !customerInfo.fullName ||
      !customerInfo.email ||
      !customerInfo.phoneNumber
    ) {
      alert("Please fill in all customer information");
      return;
    }

    if (!paymentProof) {
      alert("Please upload payment proof");
      return;
    }

    try {
      setSubmitting(true);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append("eventId", eventId);
      formData.append("customerInfo", JSON.stringify(customerInfo));
      formData.append(
        "tickets",
        JSON.stringify(
          checkoutItems.map((item) => ({
            ticketTypeId: item.ticketTypeId,
            quantity: item.quantity,
          }))
        )
      );
      formData.append("voucherCode", appliedVoucher?.code || "");
      formData.append("pointsUsed", pointsToUse.toString());
      formData.append("paymentProof", paymentProof);

      const response = await axios.post(
        "http://localhost:8000/api/transactions/create",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        alert(
          "Order submitted successfully! Please wait for payment confirmation."
        );
        router.push("/");
      }
    } catch (err: any) {
      console.error("Submission error:", err);
      alert(err.response?.data?.message || "Failed to submit order");
    } finally {
      setSubmitting(false);
    }
  };

  // Early return if no tickets selected
  if (Object.keys(parsedTickets).length === 0) {
    return (
      <main className="mt-[70px] bg-white">
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Redirecting to ticket selection...</p>
        </div>
      </main>
    );
  }

  if (loading || !event) {
    return (
      <main className="mt-[70px] bg-white">
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Loading checkout...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mt-[70px] bg-white">
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mt-[70px] bg-white py-12 px-6 md:px-24">
      <h1 className="text-[#1B1B25] mb-9 font-bold text-xl sm:text-xl md:text-3xl">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Event Summary */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-bold text-[#1B1B25] mb-4">
              Event Details
            </h2>
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0">
                <Image
                  src={`http://localhost:8000/uploads/${event.images[0]?.url}`}
                  alt={event.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-[#1B1B25]">
                  {event.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <IoLocationOutline />
                  <span>
                    {event.location.city}, {event.location.address}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <IoCalendarClearOutline />
                  <span>
                    {formatDate(event.startAt)} - {formatDate(event.endAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-bold text-[#1B1B25] mb-4">
              Customer Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={customerInfo.fullName}
                  onChange={(e) =>
                    handleCustomerInfoChange("fullName", e.target.value)
                  }
                  className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4F4CEE]"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) =>
                    handleCustomerInfoChange("email", e.target.value)
                  }
                  className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4F4CEE]"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={customerInfo.phoneNumber}
                  onChange={(e) =>
                    handleCustomerInfoChange("phoneNumber", e.target.value)
                  }
                  className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4F4CEE]"
                  placeholder="Enter your phone number"
                  required
                />
              </div>
            </div>
          </div>

          {/* Voucher & Points */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-bold text-[#1B1B25] mb-4">Discounts</h2>

            {/* Voucher Code */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Voucher Code
              </label>
              {appliedVoucher ? (
                <div className="flex  items-center justify-between bg-green-50 border border-green-200 rounded-md p-3">
                  <div>
                    <span className="text-green-800 font-medium">
                      {appliedVoucher.code}
                    </span>
                    <span className="text-green-600 text-sm ml-2">
                      -{formatPrice(appliedVoucher.discountAmountIdr)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveVoucher}
                    className="text-green-600 hover:text-green-800"
                  >
                    <FiX />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4F4CEE]"
                    placeholder="Enter voucher code"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="px-4 py-2 bg-[#4F4CEE] text-white rounded-md hover:bg-[#3F3CDE] transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Points */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Use Points
                </label>
                {loadingPoints ? (
                  <span className="text-sm text-gray-500">
                    Loading points...
                  </span>
                ) : (
                  <span className="text-sm text-blue-600 font-medium">
                    Available: {formatPrice(userPoints)}
                  </span>
                )}
              </div>

              {session?.user ? (
                <div className="space-y-2">
                  <input
                    type="number"
                    value={pointsToUse}
                    onChange={(e) =>
                      setPointsToUse(
                        Math.max(
                          0,
                          Math.min(
                            Number(e.target.value),
                            userPoints,
                            getSubtotal()
                          )
                        )
                      )
                    }
                    className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4F4CEE]"
                    placeholder="Enter points to use"
                    min="0"
                    max={Math.min(userPoints, getSubtotal())}
                    disabled={loadingPoints || userPoints === 0}
                  />
                  {userPoints > 0 && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPointsToUse(Math.min(userPoints, getSubtotal()))
                        }
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                      >
                        Use All Points
                      </button>
                      <button
                        type="button"
                        onClick={() => setPointsToUse(0)}
                        className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                  {userPoints === 0 && !loadingPoints && (
                    <p className="text-sm text-gray-500">
                      You don't have any points to use. Refer friends to earn
                      points!
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 border rounded-md p-3">
                  <p className="text-sm text-gray-600">
                    Please log in to use your points
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Payment Proof */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-bold text-[#1B1B25] mb-4">
              Payment Proof
            </h2>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <h3 className="font-medium text-blue-800 mb-2">
                  Payment Instructions
                </h3>
                <p className="text-blue-700 text-sm">
                  Please transfer the total amount to:
                  <br />
                  <strong>Bank BCA: 1234567890</strong>
                  <br />
                  <strong>Account Name: Event Organizer</strong>
                  <br />
                  Then upload your payment proof below.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Payment Proof *
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    {paymentProof ? (
                      <div className="text-sm text-gray-600">
                        <p className="font-medium">{paymentProof.name}</p>
                        <p>
                          ({(paymentProof.size / 1024 / 1024).toFixed(2)} MB)
                        </p>
                        <button
                          type="button"
                          onClick={() => setPaymentProof(null)}
                          className="mt-2 text-red-600 hover:text-red-800"
                        >
                          Remove file
                        </button>
                      </div>
                    ) : (
                      <>
                        <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label className="relative cursor-pointer bg-white rounded-md font-medium text-[#4F4CEE] hover:text-[#3F3CDE] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#4F4CEE]">
                            <span>Upload a file</span>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleFileUpload}
                              className="sr-only"
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, PDF up to 5MB
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border rounded-lg p-6 sticky top-4">
            <h2 className="text-xl font-bold text-[#1B1B25] mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              {checkoutItems.map((item) => (
                <div
                  key={item.ticketTypeId}
                  className="flex justify-between items-start"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {item.ticketType.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-gray-900 font-medium">
                    {formatPrice(item.ticketType.priceIdr * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">
                  {formatPrice(getSubtotal())}
                </span>
              </div>

              {appliedVoucher && (
                <div className="flex justify-between text-green-600">
                  <span>Voucher Discount</span>
                  <span>-{formatPrice(appliedVoucher.discountAmountIdr)}</span>
                </div>
              )}

              {pointsToUse > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Points Used</span>
                  <span>-{formatPrice(pointsToUse)}</span>
                </div>
              )}

              <div className="border-t pt-2">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-[#4F4CEE]">
                    {formatPrice(getFinalTotal())}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmitOrder}
              disabled={submitting}
              className="w-full mt-6 bg-[#4F4CEE] text-white py-3 px-6 rounded-lg font-semibold hover:bg-[#3F3CDE] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Processing..." : "Complete Purchase"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
