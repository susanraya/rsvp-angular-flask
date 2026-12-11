// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<div class="min-h-screen w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <div class="mx-auto w-full max-w-[1080px] px-[22px] pb-[58px]">

    <header class="pt-[22px]">
      <span class="inline-flex items-center gap-[6px] rounded-full border px-[12px] py-[6px] text-[12px]"
            [style.border-color]="hair" [style.color]="muted">
        <ui-icon name="Calendar" class="h-4 w-4" aria-hidden="true"></ui-icon>
        Guest cancellation link
      </span>
      <h1 class="mt-[14px] text-[28px] font-semibold leading-[1.15]" [style.font-family]="brand.fontHeading">Cancel my RSVP</h1>
      <p class="mt-[11px] max-w-[540px] text-[15px] leading-[1.55]" [style.color]="muted">
        Hello Marta. You are holding a spot at Riverside Supper Club: Winter Session. Release it here and it opens again for another guest.
      </p>
      <hr uiSeparator class="mt-[22px] border-0 border-t" [style.border-color]="hair" />
    </header>

    <div class="mt-[22px] grid grid-cols-1 gap-[22px] lg:grid-cols-12">

      <main class="lg:col-span-7" role="status" aria-live="polite">

        @if (state() === 'loading') {
          <div uiCard class="rounded-[50px] border p-[22px]" [style.border-color]="hair" [style.background-color]="surface">
            <p class="flex items-center gap-[6px] text-[13px]" [style.color]="muted">
              <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>
              Checking your cancellation link
            </p>
            <div class="mt-[14px] space-y-[12px] motion-reduce:animate-none animate-pulse">
              <div class="h-[21px] w-2/3 rounded-full" [style.background-color]="hair"></div>
              <div class="h-[13px] w-1/2 rounded-full" [style.background-color]="hair"></div>
              <div class="h-[1px] w-full" [style.background-color]="hair"></div>
              <div class="h-[13px] w-5/6 rounded-full" [style.background-color]="hair"></div>
              <div class="h-[46px] w-full rounded-full" [style.background-color]="hair"></div>
            </div>
          </div>
        } @else if (state() === 'invalid') {
          <div uiCard class="rounded-[50px] border p-[22px]" [style.border-color]="hair" [style.background-color]="surface">
            <div class="flex items-start gap-[12px]">
              <ui-icon name="AlertCircle" class="h-4 w-4 mt-[6px] shrink-0" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
              <div>
                <h2 class="text-[21px] font-semibold leading-tight" [style.font-family]="brand.fontHeading">This cancellation link is no longer valid</h2>
                <p class="mt-[11px] text-[15px] leading-[1.55]" [style.color]="muted">
                  It has already been used, or the organiser has taken that RSVP off the list. Nothing changed just now, and the guest list stayed as it was.
                </p>
                <p class="mt-[12px] text-[13px] leading-[1.55]" [style.color]="muted">
                  Still need to drop out? Reply to your confirmation email and the organiser of Riverside Supper Club can update the list for you.
                </p>
                <div class="mt-[22px] flex flex-wrap gap-[12px]">
                  <button uiButton type="button" (click)="navigate('public-event-rsvp')"
                          class="min-h-[44px] rounded-full px-[22px] text-[15px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                          [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                    Open the event page
                  </button>
                </div>
              </div>
            </div>
          </div>
        } @else {
          <div uiCard class="relative rounded-[50px] border p-[22px]" [style.border-color]="hair" [style.background-color]="surface">

            <div class="flex flex-wrap items-start justify-between gap-[12px]">
              <div>
                <p class="text-[12px]" [style.color]="muted">Your RSVP</p>
                <p class="mt-[6px] text-[21px] font-semibold leading-tight" [style.font-family]="brand.fontHeading">{{ guest.name }}</p>
                <p class="mt-[6px] text-[13px]" [style.color]="muted">{{ guest.email }}</p>
              </div>
              @if (state() === 'done') {
                <span uiBadge class="inline-flex items-center gap-[6px] rounded-full border px-[12px] py-[6px] text-[13px]"
                      [style.border-color]="brand.accentColor" [style.background-color]="accentTint" [style.color]="brand.primaryColor">
                  <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon> Cancelled
                </span>
              } @else {
                <span uiBadge class="inline-flex items-center gap-[6px] rounded-full border px-[12px] py-[6px] text-[13px]"
                      [style.border-color]="hair" [style.background-color]="'transparent'" [style.color]="brand.primaryColor">
                  <ui-icon name="Check" class="h-4 w-4" aria-hidden="true"></ui-icon> Confirmed
                </span>
              }
            </div>

            <div class="relative my-[22px]">
              <div class="border-t border-dashed" [style.border-color]="hair"></div>
              <span class="absolute -left-[33px] -top-[11px] h-[22px] w-[22px] rounded-full border" [style.background-color]="brand.backgroundColor" [style.border-color]="hair" aria-hidden="true"></span>
              <span class="absolute -right-[33px] -top-[11px] h-[22px] w-[22px] rounded-full border" [style.background-color]="brand.backgroundColor" [style.border-color]="hair" aria-hidden="true"></span>
            </div>

            @switch (state()) {

              @case ('ready') {
                <div>
                  <h2 class="text-[15px] font-semibold">Release your spot</h2>
                  <p class="mt-[6px] text-[13px] leading-[1.55]" [style.color]="muted">
                    Cancelling takes your name off the guest list for Saturday 20 December. If spots are still open later, you can RSVP again with the same email.
                  </p>
                  <button uiButton type="button" (click)="askToCancel()"
                          class="mt-[14px] min-h-[44px] w-full rounded-full px-[22px] text-[15px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                          [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                    Cancel my RSVP
                  </button>
                  <button uiButton variant="secondary" type="button" (click)="navigate('public-event-rsvp')"
                          class="mt-[12px] min-h-[44px] w-full rounded-full border bg-transparent px-[22px] text-[15px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                          [style.border-color]="hair" [style.color]="brand.primaryColor">
                    Keep my spot and view the event
                  </button>
                </div>
              }

              @case ('confirm') {
                <div tabindex="-1" (keydown.escape)="keepSpot()"
                     class="rounded-[22px] border p-[14px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
                     [style.border-color]="brand.accentColor" [style.background-color]="accentTint">
                  <h2 class="text-[15px] font-semibold">Release your spot for Saturday 20 December?</h2>
                  <p class="mt-[6px] text-[13px] leading-[1.55]" [style.color]="muted">
                    Your name comes off the guest list straight away, this link stops working, and the spot opens for another guest.
                  </p>
                  <div class="mt-[14px] flex flex-col gap-[12px] sm:flex-row">
                    <button uiButton id="confirm-yes" type="button" (click)="confirmCancel()"
                            class="min-h-[44px] flex-1 rounded-full px-[22px] text-[15px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                            [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                      Yes, release my spot
                    </button>
                    <button uiButton variant="secondary" type="button" (click)="keepSpot()"
                            class="min-h-[44px] flex-1 rounded-full border bg-transparent px-[22px] text-[15px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                            [style.border-color]="hair" [style.color]="brand.primaryColor">
                      No, keep my spot
                    </button>
                  </div>
                </div>
              }

              @case ('submitting') {
                <div class="rounded-[22px] border p-[14px]" [style.border-color]="hair">
                  <h2 class="text-[15px] font-semibold">Releasing your spot</h2>
                  <p class="mt-[6px] text-[13px]" [style.color]="muted">Telling the server to free up spot {{ spotsTaken() }} of {{ maxGuests }}. This takes a moment.</p>
                  <div class="mt-[14px] flex flex-col gap-[12px] sm:flex-row">
                    <button uiButton type="button" disabled
                            class="min-h-[44px] flex-1 cursor-not-allowed rounded-full px-[22px] text-[15px] font-semibold opacity-60"
                            [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                      Releasing your spot
                    </button>
                    <button uiButton variant="secondary" type="button" disabled
                            class="min-h-[44px] flex-1 cursor-not-allowed rounded-full border bg-transparent px-[22px] text-[15px] opacity-50"
                            [style.border-color]="hair" [style.color]="brand.primaryColor">
                      No, keep my spot
                    </button>
                  </div>
                  <div class="mt-[12px] h-[6px] w-full overflow-hidden rounded-full" [style.background-color]="hair">
                    <div class="h-full w-1/3 rounded-full motion-reduce:animate-none animate-pulse" [style.background-color]="brand.accentColor"></div>
                  </div>
                </div>
              }

              @case ('error') {
                <div class="rounded-[22px] border p-[14px]" [style.border-color]="brand.accentColor" [style.background-color]="accentTint">
                  <h2 class="flex items-center gap-[6px] text-[15px] font-semibold">
                    <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>
                    Nothing was cancelled
                  </h2>
                  <p class="mt-[6px] text-[13px] leading-[1.55]" [style.color]="muted">
                    The server did not answer, so your spot is still reserved and the guest list is unchanged. Your link is still good. Try again.
                  </p>
                  <div class="mt-[14px] flex flex-col gap-[12px] sm:flex-row">
                    <button uiButton type="button" (click)="retry()"
                            class="min-h-[44px] flex-1 rounded-full px-[22px] text-[15px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                            [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                      Try again
                    </button>
                    <button uiButton variant="secondary" type="button" (click)="keepSpot()"
                            class="min-h-[44px] flex-1 rounded-full border bg-transparent px-[22px] text-[15px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                            [style.border-color]="hair" [style.color]="brand.primaryColor">
                      Keep my spot for now
                    </button>
                  </div>
                </div>
              }

              @case ('done') {
                <div class="transition-all duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
                     [style.opacity]="revealed() ? 1 : 0" [style.transform]="revealed() ? 'translateY(0)' : 'translateY(8px)'">
                  <h2 class="flex items-center gap-[6px] text-[21px] font-semibold leading-tight" [style.font-family]="brand.fontHeading">
                    <ui-icon name="CheckCircle" class="h-4 w-4" [style.color]="brand.accentColor" aria-hidden="true"></ui-icon>
                    Your spot is released
                  </h2>
                  <p class="mt-[11px] text-[15px] leading-[1.55]" [style.color]="muted">
                    You are off the guest list for Riverside Supper Club: Winter Session. <span class="tabular-nums">{{ spotsTaken() }}</span> of <span class="tabular-nums">{{ maxGuests }}</span> spots are taken now, so the one you had is free for another guest.
                  </p>
                  <p class="mt-[12px] text-[13px] leading-[1.55]" [style.color]="muted">
                    Changed your mind before 20 December? You can RSVP again with the same email while spots last.
                  </p>
                  <button uiButton type="button" (click)="navigate('public-event-rsvp')"
                          class="mt-[14px] min-h-[44px] w-full rounded-full px-[22px] text-[15px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                          [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                    RSVP again
                  </button>
                </div>
              }
            }
          </div>
        }
      </main>

      <aside class="flex flex-col gap-[22px] lg:col-span-5">

        <section uiCard class="rounded-[50px] border p-[22px]" [style.border-color]="hair" [style.background-color]="surface">
          <h2 class="text-[21px] font-semibold leading-tight" [style.font-family]="brand.fontHeading">{{ event.name }}</h2>
          <dl class="mt-[14px] text-[15px] leading-[1.55]">
            <dt class="text-[12px]" [style.color]="muted">Date</dt>
            <dd class="tabular-nums">{{ event.date }}</dd>
            <dt class="mt-[12px] text-[12px]" [style.color]="muted">Place</dt>
            <dd>{{ event.place }}</dd>
            <dt class="mt-[12px] text-[12px]" [style.color]="muted">Hosted by</dt>
            <dd>{{ event.host }}</dd>
          </dl>

          <hr uiSeparator class="my-[14px] border-0 border-t" [style.border-color]="hair" />

          <p class="flex items-center justify-between text-[13px]">
            <span class="flex items-center gap-[6px]" [style.color]="muted">
              <ui-icon name="Users" class="h-4 w-4" aria-hidden="true"></ui-icon> Spots taken
            </span>
            <span class="tabular-nums">{{ spotsTaken() }} of {{ maxGuests }}</span>
          </p>
          <div class="mt-[6px] h-[6px] w-full overflow-hidden rounded-full" [style.background-color]="hair">
            <div class="h-full rounded-full transition-all duration-[700ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
                 [style.width]="fillPct() + '%'" [style.background-color]="brand.accentColor"></div>
          </div>
          <p class="mt-[6px] text-[12px] tabular-nums" [style.color]="muted">{{ spotsLeft() }} spots still open</p>
        </section>

        <section uiCard class="rounded-[50px] border p-[22px]" [style.border-color]="hair">
          <h2 class="text-[15px] font-semibold">About this link</h2>
          <ul class="mt-[11px] space-y-[11px] text-[13px] leading-[1.55]" [style.color]="muted">
            <li>Sent to {{ guest.email }} with your confirmation on <span class="tabular-nums">{{ guest.rsvpDate }}</span>.</li>
            <li>It works once. After you cancel, opening it again shows that it is no longer valid.</li>
            <li>Not your RSVP? Close this page and nothing changes on the guest list.</li>
          </ul>
        </section>

        <p class="px-[22px] text-[12px] leading-[1.55]" [style.color]="muted">
          Sent by rsvp angular flask for {{ event.host }}.
        </p>
      </aside>
    </div>

    <section class="mt-[58px] border-t pt-[14px]" [style.border-color]="hair">
      <h2 class="text-[12px]" [style.color]="muted">Preview this link in another state</h2>
      <div class="mt-[11px] flex flex-wrap gap-[12px]">
        @for (p of previews; track p.key) {
          <button uiButton variant="secondary" type="button" (click)="preview(p.key)"
                  [attr.aria-pressed]="isPreviewed(p.key)"
                  class="min-h-[44px] rounded-full border bg-transparent px-[22px] text-[13px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                  [style.border-color]="isPreviewed(p.key) ? brand.accentColor : hair"
                  [style.color]="brand.primaryColor">
            {{ p.label }}
          </button>
        }
      </div>
    </section>
  </div>
</div>
`;

@Component({
  selector: "app-rsvp-cancel-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  hair = 'rgba(252, 250, 251, 0.16)';
  muted = 'rgba(252, 250, 251, 0.70)';
  surface = 'rgba(252, 250, 251, 0.04)';
  accentTint = 'rgba(200, 16, 46, 0.18)';

  guest = {
    name: 'Marta Ellinger',
    email: 'marta.ellinger@posteo.de',
    rsvpDate: '4 December 2026'
  };

  event = {
    name: 'Riverside Supper Club: Winter Session',
    date: 'Saturday 20 December 2026, 19:30',
    place: 'Kabinett, Rua da Boavista 42, Lisbon',
    host: 'Riverside Supper Club'
  };

  maxGuests = 45;
  spotsTaken = signal(38);
  state = signal('ready');
  revealed = signal(false);

  previews = [
    { key: 'ready', label: 'Confirmed RSVP' },
    { key: 'loading', label: 'Checking the link' },
    { key: 'invalid', label: 'Used or expired link' },
    { key: 'error', label: 'Server did not answer' }
  ];

  spotsLeft = computed(() => this.maxGuests - this.spotsTaken());
  fillPct = computed(() => Math.round((this.spotsTaken() / this.maxGuests) * 100));

  isPreviewed(key) {
    const s = this.state();
    if (key === 'ready') return s === 'ready' || s === 'confirm' || s === 'submitting' || s === 'done';
    return s === key;
  }

  askToCancel() {
    this.state.set('confirm');
    setTimeout(() => {
      const el = document.getElementById('confirm-yes');
      if (el) el.focus();
    }, 0);
  }

  keepSpot() {
    this.state.set('ready');
  }

  retry() {
    this.state.set('confirm');
  }

  confirmCancel() {
    this.state.set('submitting');
    setTimeout(() => {
      this.spotsTaken.set(this.spotsTaken() - 1);
      this.revealed.set(false);
      this.state.set('done');
      setTimeout(() => this.revealed.set(true), 30);
    }, 900);
  }

  preview(key) {
    if (key === 'ready') {
      this.spotsTaken.set(38);
    }
    this.state.set(key);
  }
}
