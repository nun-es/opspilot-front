import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { NotificationBell } from "./notification-bell";

const mark = vi.fn().mockResolvedValue(undefined);
vi.mock("./use-notifications", () => ({
  useNotifications: () => ({ data: { content: [{ id: "n1", title: "Ticket atribuído", body: "Um ticket requer sua atenção.", resourceType: "TICKET", resourceId: "ticket-1", readAt: null, createdAt: "2026-10-26T12:00:00Z" }] } }),
  useUnreadCount: () => ({ data: 1 }),
  useMarkRead: () => ({ mutateAsync: mark }),
  useMarkAllRead: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe("NotificationBell", () => {
  it("shows unread count and recent notifications", async () => {
    render(<MemoryRouter><NotificationBell /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: /1 notificações não lidas/i }));
    expect(screen.getByText("Ticket atribuído")).toBeInTheDocument();
    expect(screen.getByText("Um ticket requer sua atenção.")).toBeInTheDocument();
  });
});
