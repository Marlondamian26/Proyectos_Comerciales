import { Suspense } from "react";
import { CloudinaryDashboard } from "@/components/admin/CloudinaryDashboard";
import { Skeleton } from "@/components/ui/Skeleton";
import { CloudinaryUsageChart } from "@/components/admin/CloudinaryUsageChart";

export const metadata = {
  title: "Cloudinary | Admin | Mi-Pyme",
  description: "Estado, uso y gestión de las imágenes de la plataforma",
};

export default function CloudinaryAdminPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Cloudinary
        </h1>
        <p className="text-muted-foreground mt-1">
          Estado, uso y gestión de las imágenes de la plataforma
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-4 md:grid-cols-12">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-64 rounded-xl col-span-8" />
            <Skeleton className="h-64 rounded-xl col-span-4" />
          </div>
        }
      >
        <CloudinaryDashboard />
      </Suspense>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4 text-foreground">
          Histórico de uso
        </h2>
        <CloudinaryUsageChart />
      </div>
    </div>
  );
}
