"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { GraduationCap } from "lucide-react";
import clsx from "clsx";
import NotificationSystem from "./NotificationSystem";

const NavLink = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname?.startsWith(href));
  return (
    <Link
      href={href}
      className={clsx(
        "px-3 py-2 rounded-xl",
        active ? "bg-brand-primary text-white" : "text-brand-text hover:bg-gray-100"
      )}
    >
      {children}
    </Link>
  );
};

export default function Navbar() {
  const sb = supabaseBrowser();
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // initial check
    sb.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session);
      setUser(data.session?.user || null);
    });
    // subscribe to auth changes
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
      setUser(session?.user || null);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
      <nav className="container-max flex items-center gap-4 py-3">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="size-9 grid place-items-center rounded-xl bg-brand-primary text-white">
            <GraduationCap size={18} />
          </div>
          <span className="font-semibold text-brand-primary">CampusConnect</span>
        </Link>

        {/* Right side links */}
        <div className="ml-auto flex items-center gap-2">
          <NavLink href="/courses">Courses</NavLink>
          <NavLink href="/dashboard">Dashboard</NavLink>
          {loggedIn && <NavLink href="/profile">Profile</NavLink>}

          {/* Notification System */}
          {loggedIn && user && <NotificationSystem userId={user.id} />}

          {!loggedIn ? (
            <Link href="/auth" className="btn btn-secondary ml-2">
              Sign in
            </Link>
          ) : (
            <button
              onClick={() => sb.auth.signOut()}
              className="btn btn-secondary ml-2"
            >
              Sign out
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
