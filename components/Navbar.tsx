"use client";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useEffect, useState } from "react";
import Auth from "./Auth";
import {
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import Swal from "sweetalert2";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    setShowMenu(false);

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your research session.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2563eb", // blue-600
      cancelButtonColor: "#ef4444", // red-500
      confirmButtonText: "Yes, Logout",
      background: "#ffffff",

      customClass: {
        popup: "rounded-[2rem] font-sans",
        title: "text-2xl font-serif",
      },
    });

    if (result.isConfirmed) {
      await supabase.auth.signOut();
      Swal.fire({
        title: "Logged Out",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        customClass: {
          popup: "rounded-[20px]",
        },
      });
    }
  };

  return (
    <nav className="border-b bg-white/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">
            C
          </div>
          <span className="text-2xl font-serif font-bold tracking-tighter group-hover:text-blue-600 transition-colors">
            CORE<span className="text-blue-600">INDEX</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 font-bold text-[10px] uppercase tracking-[0.2em] text-gray-400">
          <Link href="/" className="hover:text-blue-600 transition">
            Home
          </Link>
          <Link href="/archive" className="hover:text-blue-600 transition">
            Archive
          </Link>
          <Link
            href="/submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition shadow-xl shadow-blue-100 flex items-center gap-2"
          >
            Submit Paper
          </Link>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 bg-gray-50 border border-gray-100 p-1.5 pr-4 rounded-full hover:bg-white hover:shadow-md transition-all duration-300"
              >
                <div className="w-9 h-9 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md">
                  <User size={18} />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[10px] font-black text-blue-600 uppercase leading-none">
                    Researcher
                  </p>
                  <p className="text-xs font-bold text-gray-800">
                    {user.email.split("@")[0]}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-gray-400 transition-transform duration-300 ${showMenu ? "rotate-180" : ""}`}
                />
              </button>

              {/* Unique Dropdown Menu */}
              {showMenu && (
                <div className="absolute right-0 mt-4 w-56 bg-white border border-gray-100 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-2 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-3 border-b border-gray-50 mb-1">
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                      Signed in as
                    </p>
                    <p className="text-xs font-medium truncate text-gray-800 mt-1">
                      {user.email}
                    </p>
                  </div>

                  <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition text-xs font-bold uppercase tracking-widest">
                    <LayoutDashboard size={16} /> Dashboard
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition text-xs font-bold uppercase tracking-widest"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="text-xs font-black uppercase tracking-[0.2em] px-8 py-3 bg-white border-2 border-gray-900 rounded-full hover:bg-gray-900 hover:text-white transition-all duration-500"
            >
              Login
            </button>
          )}
        </div>
      </div>

      <Auth isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </nav>
  );
}
