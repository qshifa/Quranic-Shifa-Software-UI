# Quranic Shifa Center ERP

This project is a modern, clean, and user-friendly ERP software front-end UI for a Quranic Shifa Center Management System. The UI is designed to be mobile-first, ensuring an excellent experience for patients, receptionists, practitioners, and administrators.

## Project Goal

To create a comprehensive, scalable, and intuitive frontend for managing all aspects of a Ruqyah center, including appointments, patient records, finances, and role-based access control for various staff members. This is a **frontend-only** demonstration.

## Core Technologies

*   **React:** For building the user interface.
*   **TypeScript:** For static typing and a robust codebase.
*   **Tailwind CSS:** For styling the application.

## Data Source

This application operates entirely on the client-side and does **not** connect to a backend server, database, or external API. All data is sourced from a comprehensive mock data file located at `/lib/mock-data.ts`. All operations like creating, updating, or deleting data are simulated locally and will be reset upon refreshing the page.

## Getting Started

To run this project, you only need a local development environment that can serve static files.

1.  **Serve the files:**
    *   Use a simple static server (e.g., `npx serve` or the Live Server extension in VS Code) to serve the project directory.

2.  **Run the application:**
    *   Open your web browser and navigate to the local address where the frontend is being served (e.g., `http://localhost:3000`).

## Folder Structure

The project is organized to separate concerns and ensure scalability:

```
/
|-- /components/      # Reusable UI components (Modals, Icons, Forms, etc.)
|-- /context/         # React Context for global state management
|-- /lib/             # Mock data, translation, and other utilities
|-- /pages/           # Top-level page components for each view
|-- App.tsx           # Main application component, handles routing and actions
|-- index.html        # The entry point of the application
|-- index.tsx         # Renders the React application
|-- types.ts          # Centralized TypeScript types and interfaces
|-- README.md         # This file
```

## Security Considerations

As a demonstration application, this frontend includes client-side validation for a better user experience. 

*   **Output Encoding (XSS Prevention):** User-generated content should always be handled carefully to prevent Cross-Site Scripting (XSS). This application includes a basic anti-phishing utility to scan for suspicious URLs in user input.
*   **Production Environment:** In a real-world production application, a secure backend is essential for data validation, authentication, authorization, and persistence. Never rely on client-side logic alone for security.
