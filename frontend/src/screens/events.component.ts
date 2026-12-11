// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { api } from "@/api/client";
import { clearSessionToken, hasActiveSession } from "@/lib/api";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<style>
  &#64;keyframes evRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  &#64;keyframes evPanel { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
  &#64;keyframes evPulse { 0%, 100% { opacity: .3; } 50% { opacity: .65; } }
  .ev-rise { animation: evRise 450ms cubic-bezier(0.2,0.7,0.2,1) both; }
  .ev-panel { animation: evPanel 450ms cubic-bezier(0.2,0.7,0.2,1) both; }
  .ev-skel { animation: evPulse 800ms cubic-bezier(0.2,0.7,0.2,1) infinite; }
  .ev-f:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  .ev-card { transition: border-color 450ms cubic-bezier(0.2,0.7,0.2,1), transform 450ms cubic-bezier(0.2,0.7,0.2,1); }
  .ev-card:hover { transform: translateY(-2px); }
  &#64;media (prefers-reduced-motion: reduce) {
    .ev-rise, .ev-panel, .ev-skel { animation: none; }
    .ev-card, .ev-card:hover { transition: none; transform: none; }
  }
</style>

<div class="min-h-full w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <div class="mx-auto w-full max-w-[1180px] px-[14px] sm:px-[22px] pb-[58px]">

    <header class="flex flex-wrap items-center justify-between gap-[14px] pt-[22px] pb-[22px]">
      <p class="text-[13px]" [style.color]="muted">Signed in as susan.raya&#64;quorq.ai</p>
      <div class="flex items-center gap-[14px]">
        <span class="inline-flex items-center gap-[6px] text-[13px]" [style.color]="muted">
          <ui-icon name="Clock" class="h-[14px] w-[14px]" aria-hidden="true"></ui-icon>
          Session ends 19:05
        </span>
        <div class="relative">
          <button uiButton variant="secondary" class="ev-f rounded-full h-[44px] px-[22px] text-[14px] border bg-transparent"
            [style.border-color]="line" [style.color]="brand.primaryColor"
            [attr.aria-expanded]="signOutOpen()" (click)="signOutOpen.set(!signOutOpen())">Sign out</button>

          @if (signOutOpen()) {
            <div class="ev-panel absolute right-0 top-[52px] z-20 w-[300px] rounded-[22px] border p-[14px]"
              role="dialog" aria-label="Confirm sign out" (keydown.escape)="signOutOpen.set(false)"
              [style.border-color]="lineStrong" [style.background-color]="raised">
              <p class="text-[15px]">Sign out of rsvp angular flask?</p>
              <p class="mt-[6px] text-[13px]" [style.color]="muted">This ends the session on this device. Your events and guest lists stay exactly as they are.</p>
              <div class="mt-[14px] flex gap-[11px]">
                <button uiButton class="ev-f rounded-full h-[44px] px-[22px] text-[14px]"
                  [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor"
                  (click)="confirmSignOut()">Sign out</button>
                <button uiButton variant="secondary" class="ev-f rounded-full h-[44px] px-[22px] text-[14px] border bg-transparent"
                  [style.border-color]="line" [style.color]="brand.primaryColor"
                  (click)="signOutOpen.set(false)">Stay signed in</button>
              </div>
            </div>
          }
        </div>
      </div>
    </header>

    <section class="rounded-[50px] border px-[22px] py-[22px] sm:px-[58px] sm:py-[58px]"
      [style.border-color]="lineStrong" [style.background-color]="surface">
      <div class="grid gap-[22px] lg:grid-cols-12 lg:items-end">
        <div class="lg:col-span-7">
          <h1 class="text-[28px] leading-[1.15] font-semibold" [style.font-family]="brand.fontHeading">My events</h1>
          <p class="mt-[11px] max-w-[378px] text-[15px] leading-[1.5]" [style.color]="muted">
            Only events created by this account show here. Every event gets its own public link, so guests RSVP without signing up.
          </p>
          <button uiButton class="ev-f mt-[22px] inline-flex items-center gap-[11px] rounded-full h-[52px] px-[22px] text-[15px] font-semibold"
            [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor"
            [attr.aria-expanded]="formOpen()" (click)="toggleForm()">
            <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon>
            Create event
          </button>
        </div>

        <dl class="lg:col-span-5 grid grid-cols-3 gap-[14px]" style="font-variant-numeric: tabular-nums;">
          <div class="rounded-[22px] border px-[14px] py-[14px]" [style.border-color]="line">
            <dt class="text-[12px]" [style.color]="muted">Open events</dt>
            <dd class="mt-[6px] text-[21px] font-semibold">{{ openCount() }}</dd>
          </div>
          <div class="rounded-[22px] border px-[14px] py-[14px]" [style.border-color]="line">
            <dt class="text-[12px]" [style.color]="muted">Confirmed guests</dt>
            <dd class="mt-[6px] text-[21px] font-semibold">{{ guestTotal() }}</dd>
          </div>
          <div class="rounded-[22px] border px-[14px] py-[14px]" [style.border-color]="line">
            <dt class="text-[12px]" [style.color]="muted">Spots left</dt>
            <dd class="mt-[6px] text-[21px] font-semibold">{{ spotsLeft() }}</dd>
          </div>
        </dl>
      </div>

      @if (formOpen()) {
        <div class="ev-panel mt-[22px] rounded-[22px] border p-[22px]" role="group" aria-labelledby="newEventHeading"
          (keydown.escape)="closeForm()" [style.border-color]="lineStrong" [style.background-color]="raised">
          <h2 id="newEventHeading" class="text-[21px] font-semibold" [style.font-family]="brand.fontHeading">New event</h2>
          <p class="mt-[6px] text-[13px]" [style.color]="muted">We generate the public RSVP link as soon as you save.</p>

          <div class="mt-[22px] grid gap-[14px] sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label uiLabel for="evName" class="block text-[13px]">Event name</label>
              <input uiInput id="evName" name="name" class="ev-f mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px]"
                [style.border-color]="errors().name ? brand.accentColor : line" [style.color]="brand.primaryColor"
                [attr.aria-invalid]="errors().name ? 'true' : null" [attr.aria-describedby]="errors().name ? 'evNameErr' : null"
                [(ngModel)]="fName" />
              @if (errors().name) {
                <p id="evNameErr" class="mt-[6px] text-[13px]" [style.color]="brand.accentColor">{{ errors().name }}</p>
              }
            </div>

            <div>
              <label uiLabel for="evDate" class="block text-[13px]">Date</label>
              <input uiInput id="evDate" name="event_date" type="date" class="ev-f mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px]"
                style="font-variant-numeric: tabular-nums;"
                [style.border-color]="errors().event_date ? brand.accentColor : line" [style.color]="brand.primaryColor"
                [attr.aria-invalid]="errors().event_date ? 'true' : null" [attr.aria-describedby]="errors().event_date ? 'evDateErr' : null"
                [(ngModel)]="fDate" />
              @if (errors().event_date) {
                <p id="evDateErr" class="mt-[6px] text-[13px]" [style.color]="brand.accentColor">{{ errors().event_date }}</p>
              }
            </div>

            <div>
              <label uiLabel for="evPlace" class="block text-[13px]">Place</label>
              <input uiInput id="evPlace" name="place" class="ev-f mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px]"
                [style.border-color]="errors().place ? brand.accentColor : line" [style.color]="brand.primaryColor"
                [attr.aria-invalid]="errors().place ? 'true' : null" [attr.aria-describedby]="errors().place ? 'evPlaceErr' : null"
                [(ngModel)]="fPlace" />
              @if (errors().place) {
                <p id="evPlaceErr" class="mt-[6px] text-[13px]" [style.color]="brand.accentColor">{{ errors().place }}</p>
              }
            </div>

            <div>
              <label uiLabel for="evMax" class="block text-[13px]">Maximum guests</label>
              <p class="mt-[6px] text-[12px]" [style.color]="muted">RSVPs stop automatically at this number.</p>
              <input uiInput id="evMax" name="max_guests" type="number" min="1" step="1"
                class="ev-f mt-[6px] h-[48px] w-full rounded-[50px] border bg-transparent px-[22px] text-[15px]"
                style="font-variant-numeric: tabular-nums;"
                [style.border-color]="errors().max_guests ? brand.accentColor : line" [style.color]="brand.primaryColor"
                [attr.aria-invalid]="errors().max_guests ? 'true' : null" [attr.aria-describedby]="errors().max_guests ? 'evMaxErr' : null"
                [(ngModel)]="fMax" />
              @if (errors().max_guests) {
                <p id="evMaxErr" class="mt-[6px] text-[13px]" [style.color]="brand.accentColor">{{ errors().max_guests }}</p>
              }
            </div>
          </div>

          <div class="mt-[22px] flex flex-wrap items-center gap-[11px]">
            <button uiButton class="ev-f rounded-full h-[48px] px-[22px] text-[15px] font-semibold disabled:opacity-60"
              [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor"
              [disabled]="creating()" (click)="createEvent()">
              {{ creating() ? 'Saving event...' : 'Save event' }}
            </button>
            <button uiButton variant="secondary" class="ev-f rounded-full h-[48px] px-[22px] text-[14px] border bg-transparent"
              [style.border-color]="line" [style.color]="brand.primaryColor" (click)="closeForm()">Discard</button>
            <span class="text-[12px]" [style.color]="muted">Free to use. No card, no limit on how many events you run.</span>
          </div>
        </div>
      }
    </section>

    @if (toast()) {
      <div class="ev-rise mt-[22px] flex items-start justify-between gap-[14px] rounded-[22px] border px-[22px] py-[14px]"
        role="status" [style.border-color]="brand.accentColor" [style.background-color]="surface">
        <span class="flex items-start gap-[11px] text-[14px]">
          <ui-icon name="CheckCircle" class="h-4 w-4 mt-[2px] shrink-0" aria-hidden="true"></ui-icon>
          {{ toast() }}
        </span>
        <button uiButton variant="secondary" class="ev-f rounded-full h-[32px] w-[32px] shrink-0 border bg-transparent"
          aria-label="Dismiss this message" [style.border-color]="line" [style.color]="brand.primaryColor" (click)="toast.set(null)">
          <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon>
        </button>
      </div>
    }

    @if (syncState() === 'error') {
      <div class="mt-[22px] flex flex-wrap items-center justify-between gap-[14px] rounded-[22px] border px-[22px] py-[14px]"
        role="alert" [style.border-color]="brand.accentColor" [style.background-color]="surface">
        <span class="flex items-start gap-[11px] text-[14px]">
          <ui-icon name="AlertCircle" class="h-4 w-4 mt-[2px] shrink-0" aria-hidden="true"></ui-icon>
          The server did not answer, so this list is the one saved at {{ syncedAt() }}. Nothing you typed was lost.
        </span>
        <button uiButton class="ev-f rounded-full h-[44px] px-[22px] text-[14px]"
          [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" (click)="refresh()">Try again</button>
      </div>
    }

    <section class="mt-[58px]">
      <div class="flex flex-wrap items-end justify-between gap-[14px]">
        <div class="flex flex-wrap items-end gap-[14px]">
          <div>
            <label uiLabel for="evSearch" class="block text-[12px]" [style.color]="muted">Search events</label>
            <div class="relative mt-[6px]">
              <ui-icon name="Search" class="h-4 w-4 absolute left-[16px] top-[14px]" aria-hidden="true"></ui-icon>
              <input uiInput id="evSearch" name="search" class="ev-f h-[44px] w-[230px] max-w-full rounded-[50px] border bg-transparent pl-[44px] pr-[22px] text-[14px]"
                [style.border-color]="line" [style.color]="brand.primaryColor" [(ngModel)]="query" />
            </div>
          </div>
          <div>
            <label uiLabel for="evStatus" class="block text-[12px]" [style.color]="muted">Status</label>
            <select uiSelect id="evStatus" name="status" class="ev-f mt-[6px] h-[44px] w-[180px] rounded-[50px] border bg-transparent px-[22px] text-[14px]"
              [style.border-color]="line" [style.color]="brand.primaryColor" [(ngModel)]="statusFilter">
              <option value="all">All events</option>
              <option value="open">Open</option>
              <option value="full">Full</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <button uiButton variant="secondary" class="ev-f inline-flex items-center gap-[6px] rounded-full h-[44px] px-[22px] text-[13px] border bg-transparent"
          [style.border-color]="line" [style.color]="muted" (click)="refresh()" [disabled]="syncState() === 'loading'">
          <ui-icon name="Clock" class="h-[14px] w-[14px]" aria-hidden="true"></ui-icon>
          {{ syncState() === 'loading' ? 'Refreshing...' : 'Synced ' + syncedAt() }}
        </button>
      </div>

      <h2 class="sr-only">Events you created</h2>

      @if (syncState() === 'loading') {
        <ul class="mt-[22px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading your events">
          @for (s of skeletons; track s) {
            <li class="ev-skel rounded-[22px] border p-[22px]" [style.border-color]="line" [style.background-color]="surface">
              <div class="h-[28px] w-[64px] rounded-full" [style.background-color]="lineStrong"></div>
              <div class="mt-[14px] h-[21px] w-full rounded-full" [style.background-color]="lineStrong"></div>
              <div class="mt-[11px] h-[13px] w-2/3 rounded-full" [style.background-color]="line"></div>
              <div class="mt-[22px] h-[6px] w-full rounded-full" [style.background-color]="line"></div>
            </li>
          }
        </ul>
      } @else if (events().length === 0) {
        <div class="mt-[22px] rounded-[22px] border p-[58px] text-center" [style.border-color]="lineStrong" [style.background-color]="surface">
          <ui-empty title="No events yet" description="Create your first event and we will generate its public RSVP link straight away.">
            <button uiButton class="ev-f rounded-full h-[48px] px-[22px] text-[15px] font-semibold"
              [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" (click)="toggleForm()">Create event</button>
          </ui-empty>
        </div>
      } @else if (visible().length === 0) {
        <div class="mt-[22px] rounded-[22px] border p-[58px] text-center" [style.border-color]="lineStrong" [style.background-color]="surface">
          <ui-empty title="Nothing matches that search" description="Try part of the event name or the place, or put the status back to all events.">
            <button uiButton variant="secondary" class="ev-f rounded-full h-[44px] px-[22px] text-[14px] border bg-transparent"
              [style.border-color]="line" [style.color]="brand.primaryColor" (click)="clearFilters()">Clear search and status</button>
          </ui-empty>
        </div>
      } @else {
        <ul class="mt-[22px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3">
          @for (e of visible(); track e.id) {
            <li class="ev-card rounded-[22px] border overflow-hidden" [class.ev-rise]="e.isNew"
              [style.border-color]="line" [style.background-color]="surface">
              <article class="p-[22px]">
                <div class="flex items-start gap-[14px]">
                  <p class="shrink-0 border-r pr-[14px] text-center" [style.border-color]="line" style="font-variant-numeric: tabular-nums;">
                    <span class="block text-[28px] font-semibold leading-none" [style.color]="e.st === 'cancelled' ? muted : brand.accentColor">{{ e.day }}</span>
                    <span class="mt-[6px] block text-[12px]" [style.color]="muted">{{ e.mon }} {{ e.yr }}</span>
                  </p>
                  <div class="min-w-0">
                    <h3 class="text-[21px] font-semibold leading-[1.2]" [style.font-family]="brand.fontHeading">{{ e.name }}</h3>
                    <p class="mt-[6px] text-[13px]" [style.color]="muted">{{ e.wd }}, {{ e.time }}</p>
                    <p class="text-[13px]" [style.color]="muted">{{ e.place }}</p>
                  </div>
                </div>

                <div class="mt-[22px]" style="font-variant-numeric: tabular-nums;">
                  <div class="h-[6px] w-full rounded-full" [style.background-color]="line">
                    <div class="h-[6px] rounded-full" [style.width.%]="e.pct" [style.background-color]="e.barColor"></div>
                  </div>
                  <p class="mt-[11px] text-[14px]">
                    {{ e.confirmed }} of {{ e.max_guests }} confirmed
                    <span [style.color]="muted">{{ e.capacityNote }}</span>
                  </p>
                </div>
              </article>

              <hr uiSeparator class="border-0 h-px" [style.background-color]="line" />

              <div class="flex flex-wrap items-center justify-between gap-[11px] px-[22px] py-[14px]">
                <span class="inline-flex items-center gap-[6px] rounded-full border px-[11px] py-[6px] text-[12px]"
                  [style.border-color]="e.st === 'open' ? line : brand.accentColor"
                  [style.color]="e.st === 'cancelled' ? muted : brand.primaryColor">
                  <ui-icon [name]="e.icon" class="h-[14px] w-[14px]" aria-hidden="true"></ui-icon>
                  {{ e.label }}
                </span>
                <div class="flex items-center gap-[11px]">
                  <button uiButton variant="secondary" class="ev-f rounded-full h-[40px] px-[14px] text-[13px] border bg-transparent"
                    [style.border-color]="line" [style.color]="brand.primaryColor"
                    [attr.aria-label]="'Open the public RSVP page for ' + e.name"
                    (click)="navigate('public-event-rsvp')">Public page</button>
                  <button uiButton class="ev-f inline-flex items-center gap-[6px] rounded-full h-[40px] px-[14px] text-[13px] font-semibold"
                    [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor"
                    [attr.aria-label]="'Open guest list for ' + e.name"
                    (click)="navigate('event-detail')">
                    Guest list
                    <ui-icon name="ChevronRight" class="h-[14px] w-[14px]" aria-hidden="true"></ui-icon>
                  </button>
                </div>
              </div>
            </li>
          }
        </ul>
      }
    </section>

    <p class="mt-[58px] max-w-[378px] text-[12px]" [style.color]="muted">
      rsvp angular flask is free to use. Guest names and emails stay with the organiser of their event and are never shared.
    </p>
  </div>
</div>
`;

@Component({
  selector: "app-events-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  skeletons = [1, 2, 3];
  months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  syncTimes = ["13:07", "13:19", "13:36"];

  events = signal([
    {
      id: "ev_71",
      name: "Winter Lineup Night",
      event_date: "2026-12-18",
      time: "doors 18:30",
      place: "Bitraf, Oslo",
      max_guests: 60,
      confirmed: 47,
      status: "open",
    },
    {
      id: "ev_68",
      name: "Signals in Practice",
      event_date: "2026-12-19",
      time: "doors 17:00",
      place: "Teknologihuset, Oslo",
      max_guests: 40,
      confirmed: 40,
      status: "open",
    },
    {
      id: "ev_64",
      name: "Ski Trip Briefing",
      event_date: "2026-12-20",
      time: "doors 11:00",
      place: "Frognerseteren, Oslo",
      max_guests: 30,
      confirmed: 18,
      status: "cancelled",
    },
    {
      id: "ev_59",
      name: "New Year Mixer",
      event_date: "2027-01-09",
      time: "doors 19:00",
      place: "Kulturhuset, Oslo",
      max_guests: 120,
      confirmed: 83,
      status: "open",
    },
    {
      id: "ev_55",
      name: "Portfolio Review Evening",
      event_date: "2027-02-05",
      time: "doors 18:00",
      place: "Sentralen, Oslo",
      max_guests: 50,
      confirmed: 12,
      status: "open",
    },
    {
      id: "ev_52",
      name: "Spring Hack Weekend",
      event_date: "2027-03-14",
      time: "doors 09:30",
      place: "Media City, Bergen",
      max_guests: 80,
      confirmed: 0,
      status: "open",
    },
  ]);

  query = signal("");
  statusFilter = signal("all");
  formOpen = signal(false);
  fName = signal("");
  fDate = signal("");
  fPlace = signal("");
  fMax = signal("");
  errors = signal({});
  creating = signal(false);
  toast = signal(null);
  signOutOpen = signal(false);
  syncState = signal("live");
  syncedAt = signal("12:42");
  refreshCount = 0;

  constructor() {
    super();
    // AC-010: a missing or expired session must never let the organiser reach this
    // page; send them back to sign in before anything here renders for them.
    if (!hasActiveSession()) {
      this.navigate("sign-in");
    }
  }

  get line() {
    return "color-mix(in srgb, " + this.brand.primaryColor + " 16%, transparent)";
  }
  get lineStrong() {
    return "color-mix(in srgb, " + this.brand.primaryColor + " 28%, transparent)";
  }
  get muted() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 62%, " + this.brand.backgroundColor + ")"
    );
  }
  get surface() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 5%, " + this.brand.backgroundColor + ")"
    );
  }
  get raised() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 9%, " + this.brand.backgroundColor + ")"
    );
  }

  decorate(e) {
    const st =
      e.status === "cancelled" ? "cancelled" : e.confirmed >= e.max_guests ? "full" : "open";
    const parts = e.event_date.split("-");
    const d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    const left = Math.max(0, e.max_guests - e.confirmed);
    return Object.assign({}, e, {
      st: st,
      label: st === "open" ? "Taking RSVPs" : st === "full" ? "Full" : "Cancelled",
      icon: st === "open" ? "CheckCircle" : st === "full" ? "Users" : "X",
      barColor:
        st === "cancelled"
          ? this.muted
          : st === "full"
            ? this.brand.accentColor
            : this.brand.primaryColor,
      pct: e.max_guests ? Math.min(100, Math.round((e.confirmed / e.max_guests) * 100)) : 0,
      capacityNote:
        st === "cancelled"
          ? ", event cancelled"
          : left === 0
            ? ", no spots left"
            : ", " + left + " spots left",
      day: parts[2],
      mon: this.months[Number(parts[1]) - 1],
      yr: parts[0],
      wd: this.weekdays[d.getUTCDay()],
    });
  }

  visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.statusFilter();
    return this.events()
      .map((e) => this.decorate(e))
      .filter((e) => {
        const matches = q === "" || (e.name + " " + e.place).toLowerCase().indexOf(q) !== -1;
        return matches && (f === "all" || f === e.st);
      });
  });

  openCount = computed(
    () =>
      this.events().filter((e) => e.status !== "cancelled" && e.confirmed < e.max_guests).length,
  );
  guestTotal = computed(() =>
    this.events()
      .filter((e) => e.status !== "cancelled")
      .reduce((n, e) => n + e.confirmed, 0),
  );
  spotsLeft = computed(() =>
    this.events()
      .filter((e) => e.status !== "cancelled")
      .reduce((n, e) => n + Math.max(0, e.max_guests - e.confirmed), 0),
  );

  toggleForm() {
    this.signOutOpen.set(false);
    this.formOpen.set(!this.formOpen());
  }

  closeForm() {
    this.formOpen.set(false);
    this.errors.set({});
  }

  clearFilters() {
    this.query.set("");
    this.statusFilter.set("all");
  }

  createEvent() {
    const name = this.fName().trim();
    const place = this.fPlace().trim();
    const raw = String(this.fMax()).trim();
    const max = Number(raw);
    const errs = {};
    if (!name) {
      errs.name = "Give the event a name your guests will recognise.";
    }
    if (!this.fDate()) {
      errs.event_date = "Pick the date the event takes place.";
    } else if (this.fDate() < "2026-12-11") {
      errs.event_date = "Pick today or a later date. Guests cannot RSVP to a past event.";
    }
    if (!place) {
      errs.place = "Add where guests should turn up.";
    }
    if (!raw || !/^[0-9]+$/.test(raw) || max < 1) {
      errs.max_guests = "Maximum guests must be a whole number of 1 or more.";
    }
    this.errors.set(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    this.creating.set(true);
    setTimeout(() => {
      this.events.update((list) =>
        [
          {
            id: "ev_" + (72 + list.length),
            name: name,
            event_date: this.fDate(),
            time: "doors to be set",
            place: place,
            max_guests: max,
            confirmed: 0,
            status: "open",
            isNew: true,
          },
        ].concat(list),
      );
      this.creating.set(false);
      this.formOpen.set(false);
      this.errors.set({});
      this.toast.set(name + " is open for RSVPs. Its public link is on the event page.");
      this.fName.set("");
      this.fDate.set("");
      this.fPlace.set("");
      this.fMax.set("");
    }, 650);
  }

  refresh() {
    this.syncState.set("loading");
    setTimeout(() => {
      if (this.refreshCount === 0) {
        this.refreshCount = 1;
        this.syncState.set("error");
      } else {
        this.syncState.set("live");
        this.syncedAt.set(
          this.syncTimes[Math.min(this.refreshCount - 1, this.syncTimes.length - 1)],
        );
        this.refreshCount = this.refreshCount + 1;
      }
    }, 700);
  }

  async confirmSignOut() {
    this.signOutOpen.set(false);
    try {
      await api.POST("/auth/logout");
    } catch {
      // The session still ends locally even if the server could not be reached.
    }
    clearSessionToken();
    this.navigate("sign-in");
  }
}
