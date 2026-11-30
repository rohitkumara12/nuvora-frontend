import Link from 'next/link';
import Image from 'next/image';

export default function NavbarLogo() {
  return (
    <Link href="/" className="flex shrink-0 items-center">
      <Image
        src="/NuVora Leaf Logo.png"
        alt="Nuvora Logo"
        width={120}
        height={40}
        className="h-auto w-24 object-contain sm:w-30"
      />
    </Link>
  );
}