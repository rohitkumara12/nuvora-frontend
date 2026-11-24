"use client";

import { useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import LocationModal from "./LocationModal";

export default function LocationBar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <section className="flex flex-col items-start w-full h-fit border-b border-[#E5E7EB] bg-[#F0FDF4]">
        {/* MAIN CONTAINER */}
        <div className="w-full max-w-7xl mx-auto">
          {/* LOCATION CONTAINER */}
          <div className="flex flex-wrap items-center justify-between w-full h-fit gap-3 px-4 md:px-8 py-3">
            {/* LEFT CONTAINER */}
            <div className="flex items-center w-fit h-fit gap-3">
              {/* LOCATION ICON */}
              <div className="flex items-center justify-center w-fit h-fit">
                <MapPin
                  size={22}
                  strokeWidth={1.8}
                  className="text-[#166534]"
                />
              </div>

              {/* LOCATION INFORMATION */}
              <div className="flex flex-col items-start w-fit h-fit gap-0.5">
                <span className="font-normal text-xs text-[#6B7280] leading-4">
                  Lokasi Pengiriman
                </span>

                <span className="font-semibold text-sm text-[#166534] leading-5">
                  Pilih lokasi pengiriman Anda
                </span>
              </div>
            </div>

            {/* RIGHT CONTAINER */}
            <div className="flex items-center w-fit h-fit">
              {/* CHANGE LOCATION BUTTON */}
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="flex items-center justify-center w-fit h-fit gap-2 px-4 py-2 rounded-lg border border-[#166534] bg-white cursor-pointer hover:bg-[#DCFCE7]"
              >
                <span className="font-semibold text-sm text-[#166534] leading-5">
                  Pilih Lokasi
                </span>

                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  className="text-[#166534]"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION MODAL */}
      <LocationModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}