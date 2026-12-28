# Host Desk: project notes

## What the app is for
Host Desk is a small tool for managers of vacation rental flats. A manager sees today's check-ins,
sends a guest a message from a template, and marks a flat as cleaned.

## Main screens
- Today: today's check-ins with the flat's cleaning status.
- Messages: pick a guest checking in today and a template, save the message, see recent messages.
- Cleaning: list of flats; "Mark as cleaned" for the day.
- Usage: placeholder for the product manager. Usage numbers come in a later step.

## API endpoints (backend, prefix api/hostdesk)
- GET today: check-ins for today.
- GET flats: flats with their cleaned-today status.
- POST flats/{id}/cleaned: mark a flat as cleaned today.
- GET templates: message templates (arrival, check-out reminder, Wi-Fi details).
- GET messages: the 20 most recent saved messages.
- POST messages: save a message to a guest from a template. Messages are saved in the app only; nothing is emailed yet.

## Data
Tables: hd_flats, hd_stays, hd_messages (created on first use, with sample flats and guests).

## Decisions so far
- First version of the app built from the agreed design.
- Usage event logging is the skill path's step 1 and is not built yet. Leave room for it on the Usage page.
