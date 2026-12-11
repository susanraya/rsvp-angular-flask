import { provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";

import { api } from "@/api/client";

import Screen from "./create-event.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function setup() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Screen);
  fixture.detectChanges();
  return fixture;
}

describe("Create event", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-011] creates the event and shows the generated public RSVP link on valid input", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    const name = `Winter Social ${crypto.randomUUID()}`;
    const date = "2027-01-15";
    const place = "Community Hall";
    const publicLink = `https://rsvp.example/e/${crypto.randomUUID()}`;

    vi.mocked(api.POST).mockResolvedValue({
      data: {
        id: crypto.randomUUID(),
        organiser_id: crypto.randomUUID(),
        name,
        date,
        place,
        max_guests: 40,
        public_rsvp_link: publicLink,
      },
      error: undefined,
      response: { status: 201 },
    });

    component.name.set(name);
    component.date.set(date);
    component.place.set(place);
    component.maxGuests.set("40");

    await component.submit();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/events", {
      body: { name, date, place, max_guests: 40 },
    });
    expect(component.created()?.public_rsvp_link).toBe(publicLink);

    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.querySelector('[data-testid="create-event-success"]')).not.toBeNull();
    expect(
      compiled.querySelector('[data-testid="create-event-public-link"]')?.textContent,
    ).toContain(publicLink);
  });

  it("[AC-012] shows a validation message for each blank required field and does not submit", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    await component.submit();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.errors().name).toBe("Enter a name for the event.");
    expect(component.errors().date).toBe("Enter a date for the event.");
    expect(component.errors().place).toBe("Enter a place for the event.");
    expect(component.errors().maxGuests).toBe("Enter the maximum number of guests.");

    const compiled: HTMLElement = fixture.nativeElement;
    expect(
      compiled.querySelector('[data-testid="create-event-name-error"]')?.textContent,
    ).toContain("Enter a name for the event.");
  });

  it("[AC-012] rejects a non-positive maximum guest count and does not submit", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    component.name.set("Picnic");
    component.date.set("2027-02-01");
    component.place.set("Park");
    component.maxGuests.set("0");

    await component.submit();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.errors().maxGuests).toBe(
      "Enter a positive whole number for the maximum number of guests.",
    );
  });

  it("[AC-012] rejects a non-numeric maximum guest count and does not submit", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    component.name.set("Picnic");
    component.date.set("2027-02-01");
    component.place.set("Park");
    component.maxGuests.set("many");

    await component.submit();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.errors().maxGuests).toBe(
      "Enter a positive whole number for the maximum number of guests.",
    );
  });

  it("[AC-012] shows a server error message and does not show the success state when the API rejects the submission", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    component.name.set("Picnic");
    component.date.set("2027-02-01");
    component.place.set("Park");
    component.maxGuests.set("10");

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "VALIDATION_ERROR", message: "The event could not be created." },
      response: { status: 422 },
    });

    await component.submit();
    await fixture.whenStable();

    expect(component.created()).toBeNull();
    expect(component.serverError()).toBe("The event could not be created.");

    const compiled: HTMLElement = fixture.nativeElement;
    expect(
      compiled.querySelector('[data-testid="create-event-server-error"]')?.textContent,
    ).toContain("The event could not be created.");
  });
});
