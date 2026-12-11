import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@/app/theme-context";
import { AppHeader } from "@/components/layout/app-header";
import { makeUser } from "@/test/factories";

vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ user: makeUser(["MANAGER"]), logout: vi.fn() }) }));

function renderAt(path: string) {
  return render(<ThemeProvider><MemoryRouter initialEntries={[path]}><AppHeader onOpenMenu={vi.fn()} /></MemoryRouter></ThemeProvider>);
}

describe("AppHeader", () => {
  it.each([
    ["/incidents", "Operação", "Central de Incidentes"],
    ["/incidents/11111111-1111-4111-8111-111111111111", "Incidentes", "Detalhes do incidente"],
  ])("names the incident page at %s", (path, section, title) => {
    renderAt(path);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`^${section}`))).toBeInTheDocument();
  });
});
