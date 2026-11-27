import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { DemoBanner } from "@/components/ui/DemoBanner";

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-navy-950">
      <DemoBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
