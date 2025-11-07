"use client";
import React, { useState } from "react";
import Image from "next/image";
import {
  BsPerson,
  BsSearch,
  BsHeart,
  BsCart,
  BsList,
  BsX,
} from "react-icons/bs";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  console.log("session navbar:", session);
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 shadow-md">
      <div className="relative bg-white py-3 sm:py-4 md:py-[15px] px-4 sm:px-6 md:px-[65px]">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Homepage" className="inline-block">
            <div className="relative w-[100px] h-[30px] sm:w-[120px] sm:h-[35px] md:w-[140px] md:h-[40px]">
              <Image
                src={"/static/Karcis.com.svg"}
                alt="Karcis logo"
                fill
                style={{ objectFit: "contain" }}
              />
            </div>
          </Link>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
            onClick={toggleMenu}
            aria-label="Toggle mobile menu"
          >
            {isMenuOpen ? (
              <BsX className="text-primary" size={24} />
            ) : (
              <BsList className="text-primary" size={24} />
            )}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex lg:justify-center gap-8 lg:gap-14 items-center">
            <Link
              href="/"
              className="text-black text-sm lg:text-base font-light cursor-pointer hover:font-bold transition-all duration-200"
            >
              Home
            </Link>
            <Link
              href="/concerts"
              className="text-black text-sm lg:text-base font-light cursor-pointer hover:font-bold transition-all duration-200"
            >
              Concerts
            </Link>
            <Link
              href={
                session
                  ? session.user.role === "ADMIN"
                    ? "/dashboard/events"
                    : "/upgrade-to-admin"
                  : "/register-admin"
              }
              className="text-black text-sm lg:text-base font-light cursor-pointer hover:font-bold transition-all duration-200"
            >
              Create Event
            </Link>
            {/* <Link
              href=""
              className="text-black text-sm lg:text-base font-light cursor-pointer hover:font-bold transition-all duration-200"
            >
              Movies
            </Link> */}
          </div>

          <div className="hidden md:flex gap-2 lg:gap-3 items-center">
            {session ? (
              <>
                <p className="text-black text-sm lg:text-base font-light">
                  Hello, {session.user.fullName}
                </p>
                <Link
                  href="/profile"
                  className="btn btn-outline btn-secondary text-sm lg:text-base px-4 lg:px-6"
                >
                  Profile
                </Link>
                <button
                  onClick={() => signOut()}
                  className="btn btn-outline btn-primary text-sm lg:text-base px-4 lg:px-6"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn btn-outline btn-primary text-sm lg:text-base px-4 lg:px-6"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn btn-primary text-sm lg:text-base px-4 lg:px-6"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`${
            isMenuOpen ? "block" : "hidden"
          } md:hidden absolute top-full left-0 w-full bg-white shadow-lg border-t border-gray-100 z-40`}
        >
          <div className="flex flex-col py-4 sm:py-6 px-4 sm:px-6 space-y-4 sm:space-y-6">
            <Link
              href="/"
              className="text-black text-base sm:text-lg font-light cursor-pointer hover:font-bold hover:text-primary transition-all duration-200 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/concerts"
              className="text-black text-base sm:text-lg font-light cursor-pointer hover:font-bold hover:text-primary transition-all duration-200 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Concerts
            </Link>
            <Link
              href={
                session
                  ? session.user.role === "ADMIN"
                    ? "/dashboard/events"
                    : "/upgrade-to-admin"
                  : "/register-admin"
              }
              className="text-black text-base sm:text-lg font-light cursor-pointer hover:font-bold hover:text-primary transition-all duration-200 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Create Event
            </Link>
            {/* <Link
              href="/blogs"
              className="text-black text-base sm:text-lg font-light cursor-pointer hover:font-bold hover:text-primary transition-all duration-200 py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Movies
            </Link> */}
            <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
              {session ? (
                <>
                  <p className="text-black text-base font-light py-2">
                    Hello, {session.user.fullName}
                  </p>
                  <Link
                    href="/profile"
                    className="btn btn-outline btn-secondary w-full text-base py-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setIsMenuOpen(false);
                    }}
                    className="btn btn-outline btn-primary w-full text-base py-3"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="btn btn-outline btn-primary w-full text-base py-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="btn btn-primary w-full text-base py-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
