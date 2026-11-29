import Image from "next/image";

const wrapperClass =
  "flex items-center justify-center px-5 pb-4 sm:p-6 md:col-span-5 md:p-4 lg:pr-9";

const imageClass =
  "relative aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] sm:max-w-[360px] lg:max-w-[420px]";

const labelClass =
  "absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 rounded-lg bg-white/90 px-2 py-2 text-[9px] font-medium text-[#06472E] backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:gap-2 sm:px-3 sm:text-[11px]";

function HeroImageLabel() {
  return (
    <div className={labelClass}>
      <span className="flex items-center gap-2">
        <span className="size-2.5 shrink-0 rounded-full bg-[#528B20]" />
        {" "}Terkirim Segar
      </span>
      <span className="rounded-full bg-[#E7F4D7] px-2 py-0.5 text-[#528B20]">
        Dijamin Segar
      </span>
    </div>
  );
}

function HeroPicture({ image }: { image: string }) {
  return (
    <Image
      src={image}
      alt="Keranjang Belanja Segar Nuvora"
      fill
      sizes="(max-width: 639px) 320px, (max-width: 1023px) 360px, 420px"
      className="object-cover"
    />
  );
}

export default function HeroImage({ image }: { image: string }) {
  return (
    <div className={wrapperClass}>
      <div className={imageClass}>
        <HeroPicture image={image} />
        <HeroImageLabel />
      </div>
    </div>
  );
}