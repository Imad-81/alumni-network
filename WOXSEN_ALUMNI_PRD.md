# Woxsen Alumni Connect Portal — PRD v1.0

> **Stack:** Next.js 15 (App Router) · Convex · Clerk  
> **Status:** In Development  
> **Date:** May 2026  
> **Prepared for:** Woxsen University — Technology & Development Team  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Design Philosophy](#2-product-vision--design-philosophy)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Feature Modules](#4-feature-modules)
   - 4.1 [Authentication & Onboarding](#41-authentication--onboarding)
   - 4.2 [Alumni Profile](#42-alumni-profile)
   - 4.3 [Alumni Directory](#43-alumni-directory)
   - 4.4 [Jobs & Referral Board](#44-jobs--referral-board)
   - 4.5 [Events & Notifications](#45-events--notifications)
   - 4.6 [Personalised Dashboard](#46-personalised-dashboard)
   - 4.7 [Admin Panel](#47-admin-panel)
5. [Data Models — Convex Schema](#5-data-models--convex-schema)
6. [Application Routes](#6-application-routes)
7. [UI Component Specifications](#7-ui-component-specifications)
8. [Technical Architecture](#8-technical-architecture)
9. [Non-Functional Requirements](#9-non-functional-requirements)
10. [Phased Delivery Roadmap](#10-phased-delivery-roadmap)
11. [Open Questions & Future Considerations](#11-open-questions--future-considerations)

---

## 1. Executive Summary

Woxsen Alumni Connect is the official, centralised digital platform for Woxsen University's alumni network. It replaces ad-hoc WhatsApp groups and spreadsheet-based alumni tracking with a single, permanent home for every graduate.

**Four core goals:**

- **Community** — Every alumnus gets a verified, searchable profile and stays connected with batchmates and the university.
- **Career** — Alumni share job openings and referral opportunities, surfaced exclusively to the Centre of Talent & Development (Management) team.
- **Events** — Real-time notifications and RSVP for university events, reunions, and alumni-organised gatherings.
- **Trust** — Open registration with a tiered verification badge system (no approval gate).

---

## 2. Product Vision & Design Philosophy

### 2.1 Vision

> "A living, breathing alumni ecosystem for Woxsen University — where graduates stay connected, give back, and grow together across every stage of their careers."

### 2.2 Design Language

| Principle | Spec |
|---|---|
| **Aesthetic** | Soft luxury — white surfaces, generous whitespace, subtle shadows |
| **Accent colour** | `#E74B5F` (Woxsen Red) — CTAs, badges, active states, highlights |
| **Corners** | Consistently rounded: `24px` cards · `12px` inputs · `9999px` pills/badges |
| **Typography** | Plus Jakarta Sans or DM Sans · fallback: Inter |
| **Motion** | Framer Motion — page fade-ins, card hover lifts (`translateY(-2px)`), smooth drawers |
| **Shadows** | `0 4px 24px rgba(0,0,0,0.06)` on cards · no heavy shadows elsewhere |

### 2.3 Colour Tokens

```css
/* globals.css — Tailwind CSS v4 tokens */
:root {
  --color-primary:       #E74B5F;  /* Woxsen Red — CTAs, highlights, active nav */
  --color-primary-soft:  #FCE8EB;  /* Hover fills, soft badge backgrounds       */
  --color-surface:       #FFFFFF;  /* Card surfaces, modal backgrounds           */
  --color-bg:            #F7F6F8;  /* Page background, section tints             */
  --color-text-primary:  #1A1A2E;  /* Headings, labels                           */
  --color-text-muted:    #6B6B8A;  /* Body copy, supporting text                 */
  --color-border:        #E8E8F0;  /* Card borders, dividers, input outlines      */
  --color-success:       #10B981;  /* Verified badges, confirmation states        */
  --color-warning:       #F59E0B;  /* Pending states, caution                    */
}
```

### 2.4 Typography Scale

```css
/* Heading display */
.text-display  { font-size: 2.5rem;  font-weight: 700; letter-spacing: -0.02em; }
/* Page titles */
.text-h1       { font-size: 1.875rem; font-weight: 600; letter-spacing: -0.01em; }
/* Section titles */
.text-h2       { font-size: 1.5rem;  font-weight: 600; }
/* Card titles */
.text-h3       { font-size: 1.125rem; font-weight: 600; }
/* Body */
.text-body     { font-size: 1rem;    font-weight: 400; line-height: 1.7; }
/* Labels, captions */
.text-sm       { font-size: 0.875rem; font-weight: 400; }
.text-xs       { font-size: 0.75rem;  font-weight: 400; }
```

---

## 3. User Roles & Permissions

### Role Matrix

| Role | Auth | Directory | Events | Jobs Board | Admin Panel |
|---|---|---|---|---|---|
| **Alumni** | Clerk | ✅ Full | ✅ Full + RSVP | ❌ Hidden | ❌ |
| **Management Staff** | Clerk | ✅ Full | ✅ Full + RSVP | ✅ Full access | ❌ |
| **University Admin** | Clerk | ✅ Full | ✅ Create/manage | ✅ Full access | ✅ Full |
| **Public / Guest** | None | ❌ | ✅ View listings only | ❌ | ❌ |

### Role Assignment

- Role selected during registration: `alumni` or `management_staff`
- `admin` accounts provisioned directly — not via public signup
- Role stored as `publicMetadata.role` in Clerk, mirrored to Convex via webhook
- All Convex functions enforce role server-side — client checks are UI-only

### 3.1 Verification Badge System

Open registration, no approval gate. Trust is signalled through badges:

| Badge | Trigger | Visual |
|---|---|---|
| *(none)* | Default on signup | No indicator |
| **Email Verified** | Clerk email verification complete | Small ✓ checkmark |
| **Woxsen Verified** | Admin manually confirmed against university records | Gold shield · `#E74B5F` accent on card |
| **Management Verified** | Management staff role granted by admin | Purple badge |

---

## 4. Feature Modules

---

### 4.1 Authentication & Onboarding

#### Sign Up / Sign In

- Powered by **Clerk** — email/password + Google OAuth
- On first sign-in → redirect to `/onboarding` wizard before dashboard
- Returning users → `/dashboard` directly
- Clerk handles: email verification, password reset, session management

#### Onboarding Wizard — 3 Steps

Progress saved to Convex after each step (resumable). Skippable from step 2.

**Step 1 — Academic History**

```
graduationYear     required   number    e.g. 2023
school             required   select    Architecture · Business · Design ·
                                        Engineering · Law · Liberal Arts · etc.
programme          required   select    B.Tech · MBA · B.Des · LLB · M.Tech · etc.
specialisation     optional   text      Subject specialisation
batch              optional   text      e.g. "2019–2023"
rollNumber         optional   text      Used for verification — never public
```

**Step 2 — Professional Profile**

```
currentStatus      required   select    employed · entrepreneur · freelance ·
                                        higher_studies · not_working
currentCompany     optional   text      Company / organisation name
jobTitle           optional   text      Current role/title
industry           optional   select    Technology · Finance · Design · etc.
city               optional   text      Current city
country            optional   select    Country
linkedinUrl        optional   url       LinkedIn profile URL
```

**Step 3 — Bio & Preferences**

```
photo              optional   file      Max 5MB · jpg/png/webp
bio                optional   textarea  Max 300 chars
skills             optional   tags      Multi-select + custom tag input
notifEvents        optional   toggle    Notify me about university events
notifJobs          optional   toggle    Notify me about job opportunities (Management only)
notifGeneral       optional   toggle    General platform updates
```

**Design notes:**
- Full-screen card per step, progress bar at top (3 steps, `#E74B5F` fill)
- "Next" button: primary style, `#E74B5F`
- "Skip for now" ghost link from step 2 onward
- Step completion persisted — user can exit and resume

---

### 4.2 Alumni Profile

**Route:** `/alumni/[username]`

#### Profile Layout

```
┌─────────────────────────────────────────────────────┐
│  HERO — gradient overlay · profile photo (96px circle)│
│  Name  [verification badge]                          │
│  Class 2023 · School of Design                       │
│  Senior UX Designer @ Google · Hyderabad             │
└─────────────────────────────────────────────────────┘
│  About         Bio text + skills pills               │
│  Career        Work history (multiple entries)        │
│  Education     Degrees/certifications                │
│  Contact       LinkedIn · Email (alumni-only)        │
```

#### Profile Card Design

```css
.profile-card {
  background: var(--color-surface);
  border-radius: 20px;
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  padding: 24px;
}
/* Section accent strip */
.section-accent {
  width: 3px;
  background: var(--color-primary); /* #E74B5F */
  border-radius: 9999px;
}
```

#### Profile Edit

- Triggered by floating "Edit Profile" button (ghost style, `#E74B5F` border)
- Opens as a **right-side drawer** (not a separate page)
- All onboarding fields editable post-signup
- Photo upload → Convex file storage

#### Privacy Rules

- `rollNumber` — never exposed in any API response
- `email` — only visible to logged-in alumni and admins
- Profile visible to all authenticated users (all roles)

---

### 4.3 Alumni Directory

**Route:** `/directory`

#### Search & Filters

```
Search bar:        Full-text across name, company, role, skills

Filter panel:
  Graduation Year    range slider (e.g. 2015–2024)
  School             multi-select checkboxes
  Programme          multi-select checkboxes
  Industry           multi-select checkboxes
  Country            select → cascades to City
  Woxsen Verified    toggle (show verified only)
  Open to Referrals  toggle (show alumni with active job postings flagged referral=true)
```

- Desktop: collapsible left sidebar
- Mobile: bottom sheet
- Default sort: most recently joined
- Pagination: 24 cards per page, infinite scroll

#### Alumni Card Component

```
┌──────────────────────────────────┐
│  [96px photo]  Name [badge]      │
│                Class 2023 · BDes │
│                Sr. Designer @    │
│                Google            │
│                📍 Hyderabad       │
│                                  │
│  [Skills: UX  Product  Research] │
│                                  │
│              [View Profile →]    │
└──────────────────────────────────┘
```

```css
.alumni-card {
  border-radius: 20px;
  border: 1px solid var(--color-border);
  padding: 24px;
  transition: box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
.alumni-card:hover {
  box-shadow: 0 8px 32px rgba(231, 75, 95, 0.12);
  border-color: rgba(231, 75, 95, 0.3);
  transform: translateY(-2px);
}
```

---

### 4.4 Jobs & Referral Board

> ⚠️ **Access restriction:** The Jobs Board (`/jobs`) is visible **only** to `management_staff` and `admin` roles.  
> Alumni can **submit** job postings, but cannot browse the board.

#### 4.4.1 Job Posting Form (Alumni)

Accessible via: "Share an Opportunity" CTA on dashboard + `/jobs/post`

```
companyName        required   text       Pre-filled from profile, editable
roleTitle          required   text       Job title
employmentType     required   select     full_time · internship · contract · part_time
location           optional   text       City + Country
isRemote           optional   toggle     Remote-friendly
description        required   rich-text  Max 1000 chars (TipTap editor)
skillsRequired     optional   tags       Multi-tag input
applyLink          required   text       URL or email address
referralAvailable  required   toggle     "I'm willing to refer candidates"
referralSlots      optional   number     Max referrals willing to give (if referral=true)
expiresAt          optional   date       Auto-expire posting
```

On submit:
- Posting goes live on Management board immediately
- Alumni gets confirmation toast + email
- Alumnus can edit / close from their profile dashboard
- Alumni with `referralAvailable: true` get a "Hiring" badge on their directory card

#### 4.4.2 Management Job Board (`/jobs`) — Management Staff & Admin only

**List view columns:** Date posted · Company · Role · Type · Alumni (posted by) · Referral available · Expiry · Status

**Features:**
- Filter: employment type · industry · referral available · status
- Sort: date posted · expiry · company name
- Featured toggle (Management staff can pin a posting to the top)
- Archive expired posts in bulk
- Flag for follow-up

**Job detail panel (`/jobs/[id]`):**
- Full posting info
- Alumni contact details (email, LinkedIn)
- Referral slot count remaining
- Created/updated timestamps

#### 4.4.3 Referral Flow (Phase 1 — Manual)

When `referralAvailable: true`:
- Directory card shows "🟢 Hiring" badge
- Management staff contact the alumni directly via info on job detail page
- Full in-platform student referral request flow deferred to Phase 2

---

### 4.5 Events & Notifications

#### 4.5.1 Event Types

| Type | Who creates | Who sees | Notification |
|---|---|---|---|
| `university` | Admin only | All alumni | Broadcast on publish |
| `community` | Verified alumni | All alumni | No broadcast — visible on board |

#### 4.5.2 Events Listing (`/events`)

- Toggle: Calendar view ↔ Card list view
- Filters: type (university / community) · date range · format (in-person / virtual)
- "Upcoming" section pinned at top with warm background tint
- Past events collapsed / togglable

**Event card:**
```
┌──────────────────────────────────────┐
│  [cover image 16:9]        [15 Mar]  │  ← date badge: white bg, #E74B5F text
├ ─ ─  3px top border (#E74B5F = univ) ┤
│  Alumni Networking Night              │
│  📍 Woxsen Campus · Hyderabad        │
│  [Virtual badge if online]            │
│  [Avatar stack] 42 Going             │
│  [RSVP →]                            │
└──────────────────────────────────────┘
```

- University events: `3px` top border `#E74B5F`
- Community events: `3px` top border `#0EA5E9` (teal/blue)

#### 4.5.3 Event Detail (`/events/[id]`)

```
Hero banner (cover image + gradient overlay → white)
  ├── Title (display size)
  ├── Date · Time · Duration
  ├── Venue / "Virtual Event" tag
  └── Hosted by (University or Alumni name + avatar)

Description (rich text)

RSVP Panel
  ├── [Going] [Maybe] [Not Going] — persisted per user
  ├── RSVP count + avatar stack (max 8 shown)
  └── "Virtual link revealed to Going RSVPs 48h before"

Share: Copy link · LinkedIn
```

RSVP state persisted in Convex `rsvps` table. User can change response at any time before `rsvpDeadline`.

#### 4.5.4 Notification System

**Channels:**

| Channel | Trigger | Implementation |
|---|---|---|
| In-app | Real-time | Convex reactive query on `notifications` table |
| Email | Async | Convex action → Resend API |
| Web push | Phase 2 | Service worker |

**In-app notification centre (`/notifications`):**
- Bell icon in nav with unread count badge (`#E74B5F` background)
- Drawer or page listing all notifications, newest first
- Click → navigate to `linkTo` route + mark as read
- "Mark all as read" action

**Notification triggers:**

| Type | `type` value | Recipient | Trigger |
|---|---|---|---|
| New university event | `event_new` | All alumni | Admin publishes event |
| Event reminder | `event_reminder` | Going RSVPs | Scheduled 24h before start |
| New job posting | `job_new` | All Management staff | Alumni submits job post |
| Badge granted | `badge_granted` | That alumnus | Admin grants Woxsen Verified |
| RSVP milestone | `rsvp_milestone` | Event host | RSVPs hit 25 / 50 / 100 |

**Email templates (Resend):**
- Match portal aesthetic — white bg, `#E74B5F` header band, Plus Jakarta Sans
- Single CTA button per email
- Footer with unsubscribe link

---

### 4.6 Personalised Dashboard

**Route:** `/dashboard`

#### Alumni Dashboard

```
Welcome: "Good morning, Priya 👋"  [profile completion bar if < 80%]

┌──────────┐ ┌──────────┐ ┌──────────────────┐
│ 847       │ │  3       │ │  124             │
│ Batchmates│ │ Events   │ │ Alumni in your   │
│ on portal │ │ this mo. │ │ industry         │
└──────────┘ └──────────┘ └──────────────────┘

Upcoming Events
  [horizontal scroll → 3–4 event cards with inline RSVP]

Recently Joined Alumni
  [2×2 card grid → View Directory CTA]

Share an Opportunity
  [card: "Is your company hiring? Post a referral for Woxsen students."]
  [Post a Job →]
```

#### Management Staff Dashboard

```
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│  12              │ │  5               │ │  3               │
│ Active Job Posts │ │ Referral Open    │ │ New alumni       │
│ (last 30 days)   │ │ Postings         │ │ this week        │
└──────────────────┘ └──────────────────┘ └──────────────────┘

Quick Actions:  [Post Event]  [Job Board]  [All Alumni]  [Send Notification]

Recent Job Postings  [→ view board]
Recent Alumni Joins  [→ manage]
```

---

### 4.7 Admin Panel

**Route:** `/admin` (admin role only)

| Section | Route | Capabilities |
|---|---|---|
| Dashboard | `/admin` | Overview stats, quick actions |
| Alumni | `/admin/alumni` | Table of all alumni · search/filter · grant/revoke Woxsen Verified badge · export CSV |
| Events | `/admin/events` | Create · edit · publish · unpublish · view RSVP breakdown |
| Broadcast | `/admin/broadcast` | Send email + in-app notification to all alumni or filtered subset (by school, batch year, etc.) |
| Management Staff | `/admin/staff` | Assign / revoke `management_staff` role |
| Analytics | `/admin/analytics` | Registration trend (monthly chart) · event RSVP rates · job board activity · top industries |

---

## 5. Data Models — Convex Schema

### `users`

```typescript
defineTable({
  clerkId:            v.string(),        // Clerk user ID — primary reference
  email:              v.string(),
  role:               v.union(
                        v.literal("alumni"),
                        v.literal("management_staff"),
                        v.literal("admin")
                      ),
  verificationStatus: v.union(
                        v.literal("unverified"),
                        v.literal("email_verified"),
                        v.literal("woxsen_verified"),
                        v.literal("management_verified")
                      ),
  onboardingComplete: v.boolean(),
  createdAt:          v.number(),        // Unix timestamp ms
})
.index("by_clerkId", ["clerkId"])
.index("by_role",    ["role"])
```

### `profiles`

```typescript
defineTable({
  userId:          v.id("users"),
  displayName:     v.string(),
  username:        v.string(),           // unique URL slug
  photoStorageId:  v.optional(v.id("_storage")),
  photoUrl:        v.optional(v.string()),
  bio:             v.optional(v.string()),  // max 300 chars

  // Academic (from onboarding step 1)
  graduationYear:  v.number(),
  school:          v.string(),
  programme:       v.string(),
  specialisation:  v.optional(v.string()),
  batch:           v.optional(v.string()),
  rollNumber:      v.optional(v.string()), // private, verification use only

  // Professional (from onboarding step 2)
  currentStatus:   v.optional(v.union(
                     v.literal("employed"),
                     v.literal("entrepreneur"),
                     v.literal("freelance"),
                     v.literal("higher_studies"),
                     v.literal("not_working")
                   )),
  currentCompany:  v.optional(v.string()),
  jobTitle:        v.optional(v.string()),
  industry:        v.optional(v.string()),
  city:            v.optional(v.string()),
  country:         v.optional(v.string()),
  linkedinUrl:     v.optional(v.string()),
  skills:          v.array(v.string()),

  updatedAt:       v.number(),
})
.index("by_userId",         ["userId"])
.index("by_username",       ["username"])
.index("by_graduationYear", ["graduationYear"])
.index("by_school",         ["school"])
.index("by_country",        ["country"])
.index("by_industry",       ["industry"])
```

### `jobPostings`

```typescript
defineTable({
  alumniId:          v.id("users"),
  companyName:       v.string(),
  roleTitle:         v.string(),
  employmentType:    v.union(
                       v.literal("full_time"),
                       v.literal("internship"),
                       v.literal("contract"),
                       v.literal("part_time")
                     ),
  description:       v.string(),          // max 1000 chars, rich text HTML
  skillsRequired:    v.array(v.string()),
  location:          v.optional(v.string()),
  isRemote:          v.boolean(),
  applyLink:         v.optional(v.string()),
  referralAvailable: v.boolean(),
  referralSlots:     v.optional(v.number()),
  status:            v.union(
                       v.literal("active"),
                       v.literal("closed"),
                       v.literal("expired")
                     ),
  expiresAt:         v.optional(v.number()),
  isFeatured:        v.boolean(),
  createdAt:         v.number(),
})
.index("by_alumniId",  ["alumniId"])
.index("by_status",    ["status"])
.index("by_createdAt", ["createdAt"])
.index("by_referral",  ["referralAvailable", "status"])
```

### `events`

```typescript
defineTable({
  type:          v.union(v.literal("university"), v.literal("community")),
  title:         v.string(),
  description:   v.string(),              // rich text HTML
  coverImageUrl: v.optional(v.string()),
  hostId:        v.id("users"),
  startDate:     v.number(),              // Unix timestamp ms
  endDate:       v.optional(v.number()),
  venue:         v.optional(v.string()),
  isVirtual:     v.boolean(),
  virtualLink:   v.optional(v.string()),  // revealed 48h before to Going RSVPs only
  rsvpDeadline:  v.optional(v.number()),
  status:        v.union(
                   v.literal("draft"),
                   v.literal("published"),
                   v.literal("cancelled")
                 ),
  createdAt:     v.number(),
})
.index("by_status",    ["status"])
.index("by_startDate", ["startDate"])
.index("by_type",      ["type", "status"])
```

### `rsvps`

```typescript
defineTable({
  eventId:   v.id("events"),
  userId:    v.id("users"),
  status:    v.union(
               v.literal("going"),
               v.literal("maybe"),
               v.literal("not_going")
             ),
  updatedAt: v.number(),
})
.index("by_event",       ["eventId"])
.index("by_user",        ["userId"])
.index("by_event_user",  ["eventId", "userId"])  // enforce one rsvp per user per event
```

### `notifications`

```typescript
defineTable({
  userId:    v.id("users"),
  type:      v.union(
               v.literal("event_new"),
               v.literal("event_reminder"),
               v.literal("job_new"),
               v.literal("badge_granted"),
               v.literal("rsvp_milestone")
             ),
  title:     v.string(),
  body:      v.string(),
  linkTo:    v.optional(v.string()),  // internal route
  read:      v.boolean(),
  createdAt: v.number(),
})
.index("by_user",     ["userId"])
.index("by_user_read",["userId", "read"])
```

---

## 6. Application Routes

### Public Routes

| Route | Description |
|---|---|
| `/` | Landing page — portal intro, login/signup CTA |
| `/sign-in` | Clerk sign in |
| `/sign-up` | Clerk sign up |

### Protected Routes (all authenticated)

| Route | Min Role | Description |
|---|---|---|
| `/onboarding` | any (new users) | 3-step profile wizard |
| `/dashboard` | any | Personalised home |
| `/directory` | any | Browse & search alumni |
| `/alumni/[username]` | any | Public alumni profile |
| `/profile/edit` | self | Edit own profile |
| `/events` | any | Event listings + calendar |
| `/events/[id]` | any | Event detail + RSVP |
| `/notifications` | any | Notification centre |
| `/jobs/post` | alumni | Submit a job opportunity |

### Role-Restricted Routes

| Route | Required Role | Description |
|---|---|---|
| `/jobs` | management_staff, admin | Job & referral board |
| `/jobs/[id]` | management_staff, admin | Job posting detail |
| `/events/new` | admin | Create university event |
| `/community/events/new` | alumni (verified) | Create community event |
| `/admin` | admin | Admin dashboard |
| `/admin/alumni` | admin | Alumni verification & management |
| `/admin/events` | admin | Event management |
| `/admin/broadcast` | admin | Send bulk notifications |
| `/admin/analytics` | admin | Engagement analytics |
| `/admin/staff` | admin | Management staff role management |

### Middleware (Next.js)

```typescript
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute  = createRouteMatcher(["/admin(.*)"]);
const isManagementRoute    = createRouteMatcher(["/jobs(.*)"]);
const isAuthRoute   = createRouteMatcher([
  "/dashboard(.*)", "/directory(.*)", "/alumni(.*)", 
  "/events(.*)", "/notifications(.*)", "/profile(.*)", "/onboarding(.*)"
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.publicMetadata?.role as string;

  if (isAdminRoute(req) && role !== "admin")   return redirect("/dashboard");
  if (isManagementRoute(req)   && !["management_staff","admin"].includes(role)) return redirect("/dashboard");
  if (isAuthRoute(req)  && !userId) return redirect("/sign-in");
});
```

---

## 7. UI Component Specifications

### 7.1 Global Navigation

**Desktop (≥ 1024px):** Fixed left sidebar, 240px wide

```
┌──────────────────┐
│  [Woxsen logo]   │
│  Alumni Connect  │
├──────────────────┤
│  ⊞ Dashboard     │ ← active: 3px left border #E74B5F, bg #FCE8EB, text #E74B5F
│  👥 Directory    │
│  🗓 Events       │
│  💼 Jobs         │ ← management_staff + admin only
│  🔔 Notifs  [3]  │ ← unread badge
├──────────────────┤  (bottom)
│  [avatar] Name   │
│  Role badge      │
│  ⚙ Settings      │
└──────────────────┘
```

**Mobile (< 1024px):** Bottom tab bar (Dashboard, Directory, Events, Notifications) + hamburger for full menu

### 7.2 Button Variants

```tsx
// Primary — main CTAs
<button className="
  bg-[#E74B5F] text-white font-semibold
  px-6 h-12 rounded-xl
  hover:bg-[#D63B4F] active:scale-[0.98]
  transition-all duration-150
">

// Secondary — secondary actions
<button className="
  bg-white text-[#E74B5F] font-semibold
  border border-[#E74B5F]
  px-6 h-12 rounded-xl
  hover:bg-[#FCE8EB]
  transition-all duration-150
">

// Ghost — tertiary, links
<button className="
  bg-transparent text-[#E74B5F] font-medium
  px-4 h-10 rounded-lg
  hover:underline
">

// Destructive
<button className="
  bg-[#FEE2E2] text-[#DC2626] font-semibold
  px-6 h-12 rounded-xl
  hover:bg-[#FECcCC]
  transition-all duration-150
">

// Icon button
<button className="
  w-10 h-10 rounded-full
  bg-[#F7F6F8] flex items-center justify-center
  hover:bg-[#E8E8F0]
  transition-colors duration-150
">
```

### 7.3 Form Inputs

```tsx
// Text input
<input className="
  w-full h-12 px-4 rounded-xl
  border border-[#E8E8F0] bg-white
  text-[#1A1A2E] placeholder:text-[#A0A0BA]
  focus:outline-none focus:border-[#E74B5F]
  focus:ring-2 focus:ring-[#E74B5F]/20
  transition-all duration-150
" />

// Label
<label className="
  block text-sm font-semibold text-[#1A1A2E] mb-2
">

// Error state additions
// border-[#E74B5F] + ring-[#E74B5F]/20 + error text below in text-xs text-[#E74B5F]

// Tag pill (inside tag input)
<span className="
  inline-flex items-center gap-1.5
  bg-[#FCE8EB] text-[#E74B5F] text-sm font-medium
  px-3 py-1 rounded-full
">
  {tag} <button>×</button>
</span>

// Toggle switch (ON state)
// track: bg-[#E74B5F] · thumb: bg-white · 48×24px · transition slide
```

### 7.4 Badge / Pill Components

```tsx
// Verification badge — Woxsen Verified
<span className="
  inline-flex items-center gap-1
  bg-[#FCE8EB] text-[#E74B5F] text-xs font-semibold
  px-2.5 py-1 rounded-full border border-[#E74B5F]/20
">
  🛡 Woxsen Verified
</span>

// Management badge
<span className="bg-purple-50 text-purple-700 border-purple-200 ...">
  Management Staff
</span>

// Employment type pill
<span className="bg-[#F7F6F8] text-[#6B6B8A] text-xs font-medium px-2.5 py-1 rounded-full">
  Full-time
</span>

// Hiring badge (on alumni card when referralAvailable)
<span className="bg-emerald-50 text-emerald-700 border border-emerald-200 ...">
  🟢 Hiring
</span>
```

### 7.5 Card Components

```tsx
// Base card
<div className="
  bg-white rounded-2xl border border-[#E8E8F0]
  shadow-[0_4px_24px_rgba(0,0,0,0.06)]
  p-6 transition-all duration-200
  hover:shadow-[0_8px_32px_rgba(231,75,95,0.12)]
  hover:border-[#E74B5F]/30
  hover:-translate-y-0.5
">

// Metric / stat card
<div className="
  bg-[#F7F6F8] rounded-xl p-5
">
  <p className="text-sm text-[#6B6B8A] font-medium mb-1">{label}</p>
  <p className="text-2xl font-semibold text-[#1A1A2E]">{value}</p>
</div>

// Section header accent strip
<div className="w-1 h-6 bg-[#E74B5F] rounded-full mr-3" />
```

### 7.6 Drawer / Sheet

```tsx
// Right-side profile edit drawer
// Using shadcn/ui Sheet or Radix Dialog
// max-width: 480px on desktop, full-width on mobile
// Smooth slide-in from right (Framer Motion x: "100%" → 0)
// Backdrop: rgba(0,0,0,0.3) with blur(4px)
```

---

## 8. Technical Architecture

### 8.1 Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend | Next.js 15 App Router | RSC for data fetching, client components for interactivity |
| Auth | Clerk | `@clerk/nextjs` · publicMetadata for roles |
| Backend / DB | Convex | Real-time queries, mutations, actions, file storage |
| Styling | Tailwind CSS v4 | Custom token config in `globals.css` |
| Animations | Framer Motion | Page transitions, card hovers, drawer slides |
| Email | Resend | Called from Convex actions |
| Rich text | TipTap | Events + job descriptions |
| File storage | Convex Storage | Photos + event banners |
| Icons | Lucide React | Consistent icon set |
| Analytics (P2) | PostHog | Funnel & engagement analytics |

### 8.2 Convex Structure

```
convex/
  schema.ts           ← all table definitions
  auth.ts             ← Clerk webhook handler
  users/
    mutations.ts      ← createUser, updateRole
    queries.ts        ← getUser, getUserByClerkId
  profiles/
    mutations.ts      ← createProfile, updateProfile
    queries.ts        ← getProfile, listProfiles, searchProfiles
  jobs/
    mutations.ts      ← createJobPosting, updateJobPosting, closeJobPosting
    queries.ts        ← listJobPostings, getJobPosting (management_staff only)
  events/
    mutations.ts      ← createEvent, updateEvent, rsvpToEvent
    queries.ts        ← listEvents, getEvent, getEventRsvps
    actions.ts        ← sendEventNotification, scheduleReminder
  notifications/
    mutations.ts      ← createNotification, markRead, markAllRead
    queries.ts        ← listNotifications, getUnreadCount
    actions.ts        ← sendEmail (Resend), broadcastNotification
  files/
    mutations.ts      ← generateUploadUrl, saveFile
```

### 8.3 Clerk Setup

**Webhook handler** (on `user.created` and `user.updated`):

```typescript
// app/api/webhooks/clerk/route.ts
export async function POST(req: Request) {
  const event = await verifyClerkWebhook(req);
  
  if (event.type === "user.created") {
    await ctx.runMutation(api.users.mutations.createUser, {
      clerkId: event.data.id,
      email: event.data.email_addresses[0].email_address,
      role: (event.data.public_metadata.role as string) || "alumni",
      verificationStatus: "unverified",
      onboardingComplete: false,
      createdAt: Date.now(),
    });
  }
}
```

**Role enforcement in Convex functions:**

```typescript
// convex/jobs/queries.ts
export const listJobPostings = query({
  handler: async (ctx) => {
    const user = await requireAuth(ctx);           // throws if not logged in
    requireRole(user, ["management_staff", "admin"]);     // throws if wrong role
    return await ctx.db.query("jobPostings")
      .withIndex("by_status", q => q.eq("status", "active"))
      .order("desc")
      .collect();
  }
});
```

### 8.4 File Upload Flow

```typescript
// 1. Client requests upload URL
const uploadUrl = await generateUploadUrl();  // Convex mutation

// 2. Client uploads directly to Convex storage
const result = await fetch(uploadUrl, {
  method: "POST",
  body: file,
  headers: { "Content-Type": file.type },
});
const { storageId } = await result.json();

// 3. Client saves storageId to profile
await updateProfile({ photoStorageId: storageId });

// 4. Convex mutation generates and saves public URL
const photoUrl = await ctx.storage.getUrl(storageId);
await ctx.db.patch(profileId, { photoUrl });
```

### 8.5 Notification Scheduling

```typescript
// convex/events/actions.ts
export const scheduleEventReminders = action({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const event = await ctx.runQuery(api.events.queries.getEvent, { eventId });
    const reminderTime = event.startDate - 24 * 60 * 60 * 1000; // 24h before

    await ctx.scheduler.runAt(reminderTime, api.notifications.actions.sendEventReminder, {
      eventId,
    });
  }
});
```

### 8.6 Next.js Project Structure

```
app/
  (auth)/
    sign-in/page.tsx
    sign-up/page.tsx
  (app)/
    layout.tsx                ← authenticated layout with sidebar
    dashboard/page.tsx
    directory/
      page.tsx
      [username]/page.tsx
    events/
      page.tsx
      [id]/page.tsx
      new/page.tsx            ← admin only
    jobs/
      page.tsx                ← management_staff + admin only
      [id]/page.tsx
      post/page.tsx
    notifications/page.tsx
    profile/edit/page.tsx
    onboarding/page.tsx
  (admin)/
    layout.tsx                ← admin layout
    admin/
      page.tsx
      alumni/page.tsx
      events/page.tsx
      broadcast/page.tsx
      analytics/page.tsx
  api/
    webhooks/clerk/route.ts
  layout.tsx                  ← root layout, ClerkProvider + ConvexProvider
  globals.css

components/
  ui/                         ← shadcn/ui base components
  alumni/
    AlumniCard.tsx
    AlumniGrid.tsx
    ProfileHero.tsx
  events/
    EventCard.tsx
    EventGrid.tsx
    RSVPPanel.tsx
  jobs/
    JobPostingCard.tsx
    JobPostingForm.tsx
  notifications/
    NotificationBell.tsx
    NotificationList.tsx
  layout/
    Sidebar.tsx
    BottomNav.tsx
    Drawer.tsx
  shared/
    Badge.tsx
    TagInput.tsx
    RichTextEditor.tsx
    FilterPanel.tsx

convex/               ← (see structure above)
lib/
  utils.ts
  constants.ts        ← schools, programmes, industries lists
```

---

## 9. Non-Functional Requirements

### 9.1 Performance

| Metric | Target |
|---|---|
| First Contentful Paint | < 1.5s on 4G |
| Largest Contentful Paint | < 2.5s |
| Core Web Vitals | All green |
| Directory search response | < 300ms |
| Image loading | Lazy with `blurDataURL` placeholder |
| Directory page size | Max 24 cards, infinite scroll |

- Use `next/image` for all photos
- Convex indexes on all frequently filtered fields (see schema)
- Static generation for `/events` and public landing page

### 9.2 Responsiveness

| Breakpoint | Layout |
|---|---|
| `< 768px` (mobile) | Bottom nav · single column · bottom sheets for filters |
| `768px – 1023px` (tablet) | Condensed sidebar or hidden, 2-col grid |
| `≥ 1024px` (desktop) | Full left sidebar, 3–4 col grid |

### 9.3 Accessibility

- WCAG 2.1 AA target
- Focus rings: `2px solid #E74B5F`
- All images have descriptive `alt` text
- Colour contrast ≥ 4.5:1 for normal text, ≥ 3:1 for large text
- All interactive elements keyboard navigable
- ARIA labels on icon-only buttons

### 9.4 Security

- All routes protected at middleware level (Clerk) **and** Convex function level
- `rollNumber` and private contact info **never** exposed in client-accessible queries
- File uploads: validate MIME type + max 5MB (photos), 10MB (banners)
- Rate limiting on job posting creation and event creation mutations
- Jobs board data: Convex function `requireRole(["management_staff","admin"])` before any query

---

## 10. Phased Delivery Roadmap

| Phase | Timeline | Deliverables |
|---|---|---|
| **Phase 1 — Foundation** | Weeks 1–3 | Clerk auth · Convex schema · onboarding wizard · profile pages · alumni directory |
| **Phase 2 — Core Features** | Weeks 4–6 | Events + RSVP · in-app notifications · email (Resend) · admin panel · verification badges |
| **Phase 3 — Jobs Board** | Weeks 7–8 | Job posting form (alumni) · Management board · referral badge on directory cards |
| **Phase 4 — Polish** | Weeks 9–10 | Framer Motion animations · mobile optimisation · admin analytics · perf audit · a11y review |
| **Phase 5 — Launch** | Week 11 | Staging deploy · UAT with Management + pilot alumni · production launch |

---

## 11. Open Questions & Future Considerations

### Open Questions

| Question | Notes |
|---|---|
| **Student portal** | Should students eventually have a login to view Management-curated jobs? If yes, add `student` role in Phase 2 with filtered job view. |
| **Batch groups** | Automated batch-year WhatsApp or in-platform group creation? |
| **Mentor–mentee** | Alumni opt-in as mentors for current students — matching system? |
| **Roll number verification** | Manual admin check, or automated API match against university records? |

### Future Modules (Post-Launch)

- In-platform batch group chats / messaging
- LinkedIn-style alumni activity feed / posts
- Alumni-to-student mentorship matching system
- Company directory (aggregate all employer companies)
- Alumni giving / donations integration
- Mobile app (React Native, same Convex backend)
- Web push notifications (service worker)
- PostHog engagement analytics dashboard

---

*Woxsen Alumni Connect Portal · PRD v1.0 · May 2026 · Confidential — Internal Use Only*
