import Image from "next/image";
import Link from "next/link";

const navigationLinks = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/#products" },
  { label: "Promo Spesial", href: "/promo" },
];

const supportLinks = [
  { label: "Tentang Kami", href: "/about" },
  { label: "Bantuan & FAQ", href: "/faq" },
  { label: "Syarat & Ketentuan", href: "/terms" },
  { label: "Kebijakan Privasi", href: "/privacy" },
];

type FooterLinksProps = {
  title: string;
  links: { label: string; href: string }[];
};

// BRAND CONTAINER
function FooterBrand() {
  return (
    <div className="flex flex-col items-start w-full h-fit gap-3">
      <Link href="/" className="flex items-center w-fit h-fit">
        <Image src="/NuVora Leaf Logo.png" alt="Nuvora Logo" width={144} height={40} className="w-36 h-10 object-contain" />
      </Link>
      <p className="font-normal text-sm leading-5 text-[#617568]">
        Platform belanja kebutuhan sehari-hari yang menyediakan produk segar
        dan berkualitas dari toko terdekat untuk pengalaman belanja yang
        mudah, praktis, dan nyaman.
      </p>
    </div>
  );
}

// NAVIGATION AND SUPPORT CONTAINER
function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <nav className="flex flex-col items-start w-full h-fit gap-2">
      <h3 className="mb-1 font-semibold text-sm leading-5 text-[#06472E]">
        {title}
      </h3>
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="font-normal text-sm leading-5 text-[#617568] transition-colors hover:text-[#06472E]">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

// COPYRIGHT CONTAINER
function FooterCopyright() {
  return (
    <div className="flex items-center justify-center w-full h-fit px-4 py-4 bg-[#E5F1E5]">
      <p className="font-normal text-xs leading-4 text-center text-[#617568]">
        © 2026 NUVORA. Hak Cipta Dilindungi. Dibuat untuk kenyamanan
        belanja keluarga Indonesia.
      </p>
    </div>
  );
}

// MAIN FOOTER
export default function Footer() {
  return (
    <footer className="flex flex-col items-start w-full h-fit bg-[#EBF7EB]">
      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-1 md:grid-cols-3 items-start w-full max-w-7xl mx-auto gap-8 px-4 py-8 md:px-8 lg:p-12">
        <FooterBrand />
        <FooterLinks title="Navigasi Cepat" links={navigationLinks} />
        <FooterLinks title="Bantuan & Kebijakan" links={supportLinks} />
      </div>

      <FooterCopyright />
    </footer>
  );
}