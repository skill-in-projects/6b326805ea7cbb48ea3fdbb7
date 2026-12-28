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
- GET usage: rules, People, Uses, each manager's uses, each account's messages and people, and the edited vs unedited sent rate for the rule that is on.
- POST usage/rules/{id}/activate: switch the rule that counts as a use.
- GET usage/active?days=7|14|28: active accounts in the window (2 different sent messages), the share, the split by account size and the accounts active before but not now.

## Data
- hd_flats, hd_stays, hd_messages (a message row is a draft until sent or left; status column; practice messages have status "practice").
- hd_accounts: four practice accounts. hd_managers has an account_id: Seaside Rentals (5 managers), Old Town Stays, Lighthouse Co, Harbour Homes.
- hd_events: one raw action each (manager, action name, time, message id, account id, template key, practice flag). No message text or guest names. The flat is not stored.
- hd_usage_rules: four candidate rules. The user chose "Sent a message" as the use, so it is the rule that is on.
- Practice events: 8 managers in 4 accounts, 13 practice messages, marked as practice.

## Decisions so far
- First version of the app built from the agreed design.
- Usage event logging is the skill path's step 1. The user chose "Sent a message" as the use, counted once per message.
- Step 2: adoption is counted per account, not per person. An account counts when at least 2 different messages match the rule. The user wants to compare the sent rate of edited messages with unedited ones.
- Nothing is emailed yet, so "sent" means the manager pressed Send in the app.
- Step 3: the Active accounts panel uses a window of 7, 14 or 28 days and an account active rule of 2 different sent messages. Practice data covers 8 weeks. The user has not yet decided what a person's events must look like to count as active.
- Leaving without sending is recorded when the manager presses "Leave without sending". Closing the page in another way does not record it yet.
- Messages are saved in the app only; nothing is emailed.
