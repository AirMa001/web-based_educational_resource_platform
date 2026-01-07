# Project Presentation Guide: Educational Resource Platform

**Target Audience:** Non-technical or semi-technical group.  
**Goal:** Explain how this web application works simply and clearly.

---

## 1. Introduction (The Hook)
"Hello everyone. Today I'm presenting an **Educational Resource Platform**. Think of it like a private social network for a school."

*   **The Problem:** Schools need a way to share notes, assignments, and videos easily, but email is messy and public drives are unorganized.
*   **Our Solution:** A dedicated app where:
    *   **Lecturers** can post materials (PDFs, Videos, Images).
    *   **Students** can view, download, and comment on them.
    *   **Admins** manage the users.

---

## 2. How It Works (The "Restaurant" Analogy)
To explain the technology, imagine a **Restaurant**:

1.  **Frontend (The Dining Area):** 
    *   This is what the user sees (the menus, the tables).
    *   Built with **React.js** and **Tailwind CSS**. It's the visual part where you click buttons and see data.
    *   *Analogy:* The waiter taking your order.

2.  **Backend API (The Kitchen):**
    *   This receives the orders (requests) from the Frontend.
    *   Built with **Node.js** and **Express**. It contains the logic (e.g., "Check if this user password is correct").
    *   *Analogy:* The chefs cooking the meal.

3.  **Database (The Pantry):**
    *   Where we store the actual data (User accounts, Post titles).
    *   We use **PostgreSQL** (via Supabase) and manage it with **Prisma**.
    *   *Analogy:* The fridge where ingredients are kept.

4.  **File Storage (The Freezer):**
    *   Databases aren't good for big files like videos.
    *   We use **Cloudinary** to store images/PDFs securely in the cloud.
    *   *Analogy:* A specialized freezer for big items.

---

## 3. Deep Dive: The "Hidden" Logic

### A. State Management (The Brain)
*   **The Concept:** When you log in, how does the "Upload" page know who you are?
*   **Our Solution:** `AuthContext.jsx`.
    *   Think of this as the app's short-term memory.
    *   When you log in, we save your User Profile in this "Context".
    *   Now, every page (Dashboard, Profile, Settings) can access "User Info" without asking the server again.

### B. Routing (The Map)
*   **The Concept:** How do we stop a Student from visiting the Admin page?
*   **Our Solution:** `App.jsx` & Protected Routes.
    *   We wrap special pages in a **Private Route** guard.
    *   *Logic:* "If the user is NOT logged in, kick them back to Login."
    *   *Logic:* "If the user IS logged in but is a Student trying to visit `/admin`, show Access Denied."

### C. Middleware (The Bouncer)
*   **The Concept:** Before the Kitchen (Backend) cooks anything, we need to check the ticket.
*   **Our Solution:** `authMiddleware.js`.
    *   Every time the Frontend asks for data, it sends a secret code (Token).
    *   The Middleware intercepts the request, checks if the Token is valid, and says: "Okay, you may pass" or "Stop, who are you?".

### D. Docker (The Shipping Container)
*   **The Problem:** "It works on my laptop but breaks on yours."
*   **Our Solution:** Docker.
    *   We package the entire app (Frontend + Backend + Database Config) into a digital container.
    *   This container runs exactly the same way on *any* computer, whether it's a Windows laptop or a Linux server in the cloud.

---

## 4. Key Features Walkthrough

### A. Uploading Materials (The "Smart" Part)
*   **The Challenge:** Uploading big videos often crashes servers.
*   **Our Fix:** We use **Client-Side Uploading**.
    *   Instead of sending the video to *our* server first, the browser sends it **directly** to Cloudinary (the cloud storage).
    *   Cloudinary gives us a link (URL).
    *   We just save that simple link in our database.
    *   *Result:* Faster uploads, no server crashes.

### B. The Dashboard (The Hub)
*   **What it shows:** A feed of all materials.
*   **Cool Tech:**
    *   **Lazy Loading:** We don't load *all* images at once. We only load them as you scroll down. This makes the app super fast.
    *   **Search/Filter:** You can instantly filter by "Lecturer Name" or "Date" without reloading the page.

---

## 5. Code Highlight (Show this if asked)

**The "Schema" (Blueprint):**
*Open `backend/prisma/schema.prisma`*
> "This file is our master blueprint. It defines what a 'User' looks like (Name, Email, Role) and what a 'Material' looks like. It connects them together so we know which Lecturer posted which Material."

**The Upload Logic:**
*Open `frontend/src/components/UploadForm.jsx`*
> "Here you can see we check the file size (Max 10MB) *before* the user even uploads it. This saves time and frustration."

---

## 6. Q&A Cheat Sheet (Be Prepared!)

**Q: Can anyone register as a Lecturer?**
A: "No. The public register page creates 'Students' by default. Only an **Admin** can create 'Lecturer' accounts via the Admin Dashboard."

**Q: What happens if I delete a post?**
A: "The app is smart. It deletes the record from the database AND automatically tells Cloudinary to delete the actual file, so we don't waste storage space."

**Q: Is it mobile friendly?**
A: "Yes! We used **Tailwind CSS**, which makes the layout adapt automatically to phone screens (responsive design)."

---

## 7. Closing
"This platform is scalable, secure, and user-friendly. It solves the chaos of file sharing in education by bringing everything under one professional roof."