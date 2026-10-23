import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { completedOutsideSla, formatPercent } from "@/features/dashboard/lib/dashboard-utils";
import type { DashboardSla } from "@/features/dashboard/types/dashboard";
import { cn } from "@/lib/utils";

interface ComplianceBlockProps {
  title: string;
  description: string;
  completed: number;
  within: number;
  overdue: number;
  percent: number | null;
}

function ComplianceBlock({ title, description, completed, within, overdue, percent }: ComplianceBlockProps) {
  const outside = completedOutsideSla(completed, within);
  const width = percent === null ? 0 : Math.min(Math.max(percent, 0), 100);

  return (
    <section className="px-5 py-5 sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>

        <div className="sm:text-right">
          <p className="text-2xl font-bold leading-none tabular-nums tracking-tight text-foreground">
            {percent === null ? "—" : formatPercent(percent)}
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {percent === null ? "Sem dados suficientes" : `${within} de ${completed} concluídas no prazo`}
          </p>
        </div>
      </div>

      <div
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`Cumprimento de ${title}`}
        aria-valuenow={percent ?? undefined}
        aria-valuetext={percent === null ? "Sem dados suficientes" : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={cn("h-full rounded-full", width >= 70 ? "bg-primary" : "bg-amber-500")} style={{ width: `${width}%` }} />
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-border border-t border-border pt-4">
        <div className="min-w-0 pr-3">
          <strong className="block text-lg leading-none tabular-nums text-foreground">{within}</strong>
          <p className="mt-1.5 text-xs leading-tight text-muted-foreground">No prazo</p>
        </div>
        <div className="min-w-0 px-3">
          <strong className="block text-lg leading-none tabular-nums text-foreground">{outside}</strong>
          <p className="mt-1.5 text-xs leading-tight text-muted-foreground">Fora do prazo</p>
        </div>
        <div className="min-w-0 pl-3">
          <strong className="block text-lg leading-none tabular-nums text-foreground">{overdue}</strong>
          <p className="mt-1.5 text-xs leading-tight text-muted-foreground">Pendentes vencidas</p>
        </div>
      </div>
    </section>
  );
}

export function DashboardSlaCompliance({ data }: { data: DashboardSla }) {
  return (
    <Card className="h-full">
      <CardHeader className="border-b border-border pb-5">
        <CardTitle>Cumprimento de SLA</CardTitle>
        <CardDescription>Prazos cumpridos e pendências vencidas em cada etapa.</CardDescription>
      </CardHeader>
      <CardContent className="divide-y divide-border p-0">
        <ComplianceBlock
          title="Primeira resposta"
          description="Tempo até o primeiro retorno"
          completed={data.firstResponseCompleted}
          within={data.firstResponseWithinSla}
          overdue={data.firstResponseOverdue}
          percent={data.firstResponseCompliancePercent}
        />
        <ComplianceBlock
          title="Resolução"
          description="Tempo até a solução do ticket"
          completed={data.resolutionCompleted}
          within={data.resolutionWithinSla}
          overdue={data.resolutionOverdue}
          percent={data.resolutionCompliancePercent}
        />
      </CardContent>
    </Card>
  );
}
