// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<style>
  @keyframes rsvpRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  .rsvp-rise { animation: rsvpRise 450ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  @media (prefers-reduced-motion: reduce) { .rsvp-rise { animation: none; } }
</style>

<div class="min-h-screen w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">

  <header class="flex flex-wrap items-center justify-between gap-[14px] border-b px-[22px] py-[14px]" [style.border-color]="tint(brand.primaryColor, 0.14)">
    <p class="text-[15px] font-semibold tracking-tight">rsvp angular flask</p>
    <nav class="flex items-center gap-[6px]" aria-label="Guest links">
      <button uiButton variant="ghost" size="sm" class="min-h-[44px] rounded-full px-[14px] text-[13px] transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="navigate('public-event-rsvp')">See a public RSVP page</button>
      <button uiButton variant="ghost" size="sm" class="min-h-[44px] rounded-full px-[14px] text-[13px] transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="navigate('rsvp-cancel')">Cancel my RSVP</button>
    </nav>
  </header>

  <main class="mx-auto w-full max-w-[1160px] px-[22px] pb-[58px]">

    <section class="max-w-[640px] pt-[58px] pb-[22px]">
      <h1 class="text-[28px] font-semibold leading-[1.15]">Sign in and open your door list</h1>
      <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">One event, one public link, one running count. Free to use, with no card details asked for at any point.</p>
    </section>

    <div class="grid grid-cols-1 gap-[22px] lg:grid-cols-12">

      <!-- Auth card -->
      <section class="lg:col-span-5" aria-labelledby="auth-heading">
        <div uiCard class="w-full max-w-[378px] rounded-[50px] border p-[22px]" [style.border-color]="tint(brand.primaryColor, 0.16)" [style.background-color]="tint(brand.primaryColor, 0.05)">

          @if (sessionNotice() && view() === 'auth') {
            <div class="rsvp-rise mb-[14px] flex items-start gap-[11px] rounded-[22px] border px-[14px] py-[11px]" [style.border-color]="tint(brand.primaryColor, 0.18)">
              <ui-icon name="Clock" class="mt-[6px] h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <div class="min-w-0">
                <p class="text-[13px] leading-[1.5]">Your last session expired after 30 minutes of inactivity. Nothing was lost. Sign in to carry on.</p>
              </div>
              <button uiButton variant="ghost" size="sm" class="h-[32px] w-[32px] shrink-0 rounded-full p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" aria-label="Dismiss session notice" (click)="sessionNotice.set(false)">
                <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon>
              </button>
            </div>
          }

          @if (view() === 'auth') {
            <ui-tabs [tabs]="tabs" [(value)]="tab"></ui-tabs>

            @if (tab() === 'signin') {
              <form class="rsvp-rise" novalidate (ngSubmit)="signIn()">
                <h2 id="auth-heading" class="mt-[22px] text-[21px] font-semibold">Sign in to your events</h2>
                <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">You will land back on the events you own.</p>

                @if (formError()) {
                  <div class="rsvp-rise mt-[14px] flex items-start gap-[11px] rounded-[22px] border px-[14px] py-[11px]" role="alert" [style.border-color]="brand.accentColor" [style.background-color]="tint(brand.accentColor, 0.18)">
                    <ui-icon name="AlertCircle" class="mt-[6px] h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
                    <p class="text-[13px] leading-[1.5]">{{ formError() }}</p>
                  </div>
                }

                <div class="mt-[14px]">
                  <label uiLabel for="signin-email" class="block text-[13px] font-semibold">Email</label>
                  <input uiInput id="signin-email" name="signinEmail" type="email" autocomplete="email" [(ngModel)]="email"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().email ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().email ? 'true' : null"
                    [attr.aria-describedby]="errors().email ? 'signin-email-error' : null" />
                  @if (errors().email) {
                    <p id="signin-email-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().email }}</p>
                  }
                </div>

                <div class="mt-[14px]">
                  <div class="flex items-center justify-between gap-[11px]">
                    <label uiLabel for="signin-password" class="text-[13px] font-semibold">Password</label>
                    <button uiButton variant="ghost" size="sm" type="button" class="min-h-[44px] rounded-full px-[11px] text-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="showPassword.set(!showPassword())">{{ showPassword() ? 'Hide' : 'Show' }}</button>
                  </div>
                  <input uiInput id="signin-password" name="signinPassword" [type]="showPassword() ? 'text' : 'password'" autocomplete="current-password" [(ngModel)]="password"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().password ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().password ? 'true' : null"
                    [attr.aria-describedby]="errors().password ? 'signin-password-error' : null" />
                  @if (errors().password) {
                    <p id="signin-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().password }}</p>
                  }
                </div>

                <div class="mt-[14px] flex items-center gap-[11px]">
                  <input uiCheckbox id="keep-signed-in" name="keepSignedIn" type="checkbox" [(ngModel)]="keepSignedIn" class="h-[18px] w-[18px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.accent-color]="brand.accentColor" [style.outline-color]="brand.primaryColor" />
                  <label uiLabel for="keep-signed-in" class="text-[13px]" [style.color]="tint(brand.primaryColor, 0.78)">Keep me signed in on this device for 7 days</label>
                </div>

                <button uiButton type="submit" [disabled]="submitting()"
                  class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold transition-opacity duration-[450ms] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                  {{ submitting() ? 'Signing you in...' : 'Sign in' }}
                </button>

                <button uiButton variant="ghost" type="button" class="mt-[6px] h-[44px] w-full rounded-full text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="startReset()">Forgot your password?</button>
              </form>
            } @else {
              <form class="rsvp-rise" novalidate (ngSubmit)="signUp()">
                <h2 id="auth-heading" class="mt-[22px] text-[21px] font-semibold">Create an organiser account</h2>
                <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">Only you can see the events and guests you create.</p>

                <div class="mt-[14px]">
                  <label uiLabel for="signup-email" class="block text-[13px] font-semibold">Email</label>
                  <p class="mt-[6px] text-[12px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">Guest confirmations are sent from this address.</p>
                  <input uiInput id="signup-email" name="signupEmail" type="email" autocomplete="email" [(ngModel)]="newEmail"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().newEmail ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().newEmail ? 'true' : null"
                    [attr.aria-describedby]="errors().newEmail ? 'signup-email-error' : null" />
                  @if (errors().newEmail) {
                    <p id="signup-email-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().newEmail }}</p>
                  }
                  @if (duplicateEmail()) {
                    <button uiButton variant="ghost" type="button" class="mt-[6px] h-[44px] rounded-full px-[14px] text-[13px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="goSignIn(duplicateEmail())">Sign in with {{ duplicateEmail() }}</button>
                  }
                </div>

                <div class="mt-[14px]">
                  <div class="flex items-center justify-between gap-[11px]">
                    <label uiLabel for="signup-password" class="text-[13px] font-semibold">Password</label>
                    <button uiButton variant="ghost" size="sm" type="button" class="min-h-[44px] rounded-full px-[11px] text-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="showPassword.set(!showPassword())">{{ showPassword() ? 'Hide' : 'Show' }}</button>
                  </div>
                  <p class="mt-[6px] text-[12px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">At least 10 characters, including one number.</p>
                  <input uiInput id="signup-password" name="signupPassword" [type]="showPassword() ? 'text' : 'password'" autocomplete="new-password" [(ngModel)]="newPassword"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().newPassword ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().newPassword ? 'true' : null"
                    [attr.aria-describedby]="errors().newPassword ? 'signup-password-error' : null" />
                  @if (errors().newPassword) {
                    <p id="signup-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().newPassword }}</p>
                  }
                </div>

                <button uiButton type="submit" [disabled]="submitting()"
                  class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold transition-opacity duration-[450ms] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                  {{ submitting() ? 'Creating your account...' : 'Create my account' }}
                </button>
              </form>
            }
          }

          @if (view() === 'reset-request') {
            <form class="rsvp-rise" novalidate (ngSubmit)="requestReset()">
              <h2 id="auth-heading" class="text-[21px] font-semibold">Reset your password</h2>
              <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">We will email a link that works once and expires in 30 minutes.</p>
              <div class="mt-[14px]">
                <label uiLabel for="reset-email" class="block text-[13px] font-semibold">Email</label>
                <input uiInput id="reset-email" name="resetEmail" type="email" autocomplete="email" [(ngModel)]="resetEmail"
                  class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  [style.border-color]="errors().resetEmail ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                  [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                  [attr.aria-invalid]="errors().resetEmail ? 'true' : null"
                  [attr.aria-describedby]="errors().resetEmail ? 'reset-email-error' : null" />
                @if (errors().resetEmail) {
                  <p id="reset-email-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().resetEmail }}</p>
                }
              </div>
              <button uiButton type="submit" [disabled]="submitting()" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold transition-opacity duration-[450ms] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">{{ submitting() ? 'Sending the link...' : 'Email me a reset link' }}</button>
              <button uiButton variant="ghost" type="button" class="mt-[6px] h-[44px] w-full rounded-full text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="goSignIn(email())">Back to sign in</button>
            </form>
          }

          @if (view() === 'reset-sent') {
            <div class="rsvp-rise">
              <ui-icon name="CheckCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <h2 id="auth-heading" class="mt-[11px] text-[21px] font-semibold">Check your inbox</h2>
              <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">If {{ sentTo() }} has an account, a reset link is on its way. It works once and expires in 30 minutes. Look in spam if it has not arrived in a few minutes.</p>
              <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="openResetLink()">I have the link, set a new password</button>
              <button uiButton variant="ghost" type="button" class="mt-[6px] h-[44px] w-full rounded-full text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="goSignIn(sentTo())">Back to sign in</button>
            </div>
          }

          @if (view() === 'reset-confirm') {
            @if (linkExpired()) {
              <div class="rsvp-rise">
                <ui-icon name="AlertCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
                <h2 id="auth-heading" class="mt-[11px] text-[21px] font-semibold">That reset link no longer works</h2>
                <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">Reset links last 30 minutes and can only be used once. Your password has not changed. Ask for a fresh link and we will send it to {{ sentTo() }}.</p>
                <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="startReset()">Email me a new link</button>
              </div>
            } @else {
              <form class="rsvp-rise" novalidate (ngSubmit)="confirmReset()">
                <h2 id="auth-heading" class="text-[21px] font-semibold">Set a new password</h2>
                <p class="mt-[6px] flex items-center gap-[6px] text-[13px]" [style.color]="tint(brand.primaryColor, 0.72)"><ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>Link valid for another 23 minutes.</p>
                <div class="mt-[14px]">
                  <label uiLabel for="new-password" class="block text-[13px] font-semibold">New password</label>
                  <p class="mt-[6px] text-[12px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">At least 10 characters, including one number.</p>
                  <input uiInput id="new-password" name="resetPassword" type="password" autocomplete="new-password" [(ngModel)]="resetPassword"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().resetPassword ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().resetPassword ? 'true' : null"
                    [attr.aria-describedby]="errors().resetPassword ? 'new-password-error' : null" />
                  @if (errors().resetPassword) {
                    <p id="new-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().resetPassword }}</p>
                  }
                </div>
                <div class="mt-[14px]">
                  <label uiLabel for="confirm-password" class="block text-[13px] font-semibold">Repeat new password</label>
                  <input uiInput id="confirm-password" name="resetConfirm" type="password" autocomplete="new-password" [(ngModel)]="resetConfirm"
                    class="mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    [style.border-color]="errors().resetConfirm ? brand.accentColor : tint(brand.primaryColor, 0.22)"
                    [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor"
                    [attr.aria-invalid]="errors().resetConfirm ? 'true' : null"
                    [attr.aria-describedby]="errors().resetConfirm ? 'confirm-password-error' : null" />
                  @if (errors().resetConfirm) {
                    <p id="confirm-password-error" class="mt-[6px] flex items-start gap-[6px] text-[13px]"><ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>{{ errors().resetConfirm }}</p>
                  }
                </div>
                <button uiButton type="submit" [disabled]="submitting()" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold transition-opacity duration-[450ms] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">{{ submitting() ? 'Saving...' : 'Save new password' }}</button>
                <button uiButton variant="ghost" type="button" class="mt-[6px] h-[44px] w-full rounded-full text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="tint(brand.primaryColor, 0.78)" [style.outline-color]="brand.primaryColor" (click)="linkExpired.set(true)">Link not working?</button>
              </form>
            }
          }

          @if (view() === 'created') {
            <div class="rsvp-rise">
              <ui-icon name="CheckCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <h2 id="auth-heading" class="mt-[11px] text-[21px] font-semibold">Account created</h2>
              <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">You are signed in as {{ createdEmail() }}. Next: an event name, a date, a place and how many guests fit.</p>
              <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="navigate('events')">Go to my events</button>
            </div>
          }

          @if (view() === 'reset-done') {
            <div class="rsvp-rise">
              <ui-icon name="CheckCircle" class="h-6 w-6" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <h2 id="auth-heading" class="mt-[11px] text-[21px] font-semibold">Password updated</h2>
              <p class="mt-[11px] text-[15px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.82)">The old link will not work again. Sign in with your new password to reach your events.</p>
              <button uiButton type="button" class="mt-[22px] h-[52px] w-full rounded-full text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="goSignIn(sentTo())">Sign in</button>
            </div>
          }

          <hr uiSeparator class="my-[14px] border-0 border-t" [style.border-color]="tint(brand.primaryColor, 0.14)" />
          <p class="text-[12px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">{{ sessionLine() }} Free to use: no billing details, no paid tiers.</p>
          <p class="sr-only" aria-live="polite">{{ liveStatus() }}</p>
        </div>
      </section>

      <!-- Open invitations -->
      <section class="lg:col-span-7" aria-labelledby="lineup-heading">
        <div uiCard class="rounded-[50px] border p-[22px]" [style.border-color]="tint(brand.primaryColor, 0.16)">
          <div class="flex flex-wrap items-end justify-between gap-[14px]">
            <div>
              <h2 id="lineup-heading" class="text-[21px] font-semibold">Open invitations this week</h2>
              <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">Public pages organisers chose to list. Guests RSVP without an account.</p>
            </div>
            <div class="w-full max-w-[260px]">
              <label uiLabel for="lineup-search" class="block text-[12px] font-semibold">Search events and places</label>
              <input uiInput id="lineup-search" name="lineupSearch" type="search" [(ngModel)]="query"
                class="mt-[6px] h-[44px] w-full rounded-[50px] border bg-transparent px-[22px] text-[13px] outline-none transition-colors duration-[450ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                [style.border-color]="tint(brand.primaryColor, 0.22)" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" />
            </div>
          </div>

          <ul role="list" class="mt-[14px]">
            @for (ev of shown(); track ev.id) {
              <li class="rsvp-rise border-t py-[14px] first:border-t-0" [style.border-color]="tint(brand.primaryColor, 0.12)">
                <div class="flex items-start justify-between gap-[14px]">
                  <div class="min-w-0">
                    <h3 class="text-[15px] font-semibold">{{ ev.name }}</h3>
                    <p class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="tint(brand.primaryColor, 0.72)">{{ ev.when }}, {{ ev.place }}</p>
                  </div>
                  <span uiBadge class="flex shrink-0 items-center gap-[6px] rounded-full border px-[11px] py-[6px] text-[12px] font-semibold"
                    [style.border-color]="ev.status === 'open' ? brand.accentColor : tint(brand.primaryColor, 0.3)"
                    [style.background-color]="ev.status === 'open' ? tint(brand.accentColor, 0.2) : tint(brand.primaryColor, 0.08)"
                    [style.color]="brand.primaryColor">
                    <ui-icon [name]="ev.icon" class="h-3 w-3" aria-hidden="true"></ui-icon>{{ ev.statusLabel }}
                  </span>
                </div>
                <div class="mt-[11px] flex items-center gap-[12px]">
                  <div class="h-[6px] flex-1 overflow-hidden rounded-full" [style.background-color]="tint(brand.primaryColor, 0.12)">
                    <div class="h-full rounded-full transition-[width] duration-700" [style.width.%]="pct(ev)" [style.background-color]="ev.status === 'cancelled' ? tint(brand.primaryColor, 0.3) : brand.accentColor"></div>
                  </div>
                  <p class="shrink-0 text-[13px] tabular-nums" [style.color]="tint(brand.primaryColor, 0.72)" style="font-variant-numeric: tabular-nums;">{{ ev.going }}/{{ ev.max }} going</p>
                </div>
              </li>
            } @empty {
              <li class="py-[22px]">
                <ui-empty title="Nothing matches that search" description="Try an event name like Vinyl, or a place like Rotterdam.">
                  <button uiButton variant="secondary" type="button" class="h-[44px] rounded-full px-[22px] text-[13px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="tint(brand.primaryColor, 0.12)" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="query.set('')">Clear the search</button>
                </ui-empty>
              </li>
            }
          </ul>

          <hr uiSeparator class="my-[14px] border-0 border-t" [style.border-color]="tint(brand.primaryColor, 0.14)" />
          <button uiButton variant="ghost" type="button" class="flex h-[44px] items-center gap-[6px] rounded-full px-[14px] text-[13px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="navigate('public-event-rsvp')">
            Open a public RSVP page<ui-icon name="ChevronRight" class="h-4 w-4" aria-hidden="true"></ui-icon>
          </button>
        </div>
      </section>
    </div>
  </main>
</div>
`;

@Component({
  selector: "app-sign-in-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  tabs = [
    { value: "signin", label: "Sign in" },
    { value: "signup", label: "Create account" },
  ];
  tab = signal("signin");
  view = signal("auth");

  email = signal("noor.haddad@tramlines.co.uk");
  password = signal("");
  keepSignedIn = signal(false);
  newEmail = signal("");
  newPassword = signal("");
  resetEmail = signal("");
  resetPassword = signal("");
  resetConfirm = signal("");

  errors = signal({});
  formError = signal("");
  duplicateEmail = signal("");
  submitting = signal(false);
  showPassword = signal(false);
  sessionNotice = signal(true);
  linkExpired = signal(false);
  createdEmail = signal("");
  sentTo = signal("");
  query = signal("");

  registered = signal([
    "noor.haddad@tramlines.co.uk",
    "ivo.petrov@kesselhaus.de",
    "lena.marsh@dock9.nl",
  ]);

  events = [
    {
      id: "ev-412",
      name: "Tramlines Warm-Up Social",
      when: "Thu 18 Dec, 19:30",
      place: "The Leadmill, Sheffield",
      going: 48,
      max: 60,
      status: "open",
      statusLabel: "RSVPs open",
      icon: "Check",
    },
    {
      id: "ev-409",
      name: "Kesselhaus Winter Session",
      when: "Fri 19 Dec, 21:00",
      place: "Kesselhaus, Berlin",
      going: 120,
      max: 120,
      status: "full",
      statusLabel: "Full",
      icon: "Users",
    },
    {
      id: "ev-418",
      name: "Harbour Lights Supper Club",
      when: "Sat 20 Dec, 18:00",
      place: "Dock 9, Rotterdam",
      going: 36,
      max: 40,
      status: "open",
      statusLabel: "RSVPs open",
      icon: "Check",
    },
    {
      id: "ev-421",
      name: "Sunday Vinyl Club",
      when: "Sun 21 Dec, 14:00",
      place: "Cafe Ruiz, Lisbon",
      going: 9,
      max: 35,
      status: "open",
      statusLabel: "RSVPs open",
      icon: "Check",
    },
    {
      id: "ev-399",
      name: "Choir Rehearsal Open Night",
      when: "Mon 22 Dec, 18:45",
      place: "St Annes Hall, Sheffield",
      going: 16,
      max: 25,
      status: "open",
      statusLabel: "RSVPs open",
      icon: "Check",
    },
    {
      id: "ev-388",
      name: "Rooftop New Year Countdown",
      when: "Wed 31 Dec, 22:00",
      place: "Baggot Rooftop, Dublin",
      going: 0,
      max: 90,
      status: "cancelled",
      statusLabel: "Cancelled",
      icon: "X",
    },
  ];

  shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.events;
    return this.events.filter((e) => (e.name + " " + e.place).toLowerCase().indexOf(q) > -1);
  });

  sessionLine = computed(() =>
    this.keepSignedIn()
      ? "This device stays signed in for 7 days unless you sign out."
      : "Sessions end after 30 minutes of inactivity, and signing out ends them at once.",
  );

  liveStatus = computed(() => {
    if (this.submitting()) return "Working on it.";
    if (this.formError()) return this.formError();
    if (this.view() === "created") return "Account created.";
    if (this.view() === "reset-sent") return "Reset link sent if the account exists.";
    if (this.view() === "reset-done") return "Password updated.";
    return "";
  });

  tint(hex, alpha) {
    const h = String(hex || "").replace("#", "");
    const full = h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h;
    const n = parseInt(full, 16);
    if (isNaN(n)) return "transparent";
    return (
      "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")"
    );
  }

  pct(ev) {
    if (ev.status === "cancelled" || !ev.max) return 0;
    return Math.round((ev.going / ev.max) * 100);
  }

  isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(v || "").trim());
  }

  async signIn() {
    const e = {};
    const mail = this.email().trim();
    if (!mail) e.email = "Enter the email you signed up with.";
    else if (!this.isEmail(mail)) e.email = "That email is missing an @ or a domain.";
    if (!this.password()) e.password = "Enter your password.";
    this.errors.set(e);
    this.formError.set("");
    if (Object.keys(e).length) return;
    this.submitting.set(true);
    try {
      const { data, error } = await api.POST("/auth/login", {
        body: { email: mail, password: this.password() },
      });
      this.submitting.set(false);
      if (error || !data) {
        this.formError.set("Invalid email or password.");
        return;
      }
      setSessionToken(data.session_token);
      this.navigate("events");
    } catch {
      this.submitting.set(false);
      this.formError.set("Invalid email or password.");
    }
  }

  async signUp() {
    const e = {};
    const mail = this.newEmail().trim();
    if (!mail) e.newEmail = "Enter an email we can send guest confirmations from.";
    else if (!this.isEmail(mail)) e.newEmail = "That email is missing an @ or a domain.";
    const pw = this.newPassword();
    if (pw.length < 10) e.newPassword = "Use at least 10 characters.";
    else if (!/[0-9]/.test(pw)) e.newPassword = "Add at least one number.";
    this.errors.set(e);
    this.duplicateEmail.set("");
    this.formError.set("");
    if (Object.keys(e).length) return;
    this.submitting.set(true);
    try {
      const { data, error, response } = await api.POST("/auth/signup", {
        body: { email: mail, password: pw },
      });
      this.submitting.set(false);
      if (error) {
        if (response && response.status === 409) {
          this.errors.set({ newEmail: "That email is already registered." });
          this.duplicateEmail.set(mail.toLowerCase());
        } else {
          this.errors.set({
            newPassword: error.message || "Use at least 10 characters, including one number.",
          });
        }
        return;
      }
      this.registered.update((list) => list.concat([data.email.toLowerCase()]));
      this.newPassword.set("");
      if (data.session_token) {
        setSessionToken(data.session_token);
        this.createdEmail.set(data.email.toLowerCase());
        this.view.set("created");
      } else {
        this.goSignIn(data.email);
        this.formError.set(data.message || "Account created. Sign in to continue.");
      }
    } catch {
      this.submitting.set(false);
      this.formError.set("Something went wrong creating your account. Please try again.");
    }
  }

  startReset() {
    this.errors.set({});
    this.formError.set("");
    this.linkExpired.set(false);
    this.resetEmail.set(this.sentTo() || this.email());
    this.view.set("reset-request");
  }

  requestReset() {
    const mail = this.resetEmail().trim();
    const e = {};
    if (!mail) e.resetEmail = "Enter the email on your account.";
    else if (!this.isEmail(mail)) e.resetEmail = "That email is missing an @ or a domain.";
    this.errors.set(e);
    if (Object.keys(e).length) return;
    this.submitting.set(true);
    setTimeout(() => {
      this.submitting.set(false);
      this.sentTo.set(mail.toLowerCase());
      this.view.set("reset-sent");
    }, 700);
  }

  openResetLink() {
    this.errors.set({});
    this.resetPassword.set("");
    this.resetConfirm.set("");
    this.linkExpired.set(false);
    this.view.set("reset-confirm");
  }

  confirmReset() {
    const e = {};
    const pw = this.resetPassword();
    if (pw.length < 10) e.resetPassword = "Use at least 10 characters.";
    else if (!/[0-9]/.test(pw)) e.resetPassword = "Add at least one number.";
    if (this.resetConfirm() !== pw) e.resetConfirm = "Both passwords must match.";
    this.errors.set(e);
    if (Object.keys(e).length) return;
    this.submitting.set(true);
    setTimeout(() => {
      this.submitting.set(false);
      this.resetPassword.set("");
      this.resetConfirm.set("");
      this.view.set("reset-done");
    }, 700);
  }

  goSignIn(mail) {
    this.errors.set({});
    this.formError.set("");
    this.duplicateEmail.set("");
    this.password.set("");
    if (mail) this.email.set(mail);
    this.tab.set("signin");
    this.view.set("auth");
  }
}
