import { describe, expect, it } from "vitest";
import { festiveMessage, festivePart, pickCraft, type Craft } from "@/lib/festive";

describe("holiday season", () => {
  it("runs through 3 January, Cairo time, and then switches itself off", () => {
    expect(festivePart(new Date("2026-12-19T21:59:59Z"))).toBeNull();
    expect(festivePart(new Date("2026-12-27T10:00:00Z"))).toBe("christmas-2026");
    expect(festivePart(new Date("2026-12-31T21:59:59Z"))).toBe("christmas-2026");
    expect(festivePart(new Date("2026-12-31T22:00:00Z"))).toBe("new-year-2027"); // midnight in Cairo
    expect(festivePart(new Date("2027-01-03T21:59:59Z"))).toBe("new-year-2027");
    expect(festivePart(new Date("2027-01-03T22:00:00Z"))).toBeNull();
    expect(festivePart(new Date("2027-12-25T10:00:00Z"))).toBeNull();
  });

  it("matches the greeting to what each person does", () => {
    expect(pickCraft({ role: "ACCOUNT_MANAGER", title: "Editor" })).toBe("account");
    expect(pickCraft({ role: "EMPLOYEE", title: "Video Editor" })).toBe("editing");
    expect(pickCraft({ role: "EMPLOYEE", title: "Graphic Designer" })).toBe("design");
    expect(pickCraft({ role: "EMPLOYEE", steps: ["Filming", "Editing", "Editing"] })).toBe("editing");
    expect(pickCraft({ role: "EMPLOYEE", departmentKey: "PERFORMANCE" })).toBe("ads");
    expect(pickCraft({ role: "EMPLOYEE" })).toBe("general");
  });

  it("greets by first name, keeps shared account names whole, and has text for every craft", () => {
    expect(festiveMessage("christmas-2026", "Maram Fahmy", "account").name).toBe("Maram");
    expect(festiveMessage("christmas-2026", "Production Team", "production_lead").name).toBe("Production Team");
    const crafts: Craft[] = ["admin", "account", "performance_lead", "production_lead", "social", "external", "writing", "filming", "editing", "design", "ads", "general"];
    for (const part of ["christmas-2026", "new-year-2027"] as const) for (const c of crafts) {
      const m = festiveMessage(part, "X", c);
      expect(m.body.length).toBeGreaterThan(30);
      expect(m.wish.length).toBeGreaterThan(10);
    }
  });
});
