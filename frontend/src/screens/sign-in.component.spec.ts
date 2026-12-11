import { Router, provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";

import { api } from "@/api/client";
import { getSessionToken, clearSessionToken } from "@/lib/api";

import Screen from "./sign-in.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function setup() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Screen);
  fixture.detectChanges();
  return fixture;
}

describe("Organiser sign-in", () => {
  const password = () => `pw-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}1`;

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-004] signs the organiser in, stores the session token and navigates to the events dashboard", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl");

    const email = `organiser.${crypto.randomUUID()}@example.com`;
    const pw = password();
    const token = `session-${crypto.randomUUID()}`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { session_token: token },
      error: undefined,
      response: { status: 200 },
    });

    component.email.set(email);
    component.password.set(pw);
    await component.signIn();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/login", { body: { email, password: pw } });
    expect(getSessionToken()).toBe(token);
    expect(navigateSpy).toHaveBeenCalled();
  });

  it("[AC-009] requires a fresh login after a sign-out cleared the session", async () => {
    clearSessionToken();
    expect(getSessionToken()).toBeNull();

    const fixture = setup();
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl");

    const email = `organiser.${crypto.randomUUID()}@example.com`;
    const pw = password();
    const token = `session-${crypto.randomUUID()}`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { session_token: token },
      error: undefined,
      response: { status: 200 },
    });

    component.email.set(email);
    component.password.set(pw);
    await component.signIn();
    await fixture.whenStable();

    expect(getSessionToken()).toBe(token);
    expect(navigateSpy).toHaveBeenCalled();
  });

  it("[AC-005] shows the generic invalid email or password message and does not sign in on bad credentials", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl");

    const email = `organiser.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." },
      response: { status: 401 },
    });

    component.email.set(email);
    component.password.set(pw);
    await component.signIn();
    await fixture.whenStable();

    expect(component.formError()).toBe("Invalid email or password.");
    expect(fixture.nativeElement.textContent).toContain("Invalid email or password.");
    expect(getSessionToken()).toBeNull();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});

describe("Password reset request", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-006] sends the reset email and shows the uniform confirmation message for a registered email", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.startReset();
    await fixture.whenStable();

    const email = `organiser.${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "If that email has an account, a reset link is on its way." },
      error: undefined,
      response: { status: 200 },
    });

    component.resetEmail.set(email);
    await component.requestReset();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/password-reset/request", {
      body: { email },
    });
    expect(component.view()).toBe("reset-sent");
    expect(fixture.nativeElement.textContent).toContain("Check your inbox");
  });

  it("[AC-007] shows the same confirmation message for an email that is not registered", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.startReset();
    await fixture.whenStable();

    const email = `unknown.${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "If that email has an account, a reset link is on its way." },
      error: undefined,
      response: { status: 200 },
    });

    component.resetEmail.set(email);
    await component.requestReset();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/password-reset/request", {
      body: { email },
    });
    expect(component.view()).toBe("reset-sent");
    expect(component.sentTo()).toBe(email.toLowerCase());
    expect(fixture.nativeElement.textContent).toContain("Check your inbox");
  });

  it("[AC-007] requests and confirms through the same endpoint and view regardless of account existence", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    const registeredEmail = `registered.${crypto.randomUUID()}@example.com`;
    const unknownEmail = `unknown.${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "If that email has an account, a reset link is on its way." },
      error: undefined,
      response: { status: 200 },
    });

    component.startReset();
    await fixture.whenStable();
    component.resetEmail.set(registeredEmail);
    await component.requestReset();
    await fixture.whenStable();
    const firstView = component.view();
    const firstText = fixture.nativeElement.textContent;

    component.startReset();
    await fixture.whenStable();
    component.resetEmail.set(unknownEmail);
    await component.requestReset();
    await fixture.whenStable();

    expect(component.view()).toBe(firstView);
    expect(fixture.nativeElement.textContent).toContain("Check your inbox");
    expect(firstText).toContain("Check your inbox");
  });

  it("[AC-006] shows a validation message and does not call the API for an invalid email", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.startReset();
    await fixture.whenStable();

    component.resetEmail.set("not-an-email");
    await component.requestReset();
    await fixture.whenStable();

    expect(component.errors().resetEmail).toBe("That email is missing an @ or a domain.");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-006] shows an error and stays on the form when the request cannot be sent", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.startReset();
    await fixture.whenStable();

    const email = `organiser.${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "SERVER_ERROR", message: "Something went wrong." },
      response: { status: 500 },
    });

    component.resetEmail.set(email);
    await component.requestReset();
    await fixture.whenStable();

    expect(component.view()).toBe("reset-request");
    expect(component.formError()).toBe(
      "Something went wrong sending the reset link. Please try again.",
    );
  });
});

describe("No-payment assurance", () => {
  const password = () => `pw-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}1`;
  const forbidden =
    /(?<!no )(?:charge|payment|credit card|subscription|checkout|price)|(?<!no )(?:billing|paid tier)|upgrade/i;

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text on the sign-in tab", async () => {
    const fixture = setup();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text on the sign-up tab", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text after signing up successfully", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    const email = `new.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: { organiser_id: "org-1", email, session_token: "tok-1", message: "Account created." },
      error: undefined,
      response: { status: 201 },
    });

    component.newEmail.set(email);
    component.newPassword.set(pw);
    await component.signUp();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });
});

