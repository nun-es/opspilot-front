import { BarChart3 } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardTrends } from "@/features/dashboard/types/dashboard";
import { formatDashboardDay } from "@/features/dashboard/lib/dashboard-utils";

export function DashboardTrendsChart({ data }: { data: DashboardTrends }) {
  const hasActivity = data.days.some((day) => day.createdTickets > 0 || day.resolvedTickets > 0);
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4"><div><CardTitle>Evolução dos tickets</CardTitle><CardDescription className="mt-1">Criações e resoluções são eventos independentes no período.</CardDescription></div><span className="rounded-lg bg-teal-50 dark:bg-teal-950/40 p-2 text-teal-700 dark:text-teal-300"><BarChart3 className="h-4 w-4" /></span></div>
      </CardHeader>
      <CardContent>
        {!data.days.length || !hasActivity ? (
          <div className="flex h-[290px] flex-col items-center justify-center rounded-lg border border-dashed bg-slate-50 dark:bg-slate-800 text-center"><BarChart3 className="h-8 w-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">Sem movimentação no período</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">Não houve tickets criados ou resolvidos no período selecionado.</p></div>
        ) : (
          <div className="h-[310px] w-full" aria-label="Gráfico de tickets criados e resolvidos">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.days} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tickFormatter={(day: string) => formatDashboardDay(day)} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} minTickGap={26} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip labelFormatter={(day) => formatDashboardDay(String(day), "long")} formatter={(value, name) => [Number(value).toLocaleString("pt-BR"), name === "createdTickets" ? "Criados" : "Resolvidos"]} contentStyle={{ borderRadius: 10, borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--popover))", color: "hsl(var(--popover-foreground))", boxShadow: "var(--shadow-panel)", fontSize: 12 }} />
                <Line type="monotone" dataKey="createdTickets" name="Criados" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="resolvedTickets" name="Resolvidos" stroke="hsl(var(--chart-resolved))" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-1 flex justify-center gap-5 text-xs font-semibold text-slate-500 dark:text-slate-400"><span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-primary" />Tickets criados</span><span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-[hsl(var(--chart-resolved))]" />Tickets resolvidos</span></div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
