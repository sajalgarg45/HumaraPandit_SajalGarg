# AstroCRM (HumaraPandit)

A simple, lightweight CRM (Customer Relationship Management) dashboard built specifically for Astrologers to manage their clients and consultation appointments.

## Features

- **Dashboard**: Get a quick overview of your total clients and upcoming appointments.
- **Client Management**: Add, edit, and delete client profiles, storing crucial astrological details like Date of Birth (DOB), Time of Birth (TOB), and Place of Birth (POB).
- **Appointment Booking**: Schedule, edit, and delete consultations with selected clients.
- **Local Storage**: All data is persistent and stored securely within your browser's local storage. No backend setup required.
- **Responsive UI**: Clean, modern interface built with HTML, CSS, and Vanilla JavaScript.

## Tech Stack

- HTML5
- CSS3 (Custom properties, Flexbox/Grid)
- Vanilla JavaScript (ES6+)

## Getting Started

1. Clone or download this repository to your local machine.
2. Open `index.html` directly in any modern web browser.
3. Start adding clients and booking appointments!

## Directory Structure

```text
├── index.html   # Main application view and layout
├── styles.css   # Styling and UI design
├── app.js       # App logic, state management, and rendering
└── README.md    # Project documentation
```

## Usage

- **Navigation**: Use the sidebar to switch between Dashboard, Clients, and Appointments views.
- **Managing Clients**: Navigate to "Clients" and click "+ Add Client". Fill in the birth details. You can edit or delete existing clients using the Action buttons in the table.
- **Managing Appointments**: Navigate to "Appointments" and click "+ Book Appointment". Select a client from the dropdown and set the date and time. Appointments are automatically sorted chronologically.

## Data Storage

This application uses the browser's `localStorage` API to save data. If you clear your browser's history or local storage data, the CRM data will be reset.
