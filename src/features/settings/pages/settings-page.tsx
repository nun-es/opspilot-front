import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useTheme, type Theme } from "@/app/theme-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { NotificationSettings } from "@/features/notifications/notification-settings";

const themeOptions: { id: Theme; name: string; description: string; background: string; surface: string; accent: string; foreground: string }[] = [
  { id: "dark", name: "Escuro", description: "Visual atual com detalhes em verde.", background: "#17262b", surface: "#213239", accent: "#20c5aa", foreground: "#eff5f4" },
  { id: "light", name: "Claro", description: "Superfícies claras e detalhes em verde.", background: "#f3f6f6", surface: "#ffffff", accent: "#0e8b7e", foreground: "#1b2d35" },
  { id: "mono", name: "Preto e branco", description: "Tema escuro sem cores de destaque.", background: "#0d0d0d", surface: "#171717", accent: "#e8e8e8", foreground: "#f5f5f5" },
  { id: "ocean", name: "Azul noturno", description: "Tema escuro com detalhes em azul.", background: "#0d1b36", surface: "#182c4b", accent: "#72b8fa", foreground: "#eff5ff" },
];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">Sua experiência</p>
          <div className="page-title-row"><h2 className="page-title">Configurações</h2><PageInfoPopover {...pageInfo.settings} /></div>
          <p className="page-description">Escolha as cores do OpsPilot. A mudança é aplicada na hora e salva neste navegador.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aparência</CardTitle>
          <CardDescription>Selecione um tema para a interface.</CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="sr-only">Tema da interface</legend>
            {themeOptions.map((option) => (
              <label
                key={option.id}
                className={cn(
                  "relative block cursor-pointer overflow-hidden rounded-2xl border-2 bg-card transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                  theme === option.id ? "border-primary" : "border-border hover:border-muted-foreground/60",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={option.id}
                  checked={theme === option.id}
                  onChange={() => setTheme(option.id)}
                  className="sr-only"
                />
                <div className="flex h-28 items-center justify-center gap-3 p-5" style={{ backgroundColor: option.background }}>
                  <span className="h-16 w-10 rounded-lg opacity-80" style={{ backgroundColor: option.surface }} />
                  <span className="flex h-16 w-32 flex-col gap-2 rounded-lg p-3" style={{ backgroundColor: option.surface }}>
                    <span className="h-2 w-16 rounded-full" style={{ backgroundColor: option.foreground }} />
                    <span className="h-2 w-24 rounded-full opacity-40" style={{ backgroundColor: option.foreground }} />
                    <span className="mt-auto h-2 w-12 rounded-full" style={{ backgroundColor: option.accent }} />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-bold text-foreground">{option.name}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{option.description}</p>
                  </div>
                  <span aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0 rounded-full border-2", theme === option.id ? "border-primary bg-primary shadow-[inset_0_0_0_3px_hsl(var(--card))]" : "border-muted-foreground/60")} />
                </div>
              </label>
            ))}
          </fieldset>
          <p className="mt-5 text-xs text-muted-foreground" role="status">
            Tema selecionado: {themeOptions.find((option) => option.id === theme)?.name}.
          </p>
        </CardContent>
      </Card>
      <NotificationSettings />
    </div>
  );
}
