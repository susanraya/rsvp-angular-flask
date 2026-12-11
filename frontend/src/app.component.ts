import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet, type Routes } from "@angular/router";

import SignInScreen from "@/screens/sign-in.component";
import ResetPasswordScreen from "@/screens/reset-password.component";
import EventsScreen from "@/screens/events.component";
import CreateEventScreen from "@/screens/create-event.component";
import EventDetailScreen from "@/screens/event-detail.component";
import PublicEventRsvpScreen from "@/screens/public-event-rsvp.component";
import RsvpCancelScreen from "@/screens/rsvp-cancel.component";

/** The app's menu, drawn around every screen except the ones routed outside it. */
@Component({
  selector: "app-shell",
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="flex min-h-screen">
      <aside
        class="w-56 shrink-0 border-r p-4"
        style="background-color: var(--brand-surface); border-color: var(--brand-border)"
      >
        <p class="mb-4 px-3 text-sm font-semibold" style="font-family: var(--brand-font-heading)">
          rsvp angular flask
        </p>
        <nav aria-label="App menu" class="flex flex-col gap-1">
          <a
            routerLink="/events"
            routerLinkActive
            #link0="routerLinkActive"
            [class]="linkClass(link0.isActive)"
          >
            My events
          </a>
          <a
            routerLink="/create-event"
            routerLinkActive
            #link1b="routerLinkActive"
            [class]="linkClass(link1b.isActive)"
          >
            Create event
          </a>
          <a
            routerLink="/event-detail"
            routerLinkActive
            #link1="routerLinkActive"
            [class]="linkClass(link1.isActive)"
          >
            Event detail &amp; guest list
          </a>
          <a
            routerLink="/public-event-rsvp"
            routerLinkActive
            #link2="routerLinkActive"
            [class]="linkClass(link2.isActive)"
          >
            Public RSVP page
          </a>
          <a
            routerLink="/rsvp-cancel"
            routerLinkActive
            #link3="routerLinkActive"
            [class]="linkClass(link3.isActive)"
          >
            Cancel my RSVP
          </a>
        </nav>
      </aside>
      <main class="flex-1 overflow-auto">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppShellComponent {
  protected linkClass(active: boolean): string {
    return [
      "flex items-center gap-2 rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
      active ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
    ].join(" ");
  }
}

// Screens shown before sign-in, or hidden from the menu, are routed outside it.
export const routes: Routes = [
  { path: "sign-in", component: SignInScreen },
  { path: "reset-password", component: ResetPasswordScreen },
  {
    path: "",
    component: AppShellComponent,
    children: [
      { path: "events", component: EventsScreen },
      { path: "create-event", component: CreateEventScreen },
      { path: "event-detail", component: EventDetailScreen },
      { path: "public-event-rsvp", component: PublicEventRsvpScreen },
      { path: "rsvp-cancel", component: RsvpCancelScreen },
    ],
  },
  { path: "**", redirectTo: "/sign-in" },
];

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class AppComponent {}
