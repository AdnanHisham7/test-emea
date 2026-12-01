# Ideal Customer Profile (ICP) — Campus Lost & Found

## 1. Primary User: College Students

College students move quickly across classrooms, labs, libraries, hostels, and canteens every day. Misplacing everyday essentials (ID cards, water bottles, calculators, earphones, textbooks, chargers) is common, and recovering them currently depends on fragmented WhatsApp groups or word of mouth.

### Pain Points
- **Buried messages:** Lost/found posts in large college WhatsApp or Telegram groups get buried under memes and announcements within minutes.
- **No search or filtering:** Students cannot filter by item category (e.g., "ID card"), location (e.g., "Library"), or whether an item was lost vs. found.
- **Unclear status:** Posts remain online forever with no way to know if an item has already been returned.
- **Missed contact details:** Finder posts often lack clear instructions on where/how to contact the person holding the item.

---

## 2. Secondary User: Campus Admin / Security Desk

The campus security desk, student affairs office, or student volunteer coordinators act as central collection points and moderators for lost and found property.

### Pain Points
- **Manual logbooks:** Physical registers at the security desk are invisible to students unless they walk over in person.
- **Duplicate inquiries:** Staff repeatedly answer "Did anyone turn in a black bottle?" questions.
- **Moderation needs:** Outdated, spam, or inappropriate posts need a simple way to be removed.

---

## 3. User Personas

### Persona 1: Aarav — The Rushing Sophomore (Primary: Loser)
- **Age / Role:** 19, 2nd-year Computer Science student
- **Scenario:** Left his scientific calculator in Lecture Hall 3 after a morning quiz.
- **Goal:** Quickly check if anyone found a calculator in Lecture Hall 3, and if not, post a "Lost" listing with his phone number before afternoon classes.

### Persona 2: Priya — The Helpful Senior (Primary: Finder)
- **Age / Role:** 21, Final-year Electronics student
- **Scenario:** Found a student ID card on a table in the central canteen.
- **Goal:** Post the found ID card in under 60 seconds with the location and her WhatsApp/email so the owner can reclaim it, then mark the post as "Resolved" once handed over.

### Persona 3: Mr. Sharma — Campus Security Supervisor (Secondary: Admin)
- **Age / Role:** 45, Campus Security Desk Officer
- **Scenario:** Students turn in unclaimed water bottles, umbrellas, and keys at the main gate desk.
- **Goal:** Post found items handed to the security desk and delete spam or duplicate listings from the board.

---

## 4. Out of Scope for v1 (MVP)

To keep v1 simple, reliable, and fast to ship, the following are **explicitly excluded**:
- **No real-time in-app chat or messaging:** Users contact each other directly via the contact info shown on the item page (phone, WhatsApp, or college email).
- **No payments, rewards, or bounties:** No Stripe/UPI/payment integrations.
- **No AI features:** No image recognition, smart matching, or LLM auto-tagging.
- **No native mobile app:** Responsive web app only (works well on mobile browsers).
- **No push/email notifications:** Users browse and search the board directly.
- **No multi-campus tenancy:** One deployment serves one college campus.
