import React from "react";
import Image from "next/image";
import { IoCalendarClearOutline, IoLocationOutline } from "react-icons/io5";

export default function EventDetail() {
  return (
    <main className="mt-[70px] bg-white">
      <div className="relative w-full max-w-[450px] h-[300px] md:h-[450px] mx-auto bg-[#f3f3f3]">
        <Image
          src="https://images.unsplash.com/photo-1526779259212-939e64788e3c?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZnJlZSUyMGltYWdlc3xlbnwwfHwwfHx8MA%3D%3D&fm=jpg&q=60&w=3000"
          alt="Image"
          fill
          className="object-contain"
        />
      </div>
      <div className="grid grid-cols-2 px-49 gap-2 py-9">
        <div className="flex flex-col text-[#1B1B25] gap-2">
          <h1 className=" font-semibold text-2xl">TITLE</h1>
          <div className="flex items-center gap-2">
            <IoLocationOutline className="text-xl" />
            <p className="font-light">CITY</p>
          </div>
          <div className="flex items-center gap-2">
            <IoCalendarClearOutline />
            <p className="font-light">START DATE - END DATE</p>
          </div>
          <div>
            <p className="font-light">
              DESCRIPTION Marty travels back in time using an eccentric
              scientist's time machine. However, he must make his
              high-school-aged parents fall in love in order to return to the
              present.
            </p>
          </div>
        </div>
        <div className="relative inline-block w-3/4 justify-self-end">
          {/* Purple shadow layer */}
          <div className="absolute inset-1 translate-x-7 translate-y-0 rounded-xl bg-blue-800"></div>

          {/* Foreground card */}
          <div className="relative flex flex-col gap-2 rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
            <p className="text-[#4F4F4F] font-light text-center">
              Tickets starting at
            </p>
            <h2 className="text-center text-2xl  text-[#1B1B25] font-semibold">
              PRICE
            </h2>
            <button className="btn btn-primary w-full">Buy Tickets</button>
          </div>
        </div>
      </div>
    </main>
  );
}
