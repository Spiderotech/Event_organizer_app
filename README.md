# Event Organizer App - Organizer Mobile Application

React Native organizer application for creating events, managing draft and live events, creating tickets, viewing event dashboards, tracking sales, managing orders, checking in attendees, and sending event receipts or invitations.

This app connects to the backend in `../Eventapp_backend`.

## Tech Stack

- React Native `0.76.5`
- React `18.3.1`
- TypeScript
- React Navigation
- Axios
- AsyncStorage
- Firebase app, auth, and messaging
- Google Sign-In
- React Native Maps
- React Native QR Code Scanner
- React Native Chart Kit
- React Native Circular Progress
- React Native Image Picker
- React Native Google Places Autocomplete
- Heroicons

## Folder Structure

```text
Event_organizer_app/
├── App.tsx
├── Navigation.tsx
├── AuthContext.tsx
├── components/
│   ├── Drafteventcard.tsx
│   └── Eventcard.tsx
├── screens/
├── utils/
│   ├── axios/
│   ├── notification/
│   └── service/
├── android/
└── ios/
```

## Main Responsibilities

- Organizer registration and login.
- Google/email authentication screens.
- Organizer profile editing.
- Event creation and editing.
- Draft event management.
- Event preview and publishing.
- Free and paid ticket creation.
- Ticket editing and deletion.
- Event dashboard analytics.
- Sales and order management.
- Attendee search.
- Manual and QR-code check-in.
- Online meeting link creation.
- Event sharing.
- Receipt sharing and email sending.
- Shared upload service access.

## Navigation

Navigation is defined in `Navigation.tsx`.

Logged-out stack:

- `Splash`
- `Auth`
- `Auth-email`
- `Auth-login`
- `Auth-register`

Logged-in main tabs:

- `Home`
- `Event`
- `Account`

Event management tabs:

- `Dashbord`
- `Sell`
- `Checkin`
- `Order`

Additional stack screens:

- `Order-detail`
- `Search-attendees`
- `Search-order`
- `Checkin-qr`
- `Event-draft`
- `Event-tickets`
- `Free-ticket`
- `Paid-ticket`
- `Event-preview`
- `Event-share`
- `Event-ticketshare`
- `Profile-edit`
- `event-meetinglink`

## Screens

| Screen File | Purpose |
| --- | --- |
| `Homescreen.tsx` | Organizer home and event list |
| `Event_creationscreen.tsx` | Create event flow |
| `Event_editscreen.tsx` | Edit event flow |
| `Event_draftscreen.tsx` | Draft events |
| `Event_previewscreen.tsx` | Preview event before publishing/sharing |
| `Event_sharescreen.tsx` | Share event |
| `Ticket_addingscreen.tsx` | Ticket setup flow |
| `Free_ticketscreen.tsx` | Free ticket creation/editing |
| `Paid_ticketscreen.tsx` | Paid ticket creation/editing |
| `Event_dashboardscreen.tsx` | Event analytics dashboard |
| `Event_sellsecreen.tsx` | Sales view |
| `Event_orderscreen.tsx` | Event orders |
| `Event_orderdetailscreen.tsx` | Order details |
| `Search_orderscreen.tsx` | Search orders |
| `Event_checkinscreen.tsx` | Check-in list and actions |
| `Checkin_QRscreen.tsx` | QR-code based check-in |
| `Search_attendeesscreen.tsx` | Search attendees |
| `Onlineeventmeetinglinkscreen.tsx` | Online meeting link setup |
| `Receipt_sharescreen.tsx` | Receipt/invoice sharing |
| `Accountscreen.tsx` | Organizer account |
| `Editprofilescreen.tsx` | Organizer profile editing |
| `Authscreen.tsx` | Auth landing screen |
| `Authemailscreen.tsx` | Email auth selection |
| `Emailloginscreen.tsx` | Email login |
| `Emailregisterscreen.tsx` | Email registration |
| `Splashscreen.tsx` | Startup screen |

## Components

- `Eventcard.tsx` - Event display card for organizer event lists.
- `Drafteventcard.tsx` - Draft event display card.

## API Configuration

Organizer API client:

```ts
// utils/axios/axios.ts
export const baseUrl = "http://192.168.1.2:3000/api/v1/organizer";
```

Shared service API client:

```ts
// utils/service/axios.ts
baseURL: "http://192.168.1.2:3000/api/v1/service"
```

Change these URLs when your backend host changes. Physical devices need an IP address reachable from the same network. Android emulators and iOS simulators may require different host values.

## Authentication State

`AuthContext.tsx` stores and restores organizer login state from AsyncStorage.

Storage key:

```text
organizerData
```

The context exposes:

- `isLoggedIn`
- `setIsLoggedIn`
- `checkLoginStatus`
- `currentUser`

## Backend APIs Used

The app mainly calls:

- `/api/v1/organizer/register`
- `/api/v1/organizer/login`
- `/api/v1/organizer/googleauth`
- `/api/v1/organizer/profile`
- `/api/v1/organizer/save-event`
- `/api/v1/organizer/organizerevents`
- `/api/v1/organizer/event`
- `/api/v1/organizer/publish-event`
- `/api/v1/organizer/update-eventevent`
- `/api/v1/organizer/event-freeticket`
- `/api/v1/organizer/event-paidticket`
- `/api/v1/organizer/eventtickets`
- `/api/v1/organizer/event-ticket`
- `/api/v1/organizer/event-freeticketedit`
- `/api/v1/organizer/event-paidticketedit`
- `/api/v1/organizer/organizer-orders`
- `/api/v1/organizer/order-details`
- `/api/v1/organizer/organizer-orders-tickets`
- `/api/v1/organizer/tickets-checkin`
- `/api/v1/organizer/qrcode-checkin`
- `/api/v1/organizer/gross-sales`
- `/api/v1/organizer/order-summary`
- `/api/v1/organizer/total-checkins`
- `/api/v1/organizer/ticket-stats`
- `/api/v1/organizer/create-meeting-link`
- `/api/v1/organizer/send-invitation`
- `/api/v1/organizer/send-receipt`
- `/api/v1/organizer/signout`
- `/api/v1/service/s3service`

## Installation

```bash
npm install
```

For iOS:

```bash
cd ios
bundle install
bundle exec pod install
```

## Running

Start Metro:

```bash
npm start
```

Run Android:

```bash
npm run android
```

Run iOS:

```bash
npm run ios
```

## Testing and Linting

```bash
npm test
npm run lint
```

## Development Notes

- Start the backend before testing API-connected screens.
- Keep API URL changes synchronized with `utils/axios/axios.ts` and `utils/service/axios.ts`.
- Organizer login state depends on the `organizerData` AsyncStorage key.
- Firebase and Google service files are present in the native app folders.
- QR scanning requires camera permissions on device builds.
- Map and location features may need platform-specific permissions.
- Keep build outputs, generated invoices, keystores, Firebase secrets, and local credentials out of version control.
