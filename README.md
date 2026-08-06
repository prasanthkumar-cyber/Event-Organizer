# 🎪 EventFlow — Event Organising Platform with Overbooking Engine

An event management platform built with **Node.js (Express + SQLite)** and **React (Vite 6 + Tailwind CSS v4)** featuring a dynamic overbooking formula, attendee confidence tracking, door check-in scanner, and Apple Store UI aesthetics.

---

## 🌟 Key Features

- **🧮 Overbooking Math Engine**: Automatically computes safe overbooking limits based on physical venue capacity and expected no-show rates:
  $$\text{maxRegistrations} = \left\lfloor \frac{\text{venueCapacity}}{1 - \text{noShowRate}} \right\rfloor$$
- **⏱️ T-24hr Confidence Engine**: Admin simulation tool to flag unconfirmed registrations as low confidence 24 hours prior to event start.
- **🔄 Auto Waitlist Promotion**: When an attendee declines RSVP, the top waitlisted attendee is automatically promoted in real-time.
- **🚪 Front Desk Door Scanner**: Live scanner tool for door staff to check in confirmed attendees.
- **🔐 User Authentication**: Account creation and login system with password hashing (`crypto.pbkdf2Sync`).
- **🎟️ Events Directory & Filters**: Sort by **Ongoing**, **Upcoming**, and **Ended**, with category tags, date range, location, and search filtering.
- **📌 My Registered Events Portal**: Dedicated page for attendees to view ticket IDs and confirm attendance (`/reconfirm/:id`).
- **🍎 Apple Store UI Design**: Inspired by Apple Store product cards (`#F5F5F7` canvas, `#FFFFFF` cards, `#0071E3` Apple Blue, `#000000` OLED cards).

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js, SQLite (`sqlite` & `sqlite3` driver)
- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Axios, React Router v7
- **Authentication**: Salted PBKDF2 Password Hashing
- **Deployment**: Unified Single-Service Node.js & React Build for Render

---

## 📁 Repository Structure

```text
Event-Organizer/
├── backend/
│   ├── src/
│   │   ├── db.js             # SQLite Database Initialization & Migrations
│   │   ├── index.js          # Express Server & Production Static File Serving
│   │   ├── services.js       # Overbooking Logic, Auth & Database Queries
│   │   └── routes/           # Auth, Events, Registrations, Admin API Routers
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # MetricCard, CapacityCalculator
│   │   ├── context/          # AuthContext
│   │   ├── pages/            # Home, Events, Host, Dashboard, MyRegistrations, RSVP
│   │   └── App.jsx           # Protected Routing & Layout
│   └── package.json
├── package.json              # Unified Build & Production Scripts
├── render.yaml               # Render Deployment Blueprint
└── README.md
```

---

## 🚀 Local Installation & Setup

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/prasanthkumar-cyber/Event-Organizer.git
   cd Event-Organizer
   ```

2. **Install Dependencies**:
   ```bash
   npm run postinstall
   ```

3. **Run Development Servers**:
   - **Backend**:
     ```bash
     npm run dev:backend
     ```
     *(Runs on `http://localhost:8000`)*
   - **Frontend**:
     ```bash
     npm run dev:frontend
     ```
     *(Runs on `http://localhost:5173`)*

---

## 🌐 Deploying to Render

This project is pre-configured for 1-click single web service hosting on **[Render](https://render.com/)**:

1. Push code to your GitHub repository:
   ```bash
   git add .
   git commit -m "Build EventFlow platform for Render"
   git push origin main
   ```
2. Log into **[Render Dashboard](https://dashboard.render.com/)**.
3. Click **New +** $\rightarrow$ **Web Service**.
4. Connect repository `prasanthkumar-cyber/Event-Organizer`.
5. Configure parameters:
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
6. Click **Deploy Web Service**! Render will automatically install backend & frontend dependencies, build the React UI, and serve the application live.

---

## 📄 License

MIT License © 2026 Prasanth Kumar
