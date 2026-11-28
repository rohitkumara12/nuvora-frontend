"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  ShoppingBag,
  Tag,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const slides = [
  {
    badge: "PILIHAN TERBAIK BELANJA HARIAN",
    title: "Belanja Segar, Mudah, dan Hemat di Nuvora",
    description:
      "Sayuran organik panen pagi, buah manis segar pilihan, dan daging higienis langsung dari petani lokal diantar dingin ke depan rumah Anda.",
    image: "/hero-1.jpg",
  },
  {
    badge: "PROMO SPESIAL NUVORA",
    title: "Belanja Kebutuhan Harian Lebih Hemat",
    description:
      "Temukan berbagai promo menarik untuk kebutuhan harian keluarga Anda.",
    image: "/hero-2.jpg",
  },
  {
    badge: "SEGAR SETIAP HARI",
    title: "Produk Segar Pilihan untuk Keluarga",
    description:
      "Nikmati produk berkualitas dari toko Nuvora terdekat.",
    image: "/hero-3.jpg",
  },
];

function HeroContent({ slide }: { slide: (typeof slides)[number] }) {
  return (
    <div className="flex flex-col items-start justify-center gap-3 p-5 sm:p-6 md:col-span-7 md:py-8 lg:py-12 lg:pl-16 lg:pr-6">
      <div className="mb-2 flex items-center gap-1 rounded-full bg-[#A3F849] px-3 py-1 text-[9px] font-bold text-[#06472E] sm:text-[10px]">
        <BadgeCheck size={14} className="shrink-0" /> {slide.badge}
      </div>
      <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl">
        {slide.title}
      </h1>
      <p className="text-sm leading-relaxed text-white/65 lg:text-base">{slide.description}</p>
      <HeroActions />
    </div>
  );
}

function HeroActions() {
  return (
    <div className="mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
      <a href="#products" className="flex items-center justify-center gap-2 rounded-lg bg-[#A3F849] px-4 py-3 text-xs font-bold text-[#06472E] shadow-lg sm:text-sm lg:px-6">
        Belanja Sekarang <ShoppingBag size={16} />
      </a>
      <a href="/promo" className="flex items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-3 text-xs font-medium text-white sm:text-sm lg:px-6">
        Lihat Promo Hari Ini <Tag size={16} />
      </a>
    </div>
  );
}

function HeroImage({ image }: { image: string }) {
  return (
    <div className="flex items-center justify-center px-5 pb-4 sm:p-6 md:col-span-5 md:p-4 lg:pr-9">
      <div className="relative aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] sm:max-w-[360px] lg:max-w-[420px]">
        <Image src={image} alt="Keranjang Belanja Segar Nuvora" fill sizes="(max-width: 639px) 320px, (max-width: 1023px) 360px, 420px" className="object-cover" />
        <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 rounded-lg bg-white/90 px-2 py-2 text-[9px] font-medium text-[#06472E] backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:gap-2 sm:px-3 sm:text-[11px]">
          <span className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full bg-[#528B20]" /> Terkirim Segar
          </span>
          <span className="rounded-full bg-[#E7F4D7] px-2 py-0.5 text-[#528B20]">Dijamin Segar</span>
        </div>
      </div>
    </div>
  );
}

function HeroIndicators({ current, onChange }: { current: number; onChange: (index: number) => void }) {
  return (
    <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 lg:bottom-4 lg:left-16 lg:translate-x-0">
      {slides.map((_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Tampilkan slide ${index + 1}`}
          aria-current={current === index}
          onClick={() => onChange(index)}
          className={`h-2 cursor-pointer rounded-full transition-all ${current === index ? "w-6 bg-[#A3F849]" : "w-2 bg-white/40"}`}
        />
      ))}
    </div>
  );
}

function HeroNavigation({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }) {
  return (
    <>
      <button type="button" aria-label="Slide Sebelumnya" onClick={onPrevious} className="absolute bottom-2 left-4 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white shadow-md backdrop-blur-sm lg:bottom-auto lg:left-3 lg:top-1/2 lg:size-10 lg:-translate-y-1/2">
        <ChevronLeft size={20} />
      </button>
      <button type="button" aria-label="Slide Selanjutnya" onClick={onNext} className="absolute bottom-2 right-4 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white shadow-md backdrop-blur-sm lg:bottom-auto lg:right-3 lg:top-1/2 lg:size-10 lg:-translate-y-1/2">
        <ChevronRight size={20} />
      </button>
    </>
  );
}

export default function Hero() {
  const [current, setCurrent] = useState(0);
  return (
    <section className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-4 md:px-8 lg:px-12">
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#033D26] to-[#075638] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]">
        <div className="grid grid-cols-1 pb-12 md:grid-cols-12 md:items-center lg:min-h-[452px] lg:pb-0">
          <HeroContent slide={slides[current]} />
          <HeroImage image={slides[current].image} />
        </div>
        <HeroIndicators current={current} onChange={setCurrent} />
        <HeroNavigation onPrevious={() => setCurrent((current - 1 + slides.length) % slides.length)} onNext={() => setCurrent((current + 1) % slides.length)} />
      </div>
    </section>
  );
}