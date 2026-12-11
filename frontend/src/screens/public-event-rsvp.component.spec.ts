import { provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";

import Screen from "./public-event-rsvp.component";

function setup() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Screen);
  fixture.detectChanges();
  return fixture;
}

describe("Public RSVP page: no-payment assurance", () => {
  const forbidden =
    /(?<!no )(?:charge|payment|credit card|subscription|checkout|price)|(?<!no )(?:billing|paid tier)|upgrade/i;

  it("[AC-038] shows no charge, payment, billing or paid-tier text on the initial reservation form", async () => {
    const fixture = setup();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text after a successful RSVP", async () => {
    vi.useFakeTimers();
    const fixture = setup();
    const component = fixture.componentInstance;

    component.guestName.set(`Guest ${crypto.randomUUID().slice(0, 8)}`);
    component.guestEmail.set(`guest.${crypto.randomUUID()}@example.com`);
    component.submit();
    vi.advanceTimersByTime(800);
    vi.useRealTimers();
    await fixture.whenStable();

    expect(component.result()).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text when the event is full", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    component.taken.set(component.event.maxGuests);
    await fixture.whenStable();

    expect(component.isFull()).toBe(true);
    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });

  it("[AC-038] shows no charge, payment, billing or paid-tier text when the event has been cancelled", async () => {
    const fixture = setup();
    const component = fixture.componentInstance;

    component.status.set("cancelled");
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toMatch(forbidden);
  });
});
