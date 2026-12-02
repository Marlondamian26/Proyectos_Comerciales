import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

describe("Correcciones solicitadas", () => {
  it("no conserva identidad argentina en la aplicación", () => {
    const files = [
      "src/components/solicitudes/SolicitudRolForm.tsx",
      "src/app/perfil/page.tsx",
      "src/components/negocio/MiNegocioForm.tsx",
      "src/app/contacto/page.tsx",
      "src/tests/negocio-panel.test.ts",
      "src/tests/new-features.test.ts",
    ];
    const identidadArgentina = ["Buenos", "La", "Plata"];
    identidadArgentina[0] = `${identidadArgentina[0]} Aires`;
    identidadArgentina[1] = `${identidadArgentina[1]} Plata`;
    for (const file of files) {
      const content = read(file);
      expect(content).not.toContain(identidadArgentina[0]);
      expect(content).not.toContain(identidadArgentina[1]);
    }
  });

  it("Reserva usa notas y el selector de servicio es buscable", () => {
    const schema = read("prisma/schema.prisma");
    const descripcionMigration = read(
      "prisma/migrations/20261201032600_add_reserva_descripcion/migration.sql"
    );
    const notasMigration = read(
      "prisma/migrations/20261202010134_add_reserva_notas/migration.sql"
    );
    const reservaPage = read("src/app/reservas/page.tsx");

    expect(schema).toMatch(/model Reserva[\s\S]*notas\s+String\?/);
    expect(descripcionMigration).not.toContain('ADD COLUMN "notas"');
    expect(notasMigration).toContain('ADD COLUMN "notas" TEXT');
    expect(reservaPage).toContain("SearchableSelect");
    expect(reservaPage).toContain('id="reserva-notas"');
    expect(reservaPage).not.toContain("list=\"servicios-list\"");
  });

  it("Catálogo reserva sin formAction y muestra previews de servicios", () => {
    const catalogo = read("src/app/catalogo/page.tsx");

    expect(catalogo).not.toContain("formAction=");
    expect(catalogo).not.toContain("formaction=");
    expect(catalogo).toContain('data-testid="servicio-card"');
  });

  it("Negocios Destacados navega por Link y Envío usa SectionBackground", () => {
    const home = read("src/app/page.tsx");

    expect(home).toContain("href={`/negocios/${negocio.id}`}");
    expect(home).toMatch(/bgEnvio[\s\S]*SectionBackground/);
  });

  it("Cloudinary tiene widget, firma y configuración remota", () => {
    const uploader = read("src/components/ui/ImageUploader.tsx");
    const sign = read("src/app/api/upload/sign/route.ts");
    const nextConfig = read("next.config.ts");
    const packageJson = read("package.json");

    expect(uploader).toContain("CldUploadWidget");
    expect(sign).toContain("api_sign_request");
    expect(nextConfig).toContain("**.cloudinary.com");
    expect(packageJson).toContain('"next-cloudinary"');
  });
});
