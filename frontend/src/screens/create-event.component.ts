import { Component, signal } from "@angular/core";

import { api } from "@/api/client";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
import type { components } from "@/api/schema";

type EventOut = components["schemas"]["EventOut"];

interface FormValues {
  name: string;
  date: string;
  place: string;
  maxGuests: string;
}

interface FieldErrors {
  name?: string;
  date?: string;
  place?: string;
  maxGuests?: string;
}

/** AC-012: a required field left blank, or a maximum guest count that is not a positive
 * whole number, is reported against the field it belongs to; nothing is submitted. */
function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim()) errors.name = "Enter a name for the event.";
  if (!values.date.trim()) errors.date = "Enter a date for the event.";
  if (!values.place.trim()) errors.place = "Enter a place for the event.";

  const maxGuests = values.maxGuests.trim();
  if (!maxGuests) {
    errors.maxGuests = "Enter the maximum number of guests.";
  } else if (!/^\d+$/.test(maxGuests) || Number(maxGuests) <= 0) {
    errors.maxGuests = "Enter a positive whole number for the maximum number of guests.";
  }

  return errors;
}

const template = `
<div class="min-h-full w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <div class="mx-auto w-full max-w-[640px] px-[22px] py-[44px]">

    <h1 class="text-[28px] font-semibold" [style.font-family]="brand.fontHeading">Create event</h1>
    <p class="mt-[6px] text-[14px] opacity-80">Fill in the details below. We generate the public RSVP link as soon as you save.</p>

    @if (created()) {
      <div class="mt-[22px] rounded-[22px] border p-[22px]" role="status" data-testid="create-event-success" [style.border-color]="brand.accentColor">
        <p class="text-[15px] font-semibold">Event created.</p>
        <p class="mt-[6px] text-[14px]">{{ created()!.name }}</p>
        <p class="mt-[11px] text-[13px] opacity-80">Public RSVP link</p>
        <a class="text-[14px] underline" [href]="created()!.public_rsvp_link" data-testid="create-event-public-link">{{ created()!.public_rsvp_link }}</a>
        <div class="mt-[22px]">
          <button uiButton variant="secondary" data-testid="create-event-another-btn" (click)="startAnother()">Create another event</button>
        </div>
      </div>
    } @else {
      <form class="mt-[22px] grid gap-[14px]" (submit)="onSubmit($event)" novalidate>

        @if (serverError()) {
          <div role="alert" class="rounded-[14px] border p-[14px] text-[13px]" data-testid="create-event-server-error" [style.border-color]="brand.accentColor">
            {{ serverError() }}
          </div>
        }

        <div>
          <label uiLabel for="ceName" class="block text-[13px]">Event name</label>
          <input uiInput id="ceName" name="name" class="mt-[6px]" data-testid="create-event-name-input"
            [attr.aria-invalid]="errors().name ? 'true' : null"
            [attr.aria-describedby]="errors().name ? 'ceNameErr' : null"
            [value]="name()" (input)="name.set($any($event.target).value)" />
          @if (errors().name) {
            <p id="ceNameErr" class="mt-[6px] text-[13px]" data-testid="create-event-name-error" [style.color]="brand.accentColor">{{ errors().name }}</p>
          }
        </div>

        <div>
          <label uiLabel for="ceDate" class="block text-[13px]">Date</label>
          <input uiInput id="ceDate" name="date" type="date" class="mt-[6px]" data-testid="create-event-date-input"
            [attr.aria-invalid]="errors().date ? 'true' : null"
            [attr.aria-describedby]="errors().date ? 'ceDateErr' : null"
            [value]="date()" (input)="date.set($any($event.target).value)" />
          @if (errors().date) {
            <p id="ceDateErr" class="mt-[6px] text-[13px]" data-testid="create-event-date-error" [style.color]="brand.accentColor">{{ errors().date }}</p>
          }
        </div>

        <div>
          <label uiLabel for="cePlace" class="block text-[13px]">Place</label>
          <input uiInput id="cePlace" name="place" class="mt-[6px]" data-testid="create-event-place-input"
            [attr.aria-invalid]="errors().place ? 'true' : null"
            [attr.aria-describedby]="errors().place ? 'cePlaceErr' : null"
            [value]="place()" (input)="place.set($any($event.target).value)" />
          @if (errors().place) {
            <p id="cePlaceErr" class="mt-[6px] text-[13px]" data-testid="create-event-place-error" [style.color]="brand.accentColor">{{ errors().place }}</p>
          }
        </div>

        <div>
          <label uiLabel for="ceMaxGuests" class="block text-[13px]">Maximum number of guests</label>
          <input uiInput id="ceMaxGuests" name="maxGuests" type="number" min="1" step="1" class="mt-[6px]" data-testid="create-event-max-guests-input"
            [attr.aria-invalid]="errors().maxGuests ? 'true' : null"
            [attr.aria-describedby]="errors().maxGuests ? 'ceMaxGuestsErr' : null"
            [value]="maxGuests()" (input)="maxGuests.set($any($event.target).value)" />
          @if (errors().maxGuests) {
            <p id="ceMaxGuestsErr" class="mt-[6px] text-[13px]" data-testid="create-event-max-guests-error" [style.color]="brand.accentColor">{{ errors().maxGuests }}</p>
          }
        </div>

        <div class="mt-[11px]">
          <button uiButton type="submit" data-testid="create-event-submit-btn" [disabled]="submitting()">
            {{ submitting() ? "Saving event..." : "Create event" }}
          </button>
        </div>
      </form>
    }
  </div>
</div>
`;

@Component({
  selector: "app-create-event-screen",
  imports: [...UI_KIT],
  template,
})
export default class Screen extends ScreenBase {
  protected readonly name = signal("");
  protected readonly date = signal("");
  protected readonly place = signal("");
  protected readonly maxGuests = signal("");

  protected readonly errors = signal<FieldErrors>({});
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly created = signal<EventOut | null>(null);

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await this.submit();
  }

  protected async submit(): Promise<void> {
    const values: FormValues = {
      name: this.name(),
      date: this.date(),
      place: this.place(),
      maxGuests: this.maxGuests(),
    };

    const fieldErrors = validate(values);
    this.errors.set(fieldErrors);
    this.serverError.set(null);

    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    this.submitting.set(true);
    try {
      const { data, error } = await api.POST("/events", {
        body: {
          name: values.name.trim(),
          date: values.date,
          place: values.place.trim(),
          max_guests: Number(values.maxGuests.trim()),
        },
      });

      if (error || !data) {
        this.serverError.set(
          (error as { message?: string } | undefined)?.message ??
            "The event could not be created. Try again.",
        );
        return;
      }

      this.created.set(data);
      this.name.set("");
      this.date.set("");
      this.place.set("");
      this.maxGuests.set("");
      this.errors.set({});
    } catch {
      this.serverError.set("The event could not be created. Try again.");
    } finally {
      this.submitting.set(false);
    }
  }

  protected startAnother(): void {
    this.created.set(null);
  }
}
