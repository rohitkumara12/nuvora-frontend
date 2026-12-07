"use client";

import Link from "next/link";
import { Menu, Store } from "lucide-react";
import { ROLE_LABEL, type User } from "@/types/user";
import { LogoutButton } from "./logout-button";
import { Avatar } from "./profile/avatar";

type TopbarProps = {
  user: User;
  onMenuClick: () => void;
};

export function Topbar({ user, onMenuClick }: TopbarProps) {
  const displayName = user.name ?? user.email;
  const isSuper = user.role === "SUPER_ADMIN";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Buka menu"
      >
        <Menu className="size-5" />
      </button>

      {/* Konteks toko: store admin terkunci ke tokonya sendiri */}
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <Store className="size-4 text-slate-400" />
        <span className="hidden sm:inline">{isSuper ? "Semua toko" : (user.store?.name ?? "Belum ditugaskan ke toko")}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium leading-tight">{displayName}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            isSuper ? "bg-violet-100 text-violet-700" : "bg-sky-100 text-sky-700"
          }`}
        >
          {ROLE_LABEL[user.role]}
        </span>
        <Link href="/admin/profile" aria-label="Profil saya" className="rounded-full focus-visible:ring-2 focus-visible:ring-emerald-500">
          <Avatar user={user} />
        </Link>
        <LogoutButton />
      </div>
    </header>
  );
}
