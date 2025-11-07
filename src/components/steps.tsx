// app/components/StepsFlow.tsx
import Image from "next/image";

type Step = {
  title: string;
  desc: string;
  icon?: string; // optional local image under /public
};

const STEPS: Step[] = [
  {
    title: "Choose A Concert",
    desc: "Browse concerts on our website and pick the one that fits you.",
    icon: "/icons/concert.png",
  },
  {
    title: "Choose Date & Time",
    desc: "Check available dates and times for your favorite concert.",
    icon: "/icons/calendar.png",
  },
  {
    title: "Pay Your Bill",
    desc: "Select your seat and complete payment securely online.",
    icon: "/icons/payment.png",
  },
  {
    title: "Download Your Ticket!",
    desc: "After checkout, download your ticket and get ready for the show.",
    icon: "/icons/ticket.png",
  },
];

export default function StepsFlow() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,420px)_1fr] lg:items-center">
        {/* Left: heading & CTA */}
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
            4 Easy Steps To Buy a Ticket!
          </h2>
          <p className="mt-3 text-gray-600">
            Get familiar with our 4-step process—quick, simple, and secure.
          </p>

          <button
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label="Buy Ticket"
          >
            Buy Ticket
            <span aria-hidden>→</span>
          </button>
        </div>

        {/* Right: steps */}
        <div className="relative">
          {/* Mobile/Tablet connector (simple vertical) */}
          <div className="absolute left-4 top-4 bottom-4 -z-10 w-px bg-gradient-to-b from-indigo-300 via-indigo-300/40 to-transparent lg:hidden" />

          {/* Desktop connector (curved dashed path) */}
          <svg
            className="absolute inset-0 -z-10 hidden h-full w-full lg:block"
            viewBox="0 0 1200 320"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M40,160 C220,20 380,20 560,160 S900,300 1160,160"
              fill="none"
              stroke="#7C8CF2"
              strokeWidth="6"
              strokeDasharray="8 10"
              strokeLinecap="round"
            />
            {/* Start & end dots */}
            <circle cx="40" cy="160" r="6" fill="#4F46E5" />
            <circle cx="1160" cy="160" r="6" fill="#4F46E5" />
          </svg>

          <ol
            className="
              grid
              gap-10
              sm:grid-cols-2
              lg:grid-cols-4
            "
          >
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                {/* Mobile connector dots */}
                <span className="absolute -left-[7px] top-3 h-3 w-3 rounded-full bg-indigo-600 lg:hidden" />

                <div className="flex flex-col items-start rounded-2xl border border-indigo-100 bg-white/80 p-5 shadow-sm backdrop-blur">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                    {s.icon ? (
                      <Image
                        src={s.icon}
                        alt=""
                        width={48}
                        height={48}
                        className="h-12 w-12"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-8 w-8"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 3l9 4v6c0 5-4 8-9 8s-9-3-9-8V7l9-4z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {s.desc}
                  </p>

                  {/* Step number badge */}
                  <span className="mt-4 inline-flex items-center rounded-full border border-indigo-200 px-2 py-1 text-xs font-medium text-indigo-700">
                    Step {i + 1}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
