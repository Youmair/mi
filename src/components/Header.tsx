import Link from "next/link";

export function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-700">
          PatchForge
        </Link>
        <nav className="hidden gap-6 text-sm md:flex">
          <Link href="/patches/embroidered">Patches</Link>
          <Link href="/#backing">Backings</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/cart">Cart</Link>
        </nav>
        <Link
          href="/quote/embroidered"
          className="rounded-md bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Get Quote
        </Link>
      </div>
    </header>
  );
}
