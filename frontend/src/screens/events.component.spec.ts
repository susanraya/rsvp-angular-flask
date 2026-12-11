import { Router, provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";

import { api } from "@/api/client";
import { getSessionToken, setSessionToken, clearSessionToken } from "@/lib/api";

import Screen from "./events.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function setupWithGuardSpy() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const router = TestBed.inject(Router);
  const navigateSpy = vi.spyOn(router, "navigateByUrl");
  const fixture = TestBed.createComponent(Screen);
  fixture.detectChanges();
  return { fixture, navigateSpy };
}

describe("My events: session guard", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-010] redirects to sign-in when there is no session at all", () => {
    const { navigateSpy } = setupWithGuardSpy();
    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
  });

  it("[AC-010] redirects to sign-in when the stored session has already expired", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);
    window.localStorage.setItem("session_expires_at", String(Date.now() - 1000));

    const { navigateSpy } = setupWithGuardSpy();

    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-010] does not redirect when a valid session is present", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);

    const { navigateSpy } = setupWithGuardSpy();

    expect(navigateSpy).not.toHaveBeenCalled();
  });
});

describe("No-payment assurance", () => {
  const forbidden =
    /(?<!no )(?:charge|payment|credit card|subscription|checkout|price)|(?<!no )(?:billing|paid tier)|upgrade/i;

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text on the my events dashboard", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);

    const { fixture } = setupWithGuardSpy();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text when the create-event form is open", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);

    const { fixture } = setupWithGuardSpy();
    const component = fixture.componentInstance;
    component.toggleForm();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });
});

describe("My events: sign out", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-009] calls the logout endpoint, clears the session and returns to sign-in", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "Signed out." },
      error: undefined,
      response: { status: 200 },
    });

    const { fixture, navigateSpy } = setupWithGuardSpy();
    const component = fixture.componentInstance;

    await component.confirmSignOut();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/logout");
    expect(getSessionToken()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
    expect(component.signOutOpen()).toBe(false);
  });

  it("[AC-009] still ends the local session and returns to sign-in when the server call fails", async () => {
    setSessionToken(`session-${crypto.randomUUID()}`);
    vi.mocked(api.POST).mockRejectedValue(new Error("network down"));

    const { fixture, navigateSpy } = setupWithGuardSpy();
    const component = fixture.componentInstance;

    await component.confirmSignOut();
    await fixture.whenStable();

    expect(getSessionToken()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
  });
});
