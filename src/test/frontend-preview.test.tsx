import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const api = vi.hoisted(() => ({ signUp: vi.fn(), upload: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signUp: api.signUp }, storage: { from: api.upload }, from: api.from },
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
import { FrontendAdmin } from "@/components/admin/FrontendAdmin";
import { registrationSchema } from "@/lib/registration";
import { getFrontendState, resetFrontend, updateFrontend } from "@/lib/frontend-store";
import { toggleSpecialty } from "@/routes/join";

afterEach(() => {
  cleanup();
  resetFrontend();
  vi.clearAllMocks();
});
describe("Frontend-only previews", () => {
  it("retains both student card images and the PDF certificate across frontend screens", () => {
    const front = new File(["front"], "front.png", { type: "image/png" });
    const back = new File(["back"], "back.png", { type: "image/png" });
    const certificate = new File(["%PDF-1.4"], "enrollment.pdf", { type: "application/pdf" });
    updateFrontend({ front, back, application: { certificate, photo: front, specialties: ["software"], experience: "University web projects", status: "pending" } });
    expect(getFrontendState().front).toBe(front);
    expect(getFrontendState().back).toBe(back);
    expect(getFrontendState().application?.certificate).toBe(certificate);
    expect(getFrontendState().application?.status).toBe("pending");
    resetFrontend();
    expect(getFrontendState().front).toBeNull();
    expect(getFrontendState().application).toBeNull();
  });
  it("prevents a fourth specialty selection", () => {
    expect(toggleSpecialty(["software", "media", "events"], "drones")).toEqual(["software", "media", "events"]);
  });
  it("changes application status locally without a database mutation", () => {
    render(<FrontendAdmin />);
    fireEvent.click(screen.getByRole("button", { name: "Review application" }));
    fireEvent.click(screen.getByRole("button", { name: /^Accept$/ }));
    expect(screen.getAllByText("Accepted").length).toBeGreaterThan(0);
    expect(api.from).not.toHaveBeenCalled();
    expect(api.signUp).not.toHaveBeenCalled();
    expect(api.upload).not.toHaveBeenCalled();
  });
  it("requires every original registration field", () => {
    const valid = {
      first_name: "Test",
      last_name: "Student",
      date_of_birth: "2003-01-01",
      major: "Computer Science",
      academic_year: "Master 1",
      interests: "AI",
      bio: "Student developer",
      email: "student@example.com",
      password: "test-password",
    };
    expect(registrationSchema.safeParse(valid).success).toBe(true);
    for (const key of Object.keys(valid))
      expect(registrationSchema.safeParse({ ...valid, [key]: "" }).success).toBe(false);
  });
});
