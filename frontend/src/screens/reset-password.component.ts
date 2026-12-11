// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";

import { api } from "@/api/client";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";

const template = `
<style>
  @keyframes rsvpRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  .rsvp-rise { animation: rsvpRise 450ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  @media (prefers-reduced-motion: reduce) { .rsvp-rise { animation: none; } }
</style>

<div class="min-h-screen w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <main class="mx-auto flex min-h-screen w-full max-w-[520px] flex-col justify-center px-[22px] py-[58px]">

    <div uiCard class="w-full rounded-[50px] border p-[22px]" [style.border-color]="tint(brand.primaryColor, 0.16)" [style.background-color]="tint(brand.primaryColor, 0.05)">

      @if (state() === 'invalid') {
        <div class="rsvp-rise">
          <ui-icon name="AlertCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
          <h1 id="reset-heading" class="mt-[11px] text-[21px] font-semibold">That reset link no longer works</h1>
          <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">It has already been used, or it has expired. Your password has not changed. Ask for a fresh link from the sign-in page.</p>
          <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="navigate('sign-in')">Back to sign in</button>
        </div>
      }

      @if (state() === 'form' || state() === 'submitting') {
        <form class="rsvp-rise" novalidate (ngSubmit)="confirmReset()">
          <h1 id="reset-heading" class="text-[21px] font-semibold">Set a new password</h1>
          <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">Choose a new password for your account.</p>

          @if (formError()) {
            <div class="rsvp-rise mt-[14px] flex items-start gap-[11px] rounded-[22px] border px-[14px] py-[11px]" role="alert" [style.border-color]="brand.accentColor" [style.background-color]="tint(brand.accentColor, 0.18)">
              <ui-icon name="AlertCircle" class="mt-[6px] h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <p class="text-[13px] leading-[1.5]">{{ formError() }}</p>
            </div>
          }

          <div class="mt-[14px]">
            <label uiLabel for="new-password" class="block text-[13px] font-semibold">New password</label>
            <p class="mt-[6px] text-[12px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">At least 8 characters.</p>
            <input uiInput id="new-password" name="newPassword" type="password" autocomplete="new-password" [(ngModel)]="newPassword"
              class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              [style.border-color]="errors().newPassword ? brand.accentColor : tint(brand.primaryColor, 0.22)"
              [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
              [attr.aria-invalid]="errors().newPassword ? 'true' : null"
              [attr.aria-describedby]="errors().newPassword ? 'new-password-error' : null" />
            @if (errors().newPassword) {
              <p id="new-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().newPassword }}</p>
            }
          </div>

          <div class="mt-[14px]">
            <label uiLabel for="confirm-password" class="block text-[13px] font-semibold">Repeat new password</label>
            <input uiInput id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" [(ngModel)]="confirmPassword"
              class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              [style.border-color]="errors().confirmPassword ? brand.accentColor : tint(brand.primaryColor, 0.22)"
              [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
              [attr.aria-invalid]="errors().confirmPassword ? 'true' : null"
              [attr.aria-describedby]="errors().confirmPassword ? 'confirm-password-error' : null" />
            @if (errors().confirmPassword) {
              <p id="confirm-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().confirmPassword }}</p>
            }
          </div>

          <button uiButton type="submit" [disabled]="state() === 'submitting'" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold transition-opacity duration-[450ms] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">{{ state() === 'submitting' ? 'Saving...' : 'Save new password' }}</button>
        </form>
      }

      @if (state() === 'done') {
        <div class="rsvp-rise">
          <ui-icon name="CheckCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
          <h1 id="reset-heading" class="mt-[11px] text-[21px] font-semibold">Password updated</h1>
          <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">The old link will not work again. Sign in with your new password to reach your events.</p>
          <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="navigate('sign-in')">Sign in</button>
        </div>
      }

      <p class="sr-only" aria-live="polite">{{ liveStatus() }}</p>
    </div>
  </main>
</div>
`;

@Component({
  selector: "app-reset-password-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  route = inject(ActivatedRoute);

  token = signal("");
  state = signal("form");
  newPassword = signal("");
  confirmPassword = signal("");
  errors = signal({});
  formError = signal("");

  constructor() {
    super();
    const value = this.route.snapshot.queryParamMap.get("token") || "";
    this.token.set(value);
    if (!value) this.state.set("invalid");
  }

  liveStatus() {
    if (this.state() === "submitting") return "Working on it.";
    if (this.state() === "done") return "Password updated.";
    if (this.state() === "invalid") return "That reset link no longer works.";
    if (this.formError()) return this.formError();
    return "";
  }

  tint(hex, alpha) {
    const h = String(hex || "").replace("#", "");
    const full = h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h;
    const n = parseInt(full, 16);
    if (isNaN(n)) return "transparent";
    return (
      "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")"
    );
  }

  async confirmReset() {
    const e = {};
    const pw = this.newPassword();
    if (pw.length < 8) e.newPassword = "Use at least 8 characters.";
    if (this.confirmPassword() !== pw) e.confirmPassword = "Both passwords must match.";
    this.errors.set(e);
    this.formError.set("");
    if (Object.keys(e).length) return;
    this.state.set("submitting");
    try {
      const { error, response } = await api.POST("/auth/password-reset/confirm", {
        body: { token: this.token(), new_password: pw },
      });
      if (error) {
        if (response && (response.status === 400 || response.status === 422)) {
          this.state.set("invalid");
        } else {
          this.state.set("form");
          this.formError.set("Something went wrong saving your password. Please try again.");
        }
        return;
      }
      this.newPassword.set("");
      this.confirmPassword.set("");
      this.state.set("done");
    } catch {
      this.state.set("form");
      this.formError.set("Something went wrong saving your password. Please try again.");
    }
  }
}
