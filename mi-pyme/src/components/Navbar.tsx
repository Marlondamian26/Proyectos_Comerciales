"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Rol } from "@/lib/auth/roles";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificacionBell } from "@/components/notificaciones/NotificacionBell";
import { Avatar } from "@/components/ui/Avatar";
import { ChevronDown, Settings, Menu, X, LogIn, UserPlus } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { useCloseOnRouteChange } from "@/hooks/useCloseOnRouteChange";

const GlobalSearchBar = dynamic(
  () => import("@/components/GlobalSearchBar").then((mod) => mod.GlobalSearchBar),
  {
    ssr: false,
    loading: () => <div className="h-9 w-52 animate-pulse rounded-md bg-muted/40" />,
  }
);

export interface NavbarProps {
  userRol?: Rol;
  esDuenoDeNegocio?: boolean;
}

export function Navbar({ userRol }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();
  const pathname = usePathname();
  const userName = session?.user?.name ?? session?.user?.email ?? "Usuario";
  const userImage =
    session?.user?.fotoPerfilUrl ?? session?.user?.image ?? null;

  const handleCloseMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useCloseOnRouteChange(handleCloseMobileMenu);

  return (
    <header
      className={cn(
        "sticky top-0 z-[60] w-full transition-all duration-300 ease-out",
        scrolled
          ? "border-b border-navbar-border bg-navbar/70 backdrop-blur-xl shadow-sm dark:bg-[var(--color-background)]/75"
          : "border-b border-navbar-border/30 bg-navbar/35 backdrop-blur-lg dark:bg-[var(--color-background)]/55"
      )}
      role="banner"
    >
      <nav
        className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-8 lg:px-8"
        aria-label="Navegación principal"
      >
        <Link
          href="/"
          className="flex-shrink-0 items-center"
          aria-label="Mi-Pyme - Ir al inicio"
        >
            <Image
              src="/images/logos/logo-horizontal.png"
              alt="Mi-Pyme"
              width={140}
              height={40}
              sizes="(max-width: 640px) 100px, 140px"
              className="hidden lg:flex h-7 w-auto object-contain sm:h-9 dark:brightness-0 dark:invert"
            />
            <Image
              src="/images/logos/Logotipo-pin-interior.jpn.png"
              alt="Mi-Pyme"
              width={140}
              height={40}
              sizes="(max-width: 640px) 100px, 140px"
              className="lg:hidden h-7 w-auto object-contain sm:h-9 dark:brightness-0 dark:invert"
            />
        </Link>

        <div className="flex-1 justify-center md:flex min-w-0">
          <div className="w-full max-w-md">
            <GlobalSearchBar userRol={userRol} />
          </div>
        </div>

        <div className="hidden items-center gap-1 md:flex" data-testid="navbar-desktop-actions">
          <ThemeToggle />
          {session ? (
            <>
              <NotificacionBell />
              <UserMenu
                name={userName}
                image={userImage}
                userRol={userRol}
                showLogout={true}
              />
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-3 py-2 text-sm font-medium rounded-lg hover:bg-surface-raised text-foreground"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/auth/registro"
                className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 md:hidden" data-testid="navbar-mobile-actions">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring flex-shrink-0"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
          <div className="w-full">
            <GlobalSearchBar userRol={userRol} iconOnly />
          </div>
            <nav className="flex flex-col gap-1">
              <Link href="/catalogo" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                Catálogo
              </Link>
              <Link href="/servicios" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                Servicios
              </Link>
              {session && (
                <Link href="/perfil" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                  Mi perfil
                </Link>
              )}
            </nav>
            <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
              {session && (
                <div className="flex items-center gap-2">
                  <NotificacionBell />
                </div>
              )}
              {session ? (
                <>
                  <UserMenu
                    name={userName}
                    image={userImage}
                    userRol={userRol}
                    showLogout={true}
                  />
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border border-border text-base font-medium text-foreground min-h-[44px]"
                  >
                    <LogIn className="h-4 w-4" />
                    Iniciar sesión
                  </Link>
                  <Link
                    href="/auth/registro"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-primary text-primary-foreground text-base font-medium min-h-[44px] hover:bg-primary/90 transition-colors"
                  >
                    <UserPlus className="h-4 w-4" />
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function UserMenu({
  name,
  image,
  userRol,
  showLogout,
}: {
  name: string;
  image: string | null;
  userRol?: Rol;
  showLogout: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Callback estable para el hook
  const handleClose = useCallback(() => setOpen(false), []);
  useCloseOnRouteChange(handleClose);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menú de usuario"
      >
        <Avatar
          src={image}
          name={name}
          size="sm"
          className="bg-primary text-white"
        />
        <ChevronDown className="h-4 w-4 shrink-0" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-48 z-[1100] rounded-lg border bg-popover p-1 shadow-md"
        >
          {userRol === Rol.ADMIN && (
            <Link
              href="/admin"
              role="menuitem"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors min-h-[44px]"
              onClick={handleClose}
            >
              <Settings className="h-4 w-4" />
              Configuración
            </Link>
          )}
          {showLogout && (
            <>
              <div role="separator" className="my-1 h-px bg-border" />
              <LogoutButton onClose={handleClose} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

Navbar.displayName = "Navbar";
