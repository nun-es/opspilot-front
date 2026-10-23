import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

export interface MemberCandidate {
  id: string;
  name: string;
  email: string;
}

interface TeamMemberPickerProps {
  candidates: MemberCandidate[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  loading: boolean;
  pending: boolean;
}

const SEARCH_THRESHOLD = 8;
const MAX_SEARCH_RESULTS = 20;

function searchableText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

export function TeamMemberPicker({ candidates, selectedId, onSelect, onAdd, loading, pending }: TeamMemberPickerProps) {
  const [search, setSearch] = useState("");
  const hasSearch = candidates.length > SEARCH_THRESHOLD;
  const query = searchableText(search.trim());
  const matches = useMemo(() => {
    const sorted = [...candidates].sort((first, second) =>
      first.name.localeCompare(second.name, "pt-BR") || first.email.localeCompare(second.email, "pt-BR"),
    );
    return query
      ? sorted.filter((candidate) => searchableText(`${candidate.name} ${candidate.email}`).includes(query))
      : sorted;
  }, [candidates, query]);
  const visible = hasSearch ? matches.slice(0, query ? MAX_SEARCH_RESULTS : SEARCH_THRESHOLD) : matches;

  return (
    <div className="mt-4 space-y-2">
      {hasSearch && (
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Buscar usuário por nome ou e-mail"
            placeholder="Buscar por nome ou e-mail"
            autoComplete="off"
            value={search}
            onChange={(event) => { setSearch(event.target.value); onSelect(""); }}
            disabled={pending}
            className="pl-10"
          />
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1">
          <Select
            aria-label="Usuário disponível"
            value={selectedId}
            onChange={(event) => onSelect(event.target.value)}
            disabled={loading || !visible.length || pending}
          >
            <option value="">
              {loading ? "Carregando usuários..." : !candidates.length ? "Nenhum usuário elegível disponível" : !visible.length ? "Nenhum usuário encontrado" : "Selecione um usuário"}
            </option>
            {visible.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>{candidate.name} — {candidate.email}</option>
            ))}
          </Select>
        </div>
        <Button disabled={loading || !selectedId || pending} onClick={onAdd}>
          {pending ? <Spinner /> : <Plus className="h-4 w-4" />} Adicionar membro
        </Button>
      </div>
      {hasSearch && (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {matches.length === 0
            ? "Nenhum usuário encontrado. Tente outro nome ou e-mail."
            : visible.length < matches.length
              ? `Mostrando ${visible.length} de ${matches.length} usuários. Busque pelo nome ou e-mail para encontrar outros.`
              : `${matches.length} usuário${matches.length === 1 ? "" : "s"} encontrado${matches.length === 1 ? "" : "s"}.`}
        </p>
      )}
    </div>
  );
}
