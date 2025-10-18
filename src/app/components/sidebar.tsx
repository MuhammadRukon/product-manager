"use client";

import {
  IconClipboard,
  IconLogout,
  IconArrowRightFromArc,
} from "@tabler/icons-react";
import Link from "next/link";
import { useAppDispatch } from "@/store/hooks";
import { clearToken } from "@/store/slices/authSlice";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function Sidebar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const user = {
    name: "John Doe",
    email: "john.doe@example.com",
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    dispatch(clearToken());
    router.push("/auth/login");
  };

  return (
    <aside
      className={`bg-white border-r border-slate-200 flex flex-col relative transition-all duration-200 ${
        isOpen ? "w-64" : "w-20"
      }`}
    >
      <div className="p-6 border-b border-slate-200">
        <h1
          className={`text-xl font-bold text-slate-900 transition-all duration-200 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          {isOpen ? "Product Manager" : "PM"}
        </h1>
      </div>

      <button
        className={`absolute top-5 bg-white border border-slate-300 rounded-lg p-2 z-20 transition-all duration-200 hover:bg-slate-50 ${
          isOpen
            ? "right-1 translate-x-1/2"
            : "left-1/2 -translate-x-1/2 rotate-180"
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <IconArrowRightFromArc size={20} className="text-slate-600" />
      </button>

      <nav className="flex-1 p-4">
        <Link
          href="/"
          className={`flex items-center gap-3 ${
            isOpen ? "px-4 py-3" : "justify-center py-3"
          } text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors`}
        >
          <IconClipboard size={20} />
          {isOpen && <span>Products</span>}
        </Link>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <div
          className={`flex items-center gap-3 mb-2 ${
            isOpen ? "px-4 py-3" : "justify-center py-3"
          }`}
        >
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-700 font-medium flex-shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 ${
            isOpen ? "px-4 py-2" : "justify-center py-2"
          } text-slate-700 bg-slate-50 border border-slate-300 hover:bg-slate-100 transition-colors rounded-lg`}
        >
          <IconLogout size={20} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
