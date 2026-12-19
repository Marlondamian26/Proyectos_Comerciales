import { fireEvent, render, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "@/components/Sidebar";
import { NegocioSidebar } from "@/components/negocio/NegocioSidebar";
import { NegocioMobileDrawer } from "@/components/negocio/NegocioMobileDrawer";
import { Rol } from "@/lib/auth/roles";

const routeState = vi.hoisted(() => ({ pathname: "/admin", search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => routeState.pathname,
  useSearchParams: () => new URLSearchParams(routeState.search),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("role sidebar navigation", () => {
  beforeEach(() => {
    routeState.pathname = "/admin";
    routeState.search = "";
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1024,
    });
  });

  it.each([
    [Rol.CLIENTE, "/cliente"],
    [Rol.NEGOCIO, "/negocio"],
    [Rol.LOGISTICA, "/logistica"],
    [Rol.ADMIN, "/admin"],
  ])("routes Resumen for %s to its dashboard", (role, dashboardPath) => {
    const { getByRole } = render(<Sidebar userRol={role} />);

    expect(getByRole("link", { name: "Resumen" })).toHaveAttribute(
      "href",
      dashboardPath
    );
  });

  it("shows the cart to CLIENTE only", () => {
    const adminView = render(<Sidebar userRol={Rol.ADMIN} />);
    expect(
      adminView.queryByRole("link", { name: "Carrito" })
    ).not.toBeInTheDocument();
    adminView.unmount();

    const clienteView = render(<Sidebar userRol={Rol.CLIENTE} />);
    expect(
      clienteView.getByRole("link", { name: "Carrito" })
    ).toBeInTheDocument();
    clienteView.unmount();

    const logisticsView = render(<Sidebar userRol={Rol.LOGISTICA} />);
    expect(
      logisticsView.queryByRole("link", { name: "Carrito" })
    ).not.toBeInTheDocument();
    expect(
      logisticsView.queryByRole("link", { name: "Proveedores" })
    ).not.toBeInTheDocument();
  });

  it("uses the same tokenized dark-theme styles for admin Áreas and Configuración", () => {
    const { getByRole } = render(<Sidebar userRol={Rol.ADMIN} />);
    const areaLink = getByRole("link", { name: "Áreas" });
    const settingsLink = getByRole("link", { name: "Configuración" });

    expect(areaLink.className).toBe(settingsLink.className);
    expect(areaLink.className).toContain("text-muted-foreground");
    expect(areaLink.className).toContain("hover:bg-sidebar-item-hover");
  });

  it("marks only the selected admin tab as active", () => {
    routeState.search = "?tab=areas";
    const { getByRole } = render(<Sidebar userRol={Rol.ADMIN} />);
    const areaLink = getByRole("link", { name: "Áreas" });

    expect(areaLink).toHaveAttribute("aria-current", "page");
    expect(areaLink.className).toContain("bg-sidebar-item-active");
    expect(areaLink.className).toContain("text-sidebar-item-active-text");
    expect(areaLink.className).toContain("font-semibold");
    expect(areaLink.className).toContain("hover:bg-sidebar-item-active");
    expect(areaLink.className).toContain("dark:hover:bg-sidebar-item-active");
    expect(areaLink.querySelector('[aria-hidden="true"]')).toHaveClass(
      "bg-sidebar-item-active-indicator"
    );
    expect(
      getByRole("link", { name: "Configuración" })
    ).not.toHaveAttribute("aria-current", "page");
    expect(
      getByRole("link", { name: "Resumen" })
    ).not.toHaveAttribute("aria-current", "page");
  });

  it("uses translucent surfaces for both role-specific sidebars", () => {
    const regularSidebar = render(<Sidebar userRol={Rol.CLIENTE} />);
    expect(
      regularSidebar.getByRole("button", { name: "Abrir menú del panel" }).className
    ).toContain("dark:bg-sidebar");
    expect(
      regularSidebar.getByRole("complementary", {
        name: "Navegación principal",
      }).className
    ).toContain("bg-sidebar/35");
    fireEvent.click(
      regularSidebar.getByRole("button", { name: "Abrir menú del panel" })
    );
    const regularMobileDrawer = regularSidebar.getByRole("dialog", {
      name: "Menú móvil del panel",
    });
    expect(regularMobileDrawer.className).toContain("bg-sidebar");
    expect(regularSidebar.getByRole("button", { name: "Cerrar menú del panel" })).toHaveFocus();
    regularSidebar.unmount();

    const negocioSidebar = render(<NegocioSidebar mobileOpen />);
    expect(
      negocioSidebar.getByRole("complementary", {
        name: "Navegación del panel de negocio",
      }).className
    ).toContain("bg-sidebar/35");
    expect(negocioSidebar.getByRole("dialog", { name: "Menú de negocio" }).className)
      .toContain("bg-sidebar");
  });

  it("uses the active sidebar tokens in the negocio sidebar", () => {
    routeState.pathname = "/negocio/pedidos";
    const view = render(<NegocioSidebar mobileOpen />);
    const mobileDrawer = view.getByRole("dialog", { name: "Menú de negocio" });
    const activeLink = within(mobileDrawer).getByRole("link", { name: "Pedidos" });
    const desktopActiveLink = within(
      view.getByRole("complementary", { name: "Navegación del panel de negocio" })
    ).getByRole("link", { name: "Pedidos" });

    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(activeLink.className).toBe(desktopActiveLink.className);
    expect(activeLink.className).toContain("bg-sidebar-item-active");
    expect(activeLink.className).toContain("text-sidebar-item-active-text");
    expect(activeLink.className).toContain("font-semibold");
    expect(activeLink.querySelector('[aria-hidden="true"]')).toHaveClass(
      "bg-sidebar-item-active-indicator"
    );
    expect(activeLink.className).toContain("hover:bg-sidebar-item-active");
    expect(activeLink.className).toContain("active:bg-sidebar-item-active");
  });

  it("traps focus in the mobile drawer and restores focus after Escape", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    const view = render(<Sidebar userRol={Rol.ADMIN} />);
    const trigger = view.getByRole("button", { name: "Abrir menú del panel" });
    trigger.focus();
    fireEvent.click(trigger);

    const drawer = view.getByRole("dialog", { name: "Menú móvil del panel" });
    const closeButton = view.getByRole("button", { name: "Cerrar menú del panel" });
    const links = view.getAllByRole("link", { name: /.+/ }).filter((link) =>
      drawer.contains(link)
    );
    expect(closeButton).toHaveFocus();

    links.at(-1)?.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(view.queryByRole("dialog", { name: "Menú móvil del panel" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the negocio drawer on Escape and returns focus to its trigger", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    const view = render(<NegocioMobileDrawer />);
    const trigger = view.getByRole("button", { name: "Abrir menú de negocio" });
    trigger.focus();
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(view.getByRole("dialog", { name: "Menú de negocio" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(view.queryByRole("dialog", { name: "Menú de negocio" })).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("closes the mobile drawer when the viewport switches to desktop", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    const view = render(<Sidebar userRol={Rol.ADMIN} />);
    const trigger = view.getByRole("button", { name: "Abrir menú del panel" });
    fireEvent.click(trigger);
    expect(view.getByRole("dialog", { name: "Menú móvil del panel" })).toBeInTheDocument();

    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1280,
    });
    fireEvent(window, new Event("resize"));

    expect(view.queryByRole("dialog", { name: "Menú móvil del panel" })).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
