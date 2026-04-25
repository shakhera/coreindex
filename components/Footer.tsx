// components/Footer.tsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <h2 className="text-xl font-serif font-bold tracking-tighter mb-4">
              NEXURA<span className="text-blue-600 underline">INDEX</span>
            </h2>
            <p className="text-gray-500 text-sm max-w-xs">
              Advancing human knowledge through open access research and global
              collaboration.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-sm mb-4 uppercase tracking-widest text-gray-400">
              Resources
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/guidelines" className="hover:text-blue-600">
                  Author Guidelines
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-blue-600">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-sm mb-4 uppercase tracking-widest text-gray-400">
              Connect
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="#" className="hover:text-blue-600">
                  Twitter
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-blue-600">
                  LinkedIn
                </Link>
              </li>
              <li>
                <Link
                  href="mailto:contact@nexura.com"
                  className="hover:text-blue-600"
                >
                  Email Us
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-12 pt-8 text-center text-gray-400 text-xs">
          © {new Date().getFullYear()} Nexura Index Journal. Made with ❤️ for
          Science.
        </div>
      </div>
    </footer>
  );
}