describe("Organiser sign-up", () => {
  const password = () => `pw-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}1`;

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-001] creates the account and signs the organiser in when the API returns a session token", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    const email = `new.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: { organiser_id: "org-1", email, session_token: "tok-1", message: "Account created." },
      error: undefined,
      response: { status: 201 },
    });

    component.newEmail.set(email);
    component.newPassword.set(pw);
    await component.signUp();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/signup", { body: { email, password: pw } });
    expect(component.view()).toBe("created");
    expect(component.createdEmail()).toBe(email.toLowerCase());
    expect(fixture.nativeElement.textContent).toContain("Account created");
  });

  it("[AC-001] directs the organiser to sign in when the API creates the account without a session", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    const email = `new.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        organiser_id: "org-2",
        email,
        session_token: null,
        message: "Account created. Please sign in.",
      },
      error: undefined,
      response: { status: 201 },
    });

    component.newEmail.set(email);
    component.newPassword.set(pw);
    await component.signUp();
    await fixture.whenStable();

    expect(component.view()).toBe("auth");
    expect(component.tab()).toBe("signin");
    expect(component.email()).toBe(email);
    expect(component.formError()).toBe("Account created. Please sign in.");
  });

  it("[AC-002] shows the already-registered message and does not create a duplicate account", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    const email = `taken.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "EMAIL_TAKEN", message: "That email is already registered." },
      response: { status: 409 },
    });

    component.newEmail.set(email);
    component.newPassword.set(pw);
    await component.signUp();
    await fixture.whenStable();

    expect(component.errors().newEmail).toBe("That email is already registered.");
    expect(component.duplicateEmail()).toBe(email.toLowerCase());
    expect(fixture.nativeElement.textContent).toContain("That email is already registered.");
    expect(api.POST).toHaveBeenCalledTimes(1);
  });

  it("[AC-003] shows a validation message and does not call the API for an invalid email", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    component.newEmail.set("not-an-email");
    component.newPassword.set(password());
    await component.signUp();
    await fixture.whenStable();

    expect(component.errors().newEmail).toBe("That email is missing an @ or a domain.");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-003] shows a validation message and does not call the API for a password that is too short", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    component.newEmail.set(`weak.${crypto.randomUUID()}@example.com`);
    component.newPassword.set("short1");
    await component.signUp();
    await fixture.whenStable();

    expect(component.errors().newPassword).toBe("Use at least 10 characters.");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-003] shows the server's validation message when the API rejects a weak password", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;
    component.tab.set("signup");
    await fixture.whenStable();

    const email = `weak.${crypto.randomUUID()}@example.com`;
    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        code: "WEAK_PASSWORD",
        message: "That password does not meet the minimum requirements.",
      },
      response: { status: 422 },
    });

    component.newEmail.set(email);
    component.newPassword.set(pw);
    await component.signUp();
    await fixture.whenStable();

    expect(component.errors().newPassword).toBe(
      "That password does not meet the minimum requirements.",
    );
    expect(component.duplicateEmail()).toBe("");
  });
});
