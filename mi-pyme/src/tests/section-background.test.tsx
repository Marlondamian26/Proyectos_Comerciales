import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SectionBackground } from "@/components/home/SectionBackground";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

describe("SectionBackground", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses unique keys when the same background image is repeated", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const repeatedImage = {
      url: "https://images.example.test/background.jpg",
    };

    render(
      <SectionBackground images={[repeatedImage, repeatedImage]}>
        <p>Contenido</p>
      </SectionBackground>
    );

    expect(screen.getAllByRole("img", { hidden: true })).toHaveLength(2);
    expect(consoleError.mock.calls.flat().join(" ")).not.toContain(
      "same key"
    );
  });
});
