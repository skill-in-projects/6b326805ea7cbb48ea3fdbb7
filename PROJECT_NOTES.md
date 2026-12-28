# Host Desk: project notes

## What the app is for
Host Desk is a small tool for managers of vacation rental flats. A manager sees today's check-ins,
sends a guest a message from a template, and marks a flat as cleaned. The product manager uses the
Usage page to see who uses guest messages and how often.

## Main screens
- Today: today's check-ins with the flat's cleaning status.
- Messages: "Acting as" a manager. Open a guest's message, pick a template, edit the text, then send it or leave it without sending. Recent sent messages below.
- Cleaning: list of flats; "Mark as cleaned" for the day.
- Usage: radio list of rules (which actions count as a use), People and Uses for the chosen rule, and a list by manager.

## API endpoints (backend, prefix api/hostdesk)
- GET today: check-ins for today.
- GET flats: flats with their cleaned-today status.
- POST flats/{id}/cleaned: mark a flat as cleaned today.
- GET templates: message templates (arrival, check-out reminder, Wi-Fi details).
- GET managers: the six managers (practice data).
- GET messages: the 20 most recent sent messages.
- POST messages/open: open a guest message (creates a draft). Records "opened".
- POST messages/{id}/template, /edit, /send, /leave: each records one action ("picked_template", "edited", "sent", "left_without_sending").
- GET usage: rules, People, Uses and each manager's uses for the rule that is on.
- POST usage/rules/{id}/activate: switch the rule that counts as a use.

## Data
- hd_flats, hd_stays, hd_messages (a message row is a draft until sent or left; status column).
- hd_managers: six practice managers.
- hd_events: one raw action each (manager, action name, time, message id, practice flag). No message text or guest names.
- hd_usage_rules: four candidate rules; "Any action" is on until the user decides.
- Practice events: 6 managers, marked as practice.

## Decisions so far
- First version of the app built from the agreed design.
- Usage event logging is the skill path's step 1. Which actions count as a use is still open: the user will choose after looking at the numbers.
- Leaving without sending is recorded when the manager presses "Leave without sending". Closing the page in another way does not record it yet.
- Messages are saved in the app only; nothing is emailed.
