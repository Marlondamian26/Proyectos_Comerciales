import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { SectionActionsMenu } from "@/components/ui/SectionActionsMenu";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("SectionActionsMenu", () => {
  it("opens, exposes ARIA menu items, and closes with Escape", () => {
    render(
      <SectionActionsMenu
        label="Áreas"
        items={[
          { label: "Añadir área", onClick: vi.fn() },
          { label: "Editar área", onClick: vi.fn() },
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: "Acciones de Áreas" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
