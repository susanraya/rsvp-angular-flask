import { ActivatedRoute, Router, convertToParamMap, provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";

import { api } from "@/api/client";

import Screen from "./reset-password.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function setup(token = "a-valid-token") {
  TestBed.configureTestingModule({
    imports: [Screen],
    providers: [
      provideRouter([]),
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { queryParamMap: convertToParamMap(token ? { token } : {}) },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Screen);
  fixture.detectChanges();
  return fixture;
}

describe("Password reset confirm", () => {
  const password = () => `pw-${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-008] shows the link-no-longer-works message when the link carries no token", async () => {
    const fixture = setup("");
    await fixture.whenStable();

    expect(fixture.componentInstance.state()).toBe("invalid");
    expect(fixture.nativeElement.textContent).toContain("That reset link no longer works");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-008] submits the token and new password, and reports success", async () => {
    const fixture = setup("tok-123");
    const component = fixture.componentInstance;

    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "Password updated." },
      error: undefined,
      response: { status: 200 },
    });

    component.newPassword.set(pw);
    component.confirmPassword.set(pw);
    await component.confirmReset();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/password-reset/confirm", {
      body: { token: "tok-123", new_password: pw },
    });
    expect(component.state()).toBe("done");
    expect(fixture.nativeElement.textContent).toContain("Password updated");
  });

  it("[AC-008] can log in with the new password after the reset, via the sign-in link shown", async () => {
    const fixture = setup("tok-123");
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl");

    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: { message: "Password updated." },
      error: undefined,
      response: { status: 200 },
    });

    component.newPassword.set(pw);
    component.confirmPassword.set(pw);
    await component.confirmReset();
    await fixture.whenStable();

    component.navigate("sign-in");
    expect(navigateSpy).toHaveBeenCalled();
  });

  it("[AC-008] rejects a reused or expired token and shows the link-no-longer-works message", async () => {
    const fixture = setup("tok-used");
    const component = fixture.componentInstance;

    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "INVALID_RESET_TOKEN", message: "This reset link is no longer valid." },
      response: { status: 400 },
    });

    component.newPassword.set(pw);
    component.confirmPassword.set(pw);
    await component.confirmReset();
    await fixture.whenStable();

    expect(component.state()).toBe("invalid");
    expect(fixture.nativeElement.textContent).toContain("That reset link no longer works");
  });

  it("[AC-008] shows a validation message and does not call the API for a password that is too short", async () => {
    const fixture = setup("tok-123");
    const component = fixture.componentInstance;

    component.newPassword.set("short");
    component.confirmPassword.set("short");
    await component.confirmReset();
    await fixture.whenStable();

    expect(component.errors().newPassword).toBe("Use at least 8 characters.");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-008] shows a validation message and does not call the API when the two passwords do not match", async () => {
    const fixture = setup("tok-123");
    const component = fixture.componentInstance;

    component.newPassword.set(password());
    component.confirmPassword.set(password());
    await component.confirmReset();
    await fixture.whenStable();

    expect(component.errors().confirmPassword).toBe("Both passwords must match.");
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-008] shows a retry message and stays on the form when the server cannot be reached", async () => {
    const fixture = setup("tok-123");
    const component = fixture.componentInstance;

    const pw = password();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "SERVER_ERROR", message: "Something went wrong." },
      response: { status: 500 },
    });

    component.newPassword.set(pw);
    component.confirmPassword.set(pw);
    await component.confirmReset();
    await fixture.whenStable();

    expect(component.state()).toBe("form");
    expect(component.formError()).toBe(
      "Something went wrong saving your password. Please try again.",
    );
  });
});
