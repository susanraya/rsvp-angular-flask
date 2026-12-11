// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<div class="min-h-full w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <style>
    @keyframes rsvpRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .rsvp-rise { animation: rsvpRise 450ms cubic-bezier(0.2,0.7,0.2,1) both; }
    @keyframes rsvpSeat { from { transform: scale(0.4); } to { transform: scale(1); } }
    .rsvp-seat { animation: rsvpSeat 450ms cubic-bezier(0.2,0.7,0.2,1) both; }
    @media (prefers-reduced-motion: reduce) {
      .rsvp-rise, .rsvp-seat { animation: none; }
      * { transition-duration: 1ms !important; }
    }
  </style>

  <p class="sr-only" aria-live="polite">{{ announce() }}</p>

  <div class="mx-auto w-full max-w-[1120px] px-[14px] py-[22px] sm:px-[22px] sm:py-[58px]">

    <!-- Hero band -->
    <header class="border p-[22px] sm:p-[58px]" style="border-radius:50px" [style.border-color]="line" [style.background-color]="surface">
      <div class="flex flex-wrap items-center gap-[11px]">
        <span uiBadge class="inline-flex items-center gap-[6px] px-[12px] py-[6px] text-[12px] font-semibold"
              style="border-radius:50px"
              [style.background-color]="status() === 'cancelled' ? 'transparent' : brand.accentColor"
              [style.border]="status() === 'cancelled' ? '1px solid ' + line : 'none'"
              [style.color]="brand.primaryColor">
          <ui-icon [name]="status() === 'cancelled' ? 'X' : 'Calendar'" class="h-4 w-4" aria-hidden="true"></ui-icon>
          {{ status() === 'cancelled' ? 'Cancelled' : 'Open for RSVPs' }}
        </span>
        <span class="text-[13px]" [style.color]="muted">Public invitation link</span>
      </div>

      <h1 class="mt-[14px] max-w-[22ch] text-[28px] font-semibold leading-[1.15]" [style.font-family]="brand.fontHeading">
        {{ event.name }}
      </h1>

      <dl class="mt-[22px] grid gap-[14px] sm:grid-cols-3">
        <div>
          <dt class="text-[12px]" [style.color]="muted">When</dt>
          <dd class="mt-[6px] text-[15px]" style="font-variant-numeric: tabular-nums">{{ event.dateLabel }}</dd>
          <dd class="text-[14px]" [style.color]="muted" style="font-variant-numeric: tabular-nums">{{ event.timeLabel }}</dd>
        </div>
        <div>
          <dt class="text-[12px]" [style.color]="muted">Where</dt>
          <dd class="mt-[6px] text-[15px]">{{ event.place }}</dd>
          <dd class="text-[14px]" [style.color]="muted">{{ event.address }}</dd>
        </div>
        <div>
          <dt class="text-[12px]" [style.color]="muted">Host</dt>
          <dd class="mt-[6px] text-[15px]">{{ event.host }}</dd>
          <dd class="text-[14px]" [style.color]="muted">Free to attend. Nothing to pay.</dd>
        </div>
      </dl>
    </header>

    @if (status() === 'cancelled') {
      <!-- Unavailable: organiser cancelled the event -->
      <section class="rsvp-rise mt-[22px] border p-[22px] sm:p-[58px]" style="border-radius:50px" [style.border-color]="line" aria-labelledby="gone-heading">
        <h2 id="gone-heading" class="text-[21px] font-semibold" [style.font-family]="brand.fontHeading">This event is no longer taking RSVPs</h2>
        <p class="mt-[11px] max-w-[60ch] text-[15px] leading-[1.6]" [style.color]="muted">
          {{ event.host }} cancelled {{ event.name }} on 10 December 2026. The link still works, but the guest list is closed.
          If you had a spot, a cancellation email went to the address you used to RSVP.
        </p>
        <div class="mt-[22px] flex flex-wrap gap-[11px]">
          <button uiButton type="button" (click)="reopen()"
                  class="inline-flex min-h-[44px] items-center gap-[6px] px-[22px] text-[15px] font-semibold outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style="border-radius:50px; transition: filter 450ms cubic-bezier(0.2,0.7,0.2,1)"
                  [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
            <ui-icon name="ArrowLeft" class="h-4 w-4" aria-hidden="true"></ui-icon>
            Check this link again
          </button>
          <button uiButton type="button" (click)="navigate('rsvp-cancel')"
                  class="inline-flex min-h-[44px] items-center px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style="border-radius:50px" [style.border]="'1px solid ' + line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
            Manage an existing RSVP
          </button>
        </div>
      </section>
    } @else {

      <div class="mt-[22px] grid gap-[22px] lg:grid-cols-12">

        <!-- Reservation form: the one thing this page is for -->
        <section class="order-1 border p-[22px] sm:p-[58px] lg:order-2 lg:col-span-5" style="border-radius:50px"
                 [style.border-color]="line" [style.background-color]="surface" aria-labelledby="rsvp-heading">

          @if (result()) {
            <div class="rsvp-rise">
              <span class="inline-flex items-center gap-[6px] px-[12px] py-[6px] text-[12px] font-semibold" style="border-radius:50px"
                    [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor">
                <ui-icon name="CheckCircle" class="h-4 w-4" aria-hidden="true"></ui-icon> Spot reserved
              </span>
              <h2 id="rsvp-heading" class="mt-[14px] text-[21px] font-semibold" [style.font-family]="brand.fontHeading">
                You're on the list, {{ result().firstName }}
              </h2>
              <p class="mt-[11px] text-[15px] leading-[1.6]" [style.color]="muted">
                We've sent your confirmation to <span [style.color]="brand.primaryColor">{{ result().email }}</span>.
                It has the address, the start time and a link to cancel if plans change.
              </p>
              <p class="mt-[11px] text-[13px] leading-[1.6]" [style.color]="muted">
                Nothing in 10 minutes? Check your spam folder. Your spot is held either way.
              </p>
              <div class="mt-[22px] flex flex-col gap-[11px]">
                <button uiButton type="button" (click)="navigate('rsvp-cancel')"
                        class="inline-flex min-h-[44px] items-center justify-center px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style="border-radius:50px" [style.border]="'1px solid ' + line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                  Cancel my RSVP
                </button>
                <button uiButton type="button" (click)="reserveAnother()"
                        class="inline-flex min-h-[44px] items-center justify-center gap-[6px] px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style="border-radius:50px" [style.color]="muted" [style.outline-color]="brand.primaryColor">
                  <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon> RSVP someone else
                </button>
              </div>
            </div>
          } @else if (isFull()) {
            <div class="rsvp-rise">
              <span class="inline-flex items-center gap-[6px] px-[12px] py-[6px] text-[12px] font-semibold" style="border-radius:50px"
                    [style.border]="'1px solid ' + line" [style.color]="brand.primaryColor">
                <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon> Full
              </span>
              <h2 id="rsvp-heading" class="mt-[14px] text-[21px] font-semibold" [style.font-family]="brand.fontHeading">All {{ event.maxGuests }} spots are taken</h2>
              <p class="mt-[11px] text-[15px] leading-[1.6]" [style.color]="muted">
                There's no waitlist for this supper club. Spots do come back when guests cancel, so it's worth checking again closer to the night.
              </p>
              <button uiButton type="button" (click)="checkSpots()" [disabled]="checking()"
                      class="mt-[22px] inline-flex min-h-[44px] w-full items-center justify-center gap-[6px] px-[22px] text-[15px] font-semibold outline-none disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style="border-radius:50px" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>
                {{ checking() ? 'Checking the list' : 'Check for an opening' }}
              </button>
            </div>
          } @else {
            <h2 id="rsvp-heading" class="text-[21px] font-semibold" [style.font-family]="brand.fontHeading">Reserve your spot</h2>
            <p class="mt-[6px] text-[14px] leading-[1.6]" [style.color]="muted">
              No account needed. Your name and email go to {{ event.hostShort }} only.
            </p>

            @if (formError()) {
              <p role="alert" class="rsvp-rise mt-[14px] flex items-start gap-[6px] border px-[22px] py-[11px] text-[14px] leading-[1.5]"
                 style="border-radius:22px" [style.border-color]="brand.accentColor" [style.color]="brand.primaryColor">
                <ui-icon name="AlertCircle" class="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
                <span>{{ formError() }}</span>
              </p>
            }

            <form class="mt-[22px]" (ngSubmit)="submit()" novalidate>
              <div>
                <label uiLabel for="guest-name" class="block text-[12px]" [style.color]="muted">Your name</label>
                <input uiInput id="guest-name" name="guest_name" type="text" autocomplete="name" [(ngModel)]="guestName"
                       [attr.aria-invalid]="nameError() ? 'true' : null" [attr.aria-describedby]="nameError() ? 'name-error' : null"
                       class="mt-[6px] w-full border bg-transparent px-[22px] py-[11px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                       style="border-radius:50px; min-height:44px; transition: border-color 450ms cubic-bezier(0.2,0.7,0.2,1)"
                       [style.border-color]="nameError() ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" />
                @if (nameError()) {
                  <p id="name-error" class="mt-[6px] flex items-center gap-[6px] text-[13px]" [style.color]="brand.primaryColor">
                    <ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>{{ nameError() }}
                  </p>
                }
              </div>

              <div class="mt-[14px]">
                <label uiLabel for="guest-email" class="block text-[12px]" [style.color]="muted">Email for your confirmation</label>
                <input uiInput id="guest-email" name="guest_email" type="email" autocomplete="email" [(ngModel)]="guestEmail"
                       [attr.aria-invalid]="emailError() ? 'true' : null" [attr.aria-describedby]="emailError() ? 'email-error' : 'email-hint'"
                       class="mt-[6px] w-full border bg-transparent px-[22px] py-[11px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                       style="border-radius:50px; min-height:44px; transition: border-color 450ms cubic-bezier(0.2,0.7,0.2,1)"
                       [style.border-color]="emailError() ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" />
                @if (emailError()) {
                  <p id="email-error" class="mt-[6px] flex items-start gap-[6px] text-[13px] leading-[1.5]" [style.color]="brand.primaryColor">
                    <ui-icon name="AlertCircle" class="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
                    <span>
                      {{ emailError() }}
                      @if (duplicate()) {
                        <button type="button" (click)="navigate('rsvp-cancel')"
                                class="underline underline-offset-2 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                [style.outline-color]="brand.primaryColor">Cancel that RSVP instead</button>
                      }
                    </span>
                  </p>
                } @else {
                  <p id="email-hint" class="mt-[6px] text-[13px] leading-[1.5]" [style.color]="muted">
                    One RSVP per email for this event. We only email you about this night.
                  </p>
                }
              </div>

              <button uiButton type="submit" [disabled]="submitting()"
                      class="mt-[22px] inline-flex min-h-[44px] w-full items-center justify-center gap-[6px] px-[22px] text-[15px] font-semibold outline-none disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style="border-radius:50px; transition: filter 450ms cubic-bezier(0.2,0.7,0.2,1)"
                      [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                @if (submitting()) {
                  <span class="h-[10px] w-[10px] animate-pulse rounded-full" [style.background-color]="brand.primaryColor" aria-hidden="true"></span>
                  Holding your spot
                } @else {
                  <ui-icon name="Check" class="h-4 w-4" aria-hidden="true"></ui-icon>
                  Reserve my spot
                }
              </button>
            </form>
          }
        </section>

        <!-- Seat strip and live count -->
        <section class="order-2 border p-[22px] sm:p-[58px] lg:order-1 lg:col-span-7" style="border-radius:50px"
                 [style.border-color]="line" aria-labelledby="spots-heading">
          <h2 id="spots-heading" class="text-[21px] font-semibold" [style.font-family]="brand.fontHeading">Who's in the room</h2>

          @if (checking()) {
            <div class="mt-[22px]" aria-hidden="true">
              <div class="h-[28px] w-[180px] animate-pulse" style="border-radius:50px" [style.background-color]="surfaceStrong"></div>
              <div class="mt-[22px] flex flex-wrap gap-[6px]">
                @for (s of seats(); track s.i) {
                  <span class="h-[12px] w-[12px] animate-pulse rounded-full" [style.background-color]="surfaceStrong"></span>
                }
              </div>
            </div>
            <p class="mt-[22px] text-[14px]" [style.color]="muted">Checking the guest list with the organiser's server.</p>
          } @else {
            <p class="mt-[11px] text-[28px] font-semibold leading-none" style="font-variant-numeric: tabular-nums">
              {{ spotsLeft() }}<span class="text-[15px] font-normal" [style.color]="muted"> of {{ event.maxGuests }} spots left</span>
            </p>

            <div class="mt-[22px] flex flex-wrap gap-[6px]" role="img"
                 [attr.aria-label]="taken() + ' of ' + event.maxGuests + ' spots reserved, ' + spotsLeft() + ' still open'">
              @for (s of seats(); track s.i) {
                <span class="h-[12px] w-[12px] rounded-full" [class.rsvp-seat]="!s.filled"
                      style="transition: background-color 700ms cubic-bezier(0.2,0.7,0.2,1)"
                      [style.background-color]="s.filled ? 'transparent' : brand.accentColor"
                      [style.border]="s.filled ? '1px solid ' + line : 'none'"></span>
              }
            </div>

            <ul class="mt-[14px] flex flex-wrap gap-[22px] text-[13px]" [style.color]="muted">
              <li class="flex items-center gap-[6px]">
                <span class="h-[12px] w-[12px] rounded-full" [style.background-color]="brand.accentColor" aria-hidden="true"></span>
                {{ spotsLeft() }} open
              </li>
              <li class="flex items-center gap-[6px]">
                <span class="h-[12px] w-[12px] rounded-full" [style.border]="'1px solid ' + line" aria-hidden="true"></span>
                {{ taken() }} reserved
              </li>
            </ul>

            <hr uiSeparator class="my-[22px] border-0" style="height:1px" [style.background-color]="line" />

            <div class="flex flex-wrap items-center justify-between gap-[11px]">
              <p class="text-[13px] leading-[1.5]" [style.color]="muted" style="font-variant-numeric: tabular-nums">
                Count checked {{ checkedAt() }}. It can run a minute behind while guests are booking.
                @if (checkNote()) { <span class="block" [style.color]="brand.primaryColor">{{ checkNote() }}</span> }
              </p>
              <button uiButton type="button" (click)="checkSpots()"
                      class="inline-flex min-h-[44px] items-center gap-[6px] px-[22px] text-[14px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style="border-radius:50px" [style.border]="'1px solid ' + line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
                <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon> Check spots again
              </button>
            </div>
          }

          <hr uiSeparator class="my-[22px] border-0" style="height:1px" [style.background-color]="line" />

          <h3 class="text-[15px] font-semibold" [style.font-family]="brand.fontHeading">On the night</h3>
          <ul class="mt-[11px] space-y-[11px] text-[14px] leading-[1.6]" [style.color]="muted">
            <li>Doors at 7:00 pm, first course served at 7:45 pm. Come hungry.</li>
            <li>Bring the confirmation email. The door list is checked by name.</li>
            <li>Can't make it? Use the cancel link in that email so someone else can take the spot.</li>
          </ul>
        </section>
      </div>
    }

    <footer class="mt-[58px] flex flex-wrap items-center justify-between gap-[14px] border-t pt-[22px] text-[13px]" [style.border-color]="line" [style.color]="muted">
      <p>rsvp angular flask. Free to use, for guests and organisers alike.</p>
      <button uiButton type="button" (click)="navigate('sign-in')"
              class="inline-flex min-h-[44px] items-center gap-[6px] px-[22px] text-[13px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style="border-radius:50px" [style.border]="'1px solid ' + line" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">
        Running your own event? Sign in
        <ui-icon name="ChevronRight" class="h-4 w-4" aria-hidden="true"></ui-icon>
      </button>
    </footer>
  </div>
</div>
`;

@Component({
  selector: "app-public-event-rsvp-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  muted = 'rgba(252, 250, 251, 0.72)';
  line = 'rgba(252, 250, 251, 0.16)';
  surface = 'rgba(252, 250, 251, 0.04)';
  surfaceStrong = 'rgba(252, 250, 251, 0.12)';

  event = {
    name: 'Lantern Nights: Winter Supper Club',
    dateLabel: 'Saturday 19 December 2026',
    timeLabel: 'Doors 7:00 pm, last orders 11:00 pm',
    place: 'Galvanise Works',
    address: 'Mabgate, Leeds LS9 7DR',
    host: 'Hosted by Priya Raghunathan',
    hostShort: 'Priya',
    maxGuests: 60
  };

  taken = signal(57);
  status = signal('open');
  reserved = signal([
    'maya.oyelaran@nordlys.no',
    'tomas.bergh@fjordline.se',
    'r.fitzgerald@claypipe.ie',
    'hannah.dube@brassrail.co.uk',
    'jp.moreau@atelier-vert.fr'
  ]);

  guestName = signal('');
  guestEmail = signal('');
  nameError = signal('');
  emailError = signal('');
  formError = signal('');
  duplicate = signal(false);
  submitting = signal(false);
  result = signal(null);

  checking = signal(false);
  checkStep = signal(0);
  checkNote = signal('');
  checkedAt = signal('at 6:12 pm');
  announce = signal('');

  spotsLeft = computed(() => Math.max(0, this.event.maxGuests - this.taken()));
  isFull = computed(() => this.spotsLeft() === 0);
  seats = computed(() => {
    const t = this.taken();
    const list = [];
    for (let i = 0; i < this.event.maxGuests; i++) list.push({ i: i, filled: i < t });
    return list;
  });

  submit() {
    if (this.submitting() || this.isFull() || this.status() === 'cancelled') return;
    const name = (this.guestName() || '').trim();
    const email = (this.guestEmail() || '').trim();
    this.formError.set('');
    this.duplicate.set(false);

    const badName = name.length < 2 ? 'Enter the name you want on the door list.' : '';
    let badEmail = '';
    if (!email) badEmail = 'Enter an email so we can send your confirmation.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) badEmail = 'That address looks incomplete. Use a format like priya@galvaniseworks.co.uk.';

    this.nameError.set(badName);
    this.emailError.set(badEmail);
    if (badName || badEmail) {
      this.announce.set('Your RSVP was not sent. Check the two fields above.');
      return;
    }

    this.submitting.set(true);
    this.announce.set('Sending your RSVP.');
    this.timer = setTimeout(() => {
      const key = email.toLowerCase();
      if (this.reserved().indexOf(key) > -1) {
        this.submitting.set(false);
        this.duplicate.set(true);
        this.emailError.set(key + ' has already RSVP\'d to this event. Use another address, or');
        this.announce.set('That email already has a spot for this event.');
        return;
      }
      if (this.isFull()) {
        this.submitting.set(false);
        this.formError.set('The last spot went while you were typing. This event is now full and we could not record your RSVP.');
        this.announce.set('The event filled up. Your RSVP was not recorded.');
        return;
      }
      this.reserved.set(this.reserved().concat([key]));
      this.taken.set(this.taken() + 1);
      this.result.set({ firstName: name.split(' ')[0], email: email });
      this.submitting.set(false);
      this.guestName.set('');
      this.guestEmail.set('');
      this.nameError.set('');
      this.emailError.set('');
      this.checkedAt.set('just now');
      this.checkNote.set('');
      this.announce.set('Spot reserved. Confirmation sent to ' + email + '.');
    }, 700);
  }

  reserveAnother() {
    this.result.set(null);
    this.formError.set('');
    this.announce.set('Reservation form ready for another guest.');
  }

  checkSpots() {
    if (this.checking()) return;
    this.checking.set(true);
    this.announce.set('Checking the guest list.');
    this.timer2 = setTimeout(() => {
      const step = this.checkStep();
      if (step === 0) {
        this.taken.set(Math.max(0, this.taken() - 1));
        this.checkNote.set('A guest cancelled, so one more spot is open.');
      } else if (step === 1) {
        this.taken.set(Math.min(this.event.maxGuests, this.taken() + 2));
        this.checkNote.set('Two guests reserved in the last few minutes.');
      } else {
        this.status.set('cancelled');
        this.checkNote.set('');
      }
      this.checkStep.set(step + 1);
      this.checkedAt.set('just now');
      this.checking.set(false);
      this.announce.set(this.status() === 'cancelled'
        ? 'This event has been cancelled by the organiser.'
        : this.spotsLeft() + ' of ' + this.event.maxGuests + ' spots left.');
    }, 450);
  }

  reopen() {
    this.status.set('open');
    this.checkStep.set(0);
    this.taken.set(57);
    this.checkNote.set('');
    this.checkedAt.set('just now');
    this.result.set(null);
    this.announce.set('Event page reloaded. 3 spots left.');
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
    clearTimeout(this.timer2);
  }
}
