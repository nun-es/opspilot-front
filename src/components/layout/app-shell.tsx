import { useState } from "react";
import { Outlet } from "react-router-dom";

import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-canvas min-h-screen">
      <a href="#app-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-card focus:p-3">Pular para o conteúdo</a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block"><Sidebar /></aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent className="border-0 p-0">
          <SheetTitle className="sr-only">Navegação do OpsPilot</SheetTitle>
          <SheetDescription className="sr-only">Acesse as áreas disponíveis na plataforma.</SheetDescription>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="lg:pl-[264px]">
        <AppHeader onOpenMenu={() => setMobileOpen(true)} />
        <main id="app-content" className="app-main min-w-0 px-4 py-6 sm:px-6 sm:py-8 xl:px-10 xl:py-10"><Outlet /></main>
      </div>
    </div>
  );
}
