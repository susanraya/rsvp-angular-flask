// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<style>
@keyframes rsvpRise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes rsvpFade{from{opacity:0}to{opacity:1}}
.rsvp-rise{animation:rsvpRise 450ms cubic-bezier(0.2,0.7,0.2,1) both}
.rsvp-fade{animation:rsvpFade 450ms cubic-bezier(0.2,0.7,0.2,1) both}
@media (prefers-reduced-motion: reduce){.rsvp-rise,.rsvp-fade{animation:none}*{transition-duration:1ms!important}}
</style>
<div class="min-h-screen w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody" style="font-variant-numeric: tabular-nums;">
  <div class="mx-auto w-full max-w-[1180px] px-[14px] py-[22px] sm:px-[22px]">

    <nav aria-label="Breadcrumb" class="mb-[14px]">
      <ol class="flex flex-wrap items-center gap-[6px] text-[13px]">
        <li>
          <button type="button" class="min-h-[44px] rounded-full px-[11px] underline underline-offset-4 transition-opacity duration-[450ms] hover:opacity-70 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.outline-color]="brand.accentColor" (click)="navigate('events')">My events</button>
        </li>
        <li aria-hidden="true" class="opacity-50"><ui-icon name="ChevronRight" class="h-3 w-3"></ui-icon></li>
        <li aria-current="page" class="px-[6px]" [style.color]="muted">{{ ev().name }}</li>
      </ol>
    </nav>

    @switch (pageState()) {
      @case ('denied') {
        <section class="rsvp-fade rounded-[50px] border p-[22px] sm:p-[58px]" [style.border-color]="line" [style.background-color]="panel">
          <h1 class="text-[28px] font-bold" [style.font-family]="brand.fontHeading">This event isn't yours to open</h1>
          <p class="mt-[14px] max-w-[52ch] text-[15px] leading-[1.5]" [style.color]="muted">Only the organiser who created an event can see its guest list, edit it or export it. Ask them to add the details you need, or go back to the events on your own account.</p>
          <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" class="mt-[22px]" (click)="navigate('events')">Back to my events</button>
        </section>
      }
      @case ('error') {
        <section class="rsvp-fade rounded-[50px] border p-[22px] sm:p-[58px]" [style.border-color]="line" [style.background-color]="panel">
          <h1 class="text-[28px] font-bold" [style.font-family]="brand.fontHeading">The guest list didn't come back</h1>
          <p class="mt-[14px] max-w-[52ch] text-[15px] leading-[1.5]" [style.color]="muted">The server closed the connection while loading this event. Nothing was changed: every RSVP is still recorded. Try again, and if it keeps failing the event is still reachable from your events list.</p>
          <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" class="mt-[22px]" (click)="pageState.set('ready')">Try loading again</button>
        </section>
      }
      @default {

      <header class="grid grid-cols-1 gap-[22px] rounded-[50px] border p-[22px] sm:p-[58px] lg:grid-cols-12" [style.border-color]="line" [style.background-color]="panel">
        <div class="lg:col-span-7">
          <div class="flex flex-wrap items-center gap-[11px]">
            <span class="inline-flex min-h-[28px] items-center gap-[6px] rounded-full border px-[14px] text-[13px] font-semibold" [style.border-color]="ev().status === 'cancelled' ? line : brand.accentColor" [style.background-color]="ev().status === 'cancelled' ? 'transparent' : tint">
              <ui-icon [name]="ev().status === 'cancelled' ? 'X' : 'CheckCircle'" class="h-4 w-4" aria-hidden="true"></ui-icon>
              {{ ev().status === 'cancelled' ? 'Cancelled' : 'Open for RSVPs' }}
            </span>
            <span class="text-[12px]" [style.color]="muted">Created 14 Nov 2026 by you</span>
          </div>
          <h1 class="mt-[11px] text-[28px] font-bold leading-[1.15]" [style.font-family]="brand.fontHeading">{{ ev().name }}</h1>
          <dl class="mt-[22px] grid gap-[14px] sm:grid-cols-2">
            <div>
              <dt class="text-[12px]" [style.color]="muted">Date</dt>
              <dd class="mt-[6px] text-[15px]">{{ fmtDate(ev().event_date) }}</dd>
            </div>
            <div>
              <dt class="text-[12px]" [style.color]="muted">Place</dt>
              <dd class="mt-[6px] text-[15px]">{{ ev().place }}</dd>
            </div>
          </dl>

          <div class="mt-[22px] flex flex-wrap items-center gap-[11px] rounded-[50px] border p-[11px]" [style.border-color]="line">
            <span class="truncate px-[11px] text-[13px]" [style.color]="muted">{{ publicUrl() }}</span>
            <span class="flex flex-wrap gap-[11px] sm:ml-auto">
              <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="copyLink()">
                <ui-icon name="Check" class="h-4 w-4" aria-hidden="true"></ui-icon>Copy RSVP link
              </button>
              <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.accentColor" (click)="navigate('public-event-rsvp')">Open public page</button>
            </span>
          </div>
          @if (ev().status === 'cancelled') {
            <p class="rsvp-fade mt-[14px] text-[13px] leading-[1.5]" [style.color]="muted">This event is cancelled. The public page no longer takes RSVPs and the guests below were emailed a cancellation notice.</p>
          }
        </div>

        <div class="lg:col-span-5">
          <div class="rounded-[50px] border p-[22px]" [style.border-color]="line" [style.background-color]="panel2">
            <h2 class="text-[13px] font-semibold" [style.color]="muted">Guests confirmed</h2>
            <p class="mt-[6px] flex items-baseline gap-[6px]">
              <span class="text-[28px] font-bold">{{ confirmedCount() }}</span>
              <span class="text-[15px]" [style.color]="muted">of {{ ev().max_guests }} spots</span>
            </p>
            <ul class="mt-[14px] flex flex-wrap gap-[6px]" aria-hidden="true">
              @for (s of segments(); track s.i) {
                <li class="h-[22px] w-[10px] rounded-full border transition-colors duration-[700ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]" [style.border-color]="s.on ? brand.accentColor : line" [style.background-color]="s.on ? brand.accentColor : 'transparent'"></li>
              }
            </ul>
            <p class="mt-[14px] text-[13px]" [style.color]="muted">{{ spotsLeft() }} spots still open. Guests who cancel free their spot again.</p>
          </div>
        </div>
      </header>

      <div class="mt-[22px] flex flex-wrap items-stretch gap-[22px] rounded-[50px] border px-[22px] py-[14px]" [style.border-color]="line">
        <p class="pr-[22px] text-[13px]" [style.color]="muted">Confirmed <span class="ml-[6px] text-[15px] font-semibold" [style.color]="brand.primaryColor">{{ confirmedCount() }}</span></p>
        <p class="border-l pl-[22px] text-[13px]" [style.border-color]="line" [style.color]="muted">Cancelled or removed <span class="ml-[6px] text-[15px] font-semibold" [style.color]="brand.primaryColor">{{ guests().length - confirmedCount() }}</span></p>
        <button type="button" class="min-h-[44px] rounded-full border-l pl-[22px] pr-[11px] text-left text-[13px] underline underline-offset-4 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.border-color]="line" [style.color]="muted" [style.outline-color]="brand.accentColor" (click)="tab.set('email')">
          Email failures <span class="ml-[6px] text-[15px] font-semibold" [style.color]="failedCount() ? brand.accentColor : brand.primaryColor">{{ failedCount() }}</span>
        </button>
      </div>

      @if (toast()) {
        <p role="status" class="rsvp-rise mt-[14px] flex items-center gap-[11px] rounded-full border px-[22px] py-[11px] text-[14px]" [style.border-color]="brand.accentColor" [style.background-color]="tint">
          <ui-icon name="CheckCircle" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
          <span>{{ toast() }}</span>
          <button type="button" class="ml-auto min-h-[44px] rounded-full px-[11px] text-[13px] underline underline-offset-4 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.outline-color]="brand.primaryColor" (click)="toast.set(null)" aria-label="Dismiss message">Dismiss</button>
        </p>
      }

      <div role="tablist" aria-label="Event sections" class="mt-[22px] flex flex-wrap gap-[11px]">
        @for (t of tabs; track t.key) {
          <button type="button" role="tab" [id]="'tab-' + t.key" [attr.aria-selected]="tab() === t.key" [attr.aria-controls]="'panel-' + t.key" [attr.tabindex]="tab() === t.key ? 0 : -1" class="min-h-[44px] rounded-full border px-[22px] text-[14px] font-semibold transition-all duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.border-color]="tab() === t.key ? brand.accentColor : line" [style.background-color]="tab() === t.key ? brand.accentColor : 'transparent'" [style.outline-color]="brand.primaryColor" (click)="tab.set(t.key)">{{ t.label }}</button>
        }
      </div>

      @if (tab() === 'guests') {
        <section id="panel-guests" role="tabpanel" aria-labelledby="tab-guests" tabindex="0" class="rsvp-fade mt-[14px] rounded-[22px] border" [style.border-color]="line" [style.background-color]="panel">
          <div class="flex flex-wrap items-end gap-[14px] p-[22px]">
            <div class="min-w-[200px] grow">
              <label uiLabel for="guest-search" class="block text-[12px]" [style.color]="muted">Search guests</label>
              <input uiInput id="guest-search" name="guest-search" type="search" [(ngModel)]="query" placeholder="Name or email" class="mt-[6px] min-h-[44px] w-full rounded-[50px] border px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor">
            </div>
            <div>
              <label uiLabel for="guest-status" class="block text-[12px]" [style.color]="muted">Show</label>
              <select uiSelect id="guest-status" name="guest-status" [(ngModel)]="statusFilter" class="mt-[6px] min-h-[44px] rounded-[50px] border px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor">
                <option value="all">Everyone</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled by guest</option>
                <option value="removed">Removed by me</option>
              </select>
            </div>
            <div class="flex flex-wrap gap-[11px]">
              <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.accentColor" (click)="refresh()">
                <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>Refresh
              </button>
              <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.accentColor" (click)="exportCsv()">
                <ui-icon name="Download" class="h-4 w-4" aria-hidden="true"></ui-icon>Export CSV
              </button>
            </div>
          </div>

          <hr uiSeparator class="border-t" [style.border-color]="line">

          @if (listState() === 'loading') {
            <ul class="divide-y p-[22px]" [style.border-color]="line" aria-live="polite">
              <li class="sr-only">Loading the guest list</li>
              @for (r of [1,2,3,4]; track r) {
                <li class="flex items-center gap-[14px] py-[14px]">
                  <span class="h-[44px] w-[44px] shrink-0 animate-pulse rounded-full border" [style.border-color]="line" [style.background-color]="panel2"></span>
                  <span class="h-[14px] w-[40%] animate-pulse rounded-full" [style.background-color]="panel2"></span>
                  <span class="ml-auto h-[14px] w-[88px] animate-pulse rounded-full" [style.background-color]="panel2"></span>
                </li>
              }
            </ul>
          } @else if (shown().length === 0 && guests().length === 0) {
            <div class="p-[22px] sm:p-[58px]">
              <h3 class="text-[21px] font-bold" [style.font-family]="brand.fontHeading">No one has RSVP'd yet</h3>
              <p class="mt-[11px] max-w-[52ch] text-[15px] leading-[1.5]" [style.color]="muted">Share the public link and names will land here as guests sign up. You'll see each guest's name, email and the running count against your maximum.</p>
              <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" class="mt-[22px]" (click)="copyLink()">Copy RSVP link</button>
            </div>
          } @else if (shown().length === 0) {
            <div class="p-[22px] sm:p-[58px]">
              <h3 class="text-[21px] font-bold" [style.font-family]="brand.fontHeading">Nobody matches that</h3>
              <p class="mt-[11px] max-w-[52ch] text-[15px] leading-[1.5]" [style.color]="muted">No guest on this event matches "{{ query() }}" with the filter you picked. Check the spelling, or widen the filter to everyone.</p>
              <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.accentColor" class="mt-[22px]" (click)="clearSearch()">Clear search and filter</button>
            </div>
          } @else {
            <table uiTable class="w-full border-collapse text-left" style="font-variant-numeric: tabular-nums;">
              <caption class="px-[22px] pt-[14px] text-left text-[13px]" [style.color]="muted">{{ shown().length }} of {{ guests().length }} RSVPs shown. {{ confirmedCount() }} confirmed against a maximum of {{ ev().max_guests }}.</caption>
              <thead uiTHead>
                <tr uiTR class="border-b" [style.border-color]="line">
                  <th uiTH scope="col" class="px-[22px] py-[11px] text-[12px] font-semibold" [style.color]="muted">Guest</th>
                  <th uiTH scope="col" class="hidden px-[22px] py-[11px] text-[12px] font-semibold md:table-cell" [style.color]="muted">Email</th>
                  <th uiTH scope="col" class="hidden px-[22px] py-[11px] text-[12px] font-semibold sm:table-cell" [style.color]="muted">RSVP'd</th>
                  <th uiTH scope="col" class="px-[22px] py-[11px] text-[12px] font-semibold" [style.color]="muted">Status</th>
                  <th uiTH scope="col" class="px-[22px] py-[11px] text-right text-[12px] font-semibold" [style.color]="muted">Action</th>
                </tr>
              </thead>
              <tbody uiTBody>
                @for (g of shown(); track g.id) {
                  <tr uiTR class="rsvp-fade border-b align-middle" [style.border-color]="line">
                    <td uiTD class="px-[22px] py-[14px] text-[15px]">
                      <span class="flex items-center gap-[11px]">
                        <span aria-hidden="true" class="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold" [style.border-color]="line" [style.background-color]="panel2">{{ initials(g.guest_name) }}</span>
                        <span>
                          <span class="block">{{ g.guest_name }}</span>
                          <span class="block text-[13px] md:hidden" [style.color]="muted">{{ g.guest_email }}</span>
                        </span>
                      </span>
                    </td>
                    <td uiTD class="hidden px-[22px] py-[14px] text-[14px] md:table-cell" [style.color]="muted">{{ g.guest_email }}</td>
                    <td uiTD class="hidden px-[22px] py-[14px] text-[14px] sm:table-cell" [style.color]="muted">{{ g.created_at }}</td>
                    <td uiTD class="px-[22px] py-[14px]">
                      <span uiBadge class="inline-flex min-h-[28px] items-center gap-[6px] rounded-full border px-[14px] text-[13px]" [style.border-color]="g.status === 'confirmed' ? brand.accentColor : line" [style.background-color]="g.status === 'confirmed' ? tint : 'transparent'" [style.color]="brand.primaryColor">
                        <ui-icon [name]="statusIcon(g.status)" class="h-4 w-4" aria-hidden="true"></ui-icon>{{ statusLabel(g.status) }}
                      </span>
                    </td>
                    <td uiTD class="px-[22px] py-[14px] text-right">
                      @if (g.status !== 'confirmed') {
                        <span class="text-[13px]" [style.color]="muted">Spot freed</span>
                      } @else if (removeId() === g.id) {
                        <span class="rsvp-rise inline-flex flex-wrap items-center justify-end gap-[11px]" role="group" [attr.aria-label]="'Confirm removing ' + g.guest_name" (keydown.escape)="removeId.set(null)">
                          <span class="text-[13px]" [style.color]="muted">Remove and email them?</span>
                          <button type="button" class="min-h-[44px] rounded-full border px-[14px] text-[13px] font-semibold outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.border-color]="brand.accentColor" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="removeGuest(g)">Remove</button>
                          <button type="button" class="min-h-[44px] rounded-full border px-[14px] text-[13px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.border-color]="line" [style.outline-color]="brand.accentColor" (click)="removeId.set(null)">Keep</button>
                        </span>
                      } @else {
                        <button type="button" class="min-h-[44px] rounded-full border px-[14px] text-[13px] transition-opacity duration-[450ms] hover:opacity-70 disabled:opacity-40 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.border-color]="line" [style.outline-color]="brand.accentColor" [disabled]="ev().status === 'cancelled'" [attr.aria-label]="'Remove ' + g.guest_name + ' from this event'" (click)="removeId.set(g.id)">
                          <ui-icon name="Trash" class="mr-[6px] inline h-4 w-4" aria-hidden="true"></ui-icon>Remove
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }

          <p class="px-[22px] py-[14px] text-[12px] leading-[1.5]" [style.color]="muted">Guest names and emails on this event are visible only to you. They are never shared with other organisers or passed to anyone else.</p>
        </section>
      }

      @if (tab() === 'details') {
        <section id="panel-details" role="tabpanel" aria-labelledby="tab-details" tabindex="0" class="rsvp-fade mt-[14px] grid gap-[22px] lg:grid-cols-12">
          <div uiCard class="rounded-[22px] border p-[22px] lg:col-span-7" [style.border-color]="line" [style.background-color]="panel">
            <h2 uiCardTitle class="text-[21px] font-bold" [style.font-family]="brand.fontHeading">Event details</h2>
            @if (!editing()) {
              <dl class="mt-[22px] grid gap-[14px] sm:grid-cols-2">
                <div><dt class="text-[12px]" [style.color]="muted">Name</dt><dd class="mt-[6px] text-[15px]">{{ ev().name }}</dd></div>
                <div><dt class="text-[12px]" [style.color]="muted">Date</dt><dd class="mt-[6px] text-[15px]">{{ fmtDate(ev().event_date) }}</dd></div>
                <div><dt class="text-[12px]" [style.color]="muted">Place</dt><dd class="mt-[6px] text-[15px]">{{ ev().place }}</dd></div>
                <div><dt class="text-[12px]" [style.color]="muted">Maximum guests</dt><dd class="mt-[6px] text-[15px]">{{ ev().max_guests }}</dd></div>
              </dl>
              <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" class="mt-[22px] disabled:opacity-40" [disabled]="ev().status === 'cancelled'" (click)="startEdit()">
                <ui-icon name="Edit" class="h-4 w-4" aria-hidden="true"></ui-icon>Edit details
              </button>
              @if (ev().status === 'cancelled') {
                <p class="mt-[11px] text-[13px]" [style.color]="muted">A cancelled event can't be edited. Create a new event if the plans come back.</p>
              }
            } @else {
              <form class="mt-[22px] grid gap-[14px] sm:grid-cols-2" (ngSubmit)="saveEdit()">
                <div class="sm:col-span-2">
                  <label uiLabel for="f-name" class="block text-[12px]" [style.color]="muted">Event name</label>
                  <input uiInput id="f-name" name="f-name" type="text" [(ngModel)]="fName" class="mt-[6px] min-h-[44px] w-full rounded-[50px] border px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="errors().name ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor" [attr.aria-describedby]="errors().name ? 'e-name' : null">
                  @if (errors().name) { <p id="e-name" class="mt-[6px] px-[22px] text-[13px]" [style.color]="brand.primaryColor"><ui-icon name="AlertCircle" class="mr-[6px] inline h-4 w-4" aria-hidden="true"></ui-icon>{{ errors().name }}</p> }
                </div>
                <div>
                  <label uiLabel for="f-date" class="block text-[12px]" [style.color]="muted">Date and start time</label>
                  <input uiInput id="f-date" name="f-date" type="datetime-local" [(ngModel)]="fDate" class="mt-[6px] min-h-[44px] w-full rounded-[50px] border px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="errors().date ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor" [attr.aria-describedby]="errors().date ? 'e-date' : null">
                  @if (errors().date) { <p id="e-date" class="mt-[6px] px-[22px] text-[13px]"><ui-icon name="AlertCircle" class="mr-[6px] inline h-4 w-4" aria-hidden="true"></ui-icon>{{ errors().date }}</p> }
                </div>
                <div>
                  <label uiLabel for="f-max" class="block text-[12px]" [style.color]="muted">Maximum guests</label>
                  <input uiInput id="f-max" name="f-max" type="number" min="1" step="1" [(ngModel)]="fMax" class="mt-[6px] min-h-[44px] w-full rounded-[50px] border px-[22px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="errors().max ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor" [attr.aria-describedby]="errors().max ? 'e-max' : null">
                  @if (errors().max) { <p id="e-max" class="mt-[6px] px-[22px] text-[13px] leading-[1.5]"><ui-icon name="AlertCircle" class="mr-[6px] inline h-4 w-4" aria-hidden="true"></ui-icon>{{ errors().max }}</p> }
                </div>
                <div class="sm:col-span-2">
                  <label uiLabel for="f-place" class="block text-[12px]" [style.color]="muted">Place</label>
                  <textarea uiTextarea id="f-place" name="f-place" rows="2" [(ngModel)]="fPlace" class="mt-[6px] w-full rounded-[22px] border px-[22px] py-[11px] text-[15px] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" [style.background-color]="brand.backgroundColor" [style.border-color]="errors().place ? brand.accentColor : line" [style.color]="brand.primaryColor" [style.outline-color]="brand.accentColor" [attr.aria-describedby]="errors().place ? 'e-place' : null"></textarea>
                  @if (errors().place) { <p id="e-place" class="mt-[6px] px-[22px] text-[13px]"><ui-icon name="AlertCircle" class="mr-[6px] inline h-4 w-4" aria-hidden="true"></ui-icon>{{ errors().place }}</p> }
                </div>
                <div class="flex flex-wrap gap-[11px] sm:col-span-2">
                  <button type="submit" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor">Save changes</button>
                  <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.accentColor" (click)="editing.set(false)">Discard</button>
                </div>
              </form>
            }
          </div>

          <div class="rounded-[22px] border p-[22px] lg:col-span-5" [style.border-color]="line">
            <h2 class="text-[21px] font-bold" [style.font-family]="brand.fontHeading">Cancel this event</h2>
            <p class="mt-[11px] text-[14px] leading-[1.5]" [style.color]="muted">Cancelling closes the public page and emails a cancellation notice to every confirmed guest. It can't be undone.</p>
            @if (ev().status === 'cancelled') {
              <p class="mt-[22px] text-[14px]">Cancelled on 11 Dec 2026. Notices went to {{ guests().length - confirmedCount() }} guests.</p>
            } @else if (!confirmCancel()) {
              <button type="button" [class]="btnGhost" [style.border-color]="brand.accentColor" [style.outline-color]="brand.primaryColor" class="mt-[22px]" (click)="confirmCancel.set(true)">Cancel event</button>
            } @else {
              <div role="alertdialog" aria-labelledby="cancel-head" class="rsvp-rise mt-[22px] rounded-[22px] border p-[22px]" [style.border-color]="brand.accentColor" [style.background-color]="tint" (keydown.escape)="confirmCancel.set(false)">
                <h3 id="cancel-head" class="text-[15px] font-semibold">Cancel and notify {{ confirmedCount() }} guests?</h3>
                <p class="mt-[11px] text-[13px] leading-[1.5]">New RSVPs stop straight away and everyone on the list gets an email.</p>
                <div class="mt-[14px] flex flex-wrap gap-[11px]">
                  <button type="button" [class]="btnPrimary" [style.background-color]="brand.accentColor" [style.color]="brand.primaryColor" [style.outline-color]="brand.primaryColor" (click)="cancelEvent()">Yes, cancel event</button>
                  <button type="button" [class]="btnGhost" [style.border-color]="line" [style.outline-color]="brand.primaryColor" (click)="confirmCancel.set(false)">Keep it running</button>
                </div>
              </div>
            }
          </div>
        </section>
      }

      @if (tab() === 'email') {
        <section id="panel-email" role="tabpanel" aria-labelledby="tab-email" tabindex="0" class="rsvp-fade mt-[14px] rounded-[22px] border p-[22px]" [style.border-color]="line" [style.background-color]="panel">
          <h2 class="text-[21px] font-bold" [style.font-family]="brand.fontHeading">Email delivery</h2>
          <p class="mt-[11px] max-w-[60ch] text-[14px] leading-[1.5]" [style.color]="muted">Every confirmation, removal and cancellation email for this event goes out through the transactional email provider. A failed send never removes a guest's spot.</p>
          <ul class="mt-[22px] divide-y" [style.border-color]="line">
            @for (m of emails(); track m.id) {
              <li class="rsvp-fade flex flex-wrap items-center gap-[11px] py-[14px]">
                <span class="min-w-[200px] grow">
                  <span class="block text-[15px]">{{ m.recipient }}</span>
                  <span class="block text-[13px]" [style.color]="muted">{{ emailType(m.email_type) }}, {{ m.created_at }}</span>
                  @if (m.error_detail) { <span class="mt-[6px] block text-[13px]">{{ m.error_detail }}</span> }
                </span>
                <span uiBadge class="inline-flex min-h-[28px] items-center gap-[6px] rounded-full border px-[14px] text-[13px]" [style.border-color]="m.status === 'failed' ? brand.accentColor : line" [style.background-color]="m.status === 'failed' ? tint : 'transparent'" [style.color]="brand.primaryColor">
                  <ui-icon [name]="m.status === 'failed' ? 'AlertCircle' : (m.status === 'queued' ? 'Clock' : 'Check')" class="h-4 w-4" aria-hidden="true"></ui-icon>{{ m.status === 'failed' ? 'Failed' : (m.status === 'queued' ? 'Queued' : 'Delivered') }}
                </span>
              </li>
            }
          </ul>
        </section>
      }

      }
    }
  </div>
</div>
`;

@Component({
  selector: "app-event-detail-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  get line() {
    return "color-mix(in srgb, " + this.brand.primaryColor + " 16%, transparent)";
  }
  get muted() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 74%, " + this.brand.backgroundColor + ")"
    );
  }
  get panel() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 4%, " + this.brand.backgroundColor + ")"
    );
  }
  get panel2() {
    return (
      "color-mix(in srgb, " + this.brand.primaryColor + " 8%, " + this.brand.backgroundColor + ")"
    );
  }
  get tint() {
    return (
      "color-mix(in srgb, " + this.brand.accentColor + " 26%, " + this.brand.backgroundColor + ")"
    );
  }

  btnPrimary =
    "inline-flex min-h-[44px] items-center justify-center gap-[6px] rounded-full px-[22px] text-[14px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-90 active:opacity-80 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  btnGhost =
    "inline-flex min-h-[44px] items-center justify-center gap-[6px] rounded-full border px-[22px] text-[14px] font-semibold transition-opacity duration-[450ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:opacity-70 disabled:opacity-40 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  tabs = [
    { key: "guests", label: "Guest list" },
    { key: "details", label: "Event details" },
    { key: "email", label: "Email delivery" },
  ];

  pageState = signal("ready");
  listState = signal("ready");
  tab = signal("guests");
  query = signal("");
  statusFilter = signal("all");
  editing = signal(false);
  confirmCancel = signal(false);
  removeId = signal(null);
  toast = signal(null);
  errors = signal({});

  ev = signal({
    id: "ev_4821",
    name: "Winter Frontend Sessions",
    event_date: "2027-01-22T19:00",
    place: "Werkstatt Kreuzberg, Oranienstrasse 44, Berlin",
    max_guests: 24,
    status: "open",
    public_token: "wk3f-2m8q-ra7v",
  });

  guests = signal([
    {
      id: "r1",
      guest_name: "Lena Hofmann",
      guest_email: "lena.hofmann@posteo.de",
      status: "confirmed",
      created_at: "4 Dec 2026",
    },
    {
      id: "r2",
      guest_name: "Tomas Ribeiro",
      guest_email: "t.ribeiro@correio.pt",
      status: "confirmed",
      created_at: "5 Dec 2026",
    },
    {
      id: "r3",
      guest_name: "Aylin Demir",
      guest_email: "aylin.demir@mailbox.org",
      status: "cancelled",
      created_at: "5 Dec 2026",
    },
    {
      id: "r4",
      guest_name: "Jonas Brandt",
      guest_email: "jonas.brandt@web.de",
      status: "confirmed",
      created_at: "6 Dec 2026",
    },
    {
      id: "r5",
      guest_name: "Priya Nandakumar",
      guest_email: "priya.n@kodio.dev",
      status: "confirmed",
      created_at: "7 Dec 2026",
    },
    {
      id: "r6",
      guest_name: "Mert Yilmaz",
      guest_email: "mert.yilmaz@gmx.net",
      status: "removed",
      created_at: "7 Dec 2026",
    },
    {
      id: "r7",
      guest_name: "Sofia Keller",
      guest_email: "sofia.keller@bluewin.ch",
      status: "confirmed",
      created_at: "9 Dec 2026",
    },
    {
      id: "r8",
      guest_name: "Oskar Lindqvist",
      guest_email: "oskar.l@nordsken.se",
      status: "confirmed",
      created_at: "10 Dec 2026",
    },
  ]);

  emails = signal([
    {
      id: "m1",
      recipient: "oskar.l@nordsken.se",
      email_type: "rsvp_confirmation",
      status: "failed",
      error_detail: "Provider returned 550: mailbox unavailable. The spot is still reserved.",
      created_at: "10 Dec 2026, 09:14",
    },
    {
      id: "m2",
      recipient: "sofia.keller@bluewin.ch",
      email_type: "rsvp_confirmation",
      status: "sent",
      error_detail: "",
      created_at: "9 Dec 2026, 18:02",
    },
    {
      id: "m3",
      recipient: "mert.yilmaz@gmx.net",
      email_type: "guest_removed",
      status: "sent",
      error_detail: "",
      created_at: "7 Dec 2026, 11:47",
    },
    {
      id: "m4",
      recipient: "priya.n@kodio.dev",
      email_type: "rsvp_confirmation",
      status: "queued",
      error_detail: "",
      created_at: "7 Dec 2026, 08:30",
    },
  ]);

  fName = signal("");
  fDate = signal("");
  fPlace = signal("");
  fMax = signal("");

  confirmed = computed(() => this.guests().filter((g) => g.status === "confirmed"));
  confirmedCount = computed(() => this.confirmed().length);
  spotsLeft = computed(() => Math.max(0, this.ev().max_guests - this.confirmedCount()));
  failedCount = computed(() => this.emails().filter((m) => m.status === "failed").length);
  publicUrl = computed(() => "rsvp-angular-flask.app/e/" + this.ev().public_token);
  segments = computed(() => {
    const n = this.ev().max_guests;
    const c = this.confirmedCount();
    const out = [];
    for (let i = 0; i < n; i++) out.push({ i: i, on: i < c });
    return out;
  });
  shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.statusFilter();
    return this.guests().filter((g) => {
      const okStatus = f === "all" || g.status === f;
      const okQuery =
        !q || g.guest_name.toLowerCase().includes(q) || g.guest_email.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  });

  fmtDate(v) {
    const d = new Date(v);
    const day = d.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return day + ", " + time;
  }
  initials(name) {
    return name
      .split(" ")
      .map((p) => p.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  statusLabel(s) {
    return s === "confirmed"
      ? "Confirmed"
      : s === "cancelled"
        ? "Cancelled by guest"
        : "Removed by me";
  }
  statusIcon(s) {
    return s === "confirmed" ? "Check" : s === "cancelled" ? "X" : "Trash";
  }
  emailType(t) {
    if (t === "rsvp_confirmation") return "RSVP confirmation";
    if (t === "guest_removed") return "Removal notice";
    return "Cancellation notice";
  }
  clearSearch() {
    this.query.set("");
    this.statusFilter.set("all");
  }
  copyLink() {
    this.toast.set("Public RSVP link copied: " + this.publicUrl());
  }
  exportCsv() {
    const n = this.confirmedCount();
    this.toast.set(
      n
        ? "guest-list-winter-frontend-sessions.csv downloaded with " + n + " confirmed guests."
        : "guest-list-winter-frontend-sessions.csv downloaded with column headers only.",
    );
  }
  refresh() {
    this.listState.set("loading");
    setTimeout(() => {
      this.listState.set("ready");
      this.toast.set(
        "Guest list up to date. " +
          this.confirmedCount() +
          " confirmed, " +
          this.spotsLeft() +
          " spots open.",
      );
    }, 600);
  }
  startEdit() {
    const e = this.ev();
    this.fName.set(e.name);
    this.fDate.set(e.event_date);
    this.fPlace.set(e.place);
    this.fMax.set(String(e.max_guests));
    this.errors.set({});
    this.editing.set(true);
  }
  saveEdit() {
    const errs = {};
    const name = this.fName().trim();
    const place = this.fPlace().trim();
    const max = Number(this.fMax());
    const count = this.confirmedCount();
    if (!name) errs.name = "Add a name your guests will recognise.";
    if (!this.fDate()) errs.date = "Choose the date and start time.";
    if (!place) errs.place = "Add where guests should turn up.";
    if (!this.fMax() || !Number.isInteger(max) || max < 1)
      errs.max = "Use a whole number of guests, 1 or more.";
    else if (max < count)
      errs.max =
        "You already have " +
        count +
        " confirmed guests. The maximum cannot go below " +
        count +
        ". No RSVPs were removed.";
    this.errors.set(errs);
    if (Object.keys(errs).length) return;
    this.ev.set({
      ...this.ev(),
      name: name,
      event_date: this.fDate(),
      place: place,
      max_guests: max,
    });
    this.editing.set(false);
    this.toast.set("Details saved. The public RSVP page shows them now.");
  }
  cancelEvent() {
    const notified = this.confirmed();
    this.ev.set({ ...this.ev(), status: "cancelled" });
    this.guests.set(
      this.guests().map((g) => (g.status === "confirmed" ? { ...g, status: "cancelled" } : g)),
    );
    this.emails.set([
      ...notified.map((g, i) => ({
        id: "mc" + i,
        recipient: g.guest_email,
        email_type: "event_cancelled",
        status: "queued",
        error_detail: "",
        created_at: "11 Dec 2026, 16:40",
      })),
      ...this.emails(),
    ]);
    this.confirmCancel.set(false);
    this.toast.set(
      "Event cancelled. Cancellation notices queued to " +
        notified.length +
        " guests, and the public page is closed.",
    );
  }
  removeGuest(g) {
    this.guests.set(this.guests().map((x) => (x.id === g.id ? { ...x, status: "removed" } : x)));
    this.emails.set([
      {
        id: "mr" + g.id,
        recipient: g.guest_email,
        email_type: "guest_removed",
        status: "queued",
        error_detail: "",
        created_at: "11 Dec 2026, 16:41",
      },
      ...this.emails(),
    ]);
    this.removeId.set(null);
    this.toast.set(
      g.guest_name +
        " removed. A notice is on its way and the spot is free again, " +
        this.spotsLeft() +
        " now open.",
    );
  }
}
