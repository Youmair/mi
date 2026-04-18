import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 text-sm md:grid-cols-4">
        <div>
          <div className="mb-2 font-semibold text-slate-900">Patch Types</div>
          <ul className="space-y-1 text-slate-600">
            <li><Link href="/patches/embroidered">Embroidered</Link></li>
            <li><Link href="/patches/pvc">PVC</Link></li>
            <li><Link href="/patches/woven">Woven</Link></li>
            <li><Link href="/patches/printed">Printed</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-2 font-semibold text-slate-900">Resources</div>
          <ul className="space-y-1 text-slate-600">
            <li><Link href="/#size">Size guide</Link></li>
            <li><Link href="/#backing">Backing guide</Link></li>
            <li><Link href="/#faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-2 font-semibold text-slate-900">Order</div>
          <ul className="space-y-1 text-slate-600">
            <li><Link href="/quote/embroidered">Start a quote</Link></li>
            <li><Link href="/cart">Cart</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-2 font-semibold text-slate-900">Admin</div>
          <ul className="space-y-1 text-slate-600">
            <li><Link href="/admin">Dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} PatchForge demo — placeholder content.
      </div>
    </footer>
  );
}
