# VISIBLE - Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         VISIBLE PLATFORM                             │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┐
│    CLIENT LAYER (React)      │
├──────────────────────────────┤
│ • Homepage                   │
│ • Sign In/Up                 │
│ • User Profile               │
│ • Create Gig Form            │
│ • Post Job Form              │
│ • Search Interface           │
│ • Admin Dashboard            │
│ • Browse Gigs/Jobs          │
└──────────────┬───────────────┘
               │
         HTTP/REST
      (Axios Requests)
               │
               ▼
┌──────────────────────────────┐
│  API LAYER (Express.js)      │
├──────────────────────────────┤
│ • Auth Routes                │
│ • Gig Routes                 │
│ • Job Routes                 │
│ • User Routes                │
│ • Search Routes              │
│ • Admin Routes               │
│ • JWT Middleware             │
│ • Input Validation           │
└──────────────┬───────────────┘
               │
      ┌────────┼────────┐
      │        │        │
      ▼        ▼        ▼
┌──────────┐ ┌──────────────┐ ┌──────────┐
│ MongoDB  │ │   Firebase   │ │Cloudinary│
│  Atlas   │ │  Firestore   │ │ Storage  │
└──────────┘ └──────────────┘ └──────────┘
```

---

## User Authentication Flow

```
START
  │
  ▼
┌─────────────────────┐
│ User visits signup  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────┐
│ Fill form (email, password) │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│ POST /api/auth/signup           │
│ Backend validates & hashes pwd  │
└──────────┬──────────────────────┘
           │
      ┌────┴─────┐
      │           │
      ▼           ▼
  Valid      Invalid
    │           │
    ▼           ▼
 Store JWT   Show Error
   & User       │
    │           ▼
    │      Ask to try again
    │           │
    └─────┬─────┘
          │
          ▼
    ┌──────────────┐
    │ Redirect /   │
    │ Home page    │
    └──────────────┘
```

---

## Gig Creation Flow

```
USER CLICKS "SELL SERVICE"
         │
         ▼
┌──────────────────────────┐
│ CreateGig Component      │
│ Renders Form            │
└──────────┬───────────────┘
           │
           ▼
┌────────────────────────────────────┐
│ User fills:                        │
│ • Title                            │
│ • Description                      │
│ • Category                         │
│ • Price                            │
│ • Delivery Time                    │
│ • Upload Image                     │
└──────────┬───────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│ Click "Create Gig"                 │
└──────────┬───────────────────────┘
           │
      ┌────┴─────────────────────┐
      │                          │
      ▼                          ▼
┌────────────────┐      ┌──────────────────┐
│ Upload Image   │      │ POST /api/gigs   │
│ to Cloudinary  │      │ With Gig Data    │
└────────┬───────┘      └────────┬─────────┘
         │                       │
         ▼                       ▼
  ┌───────────────┐      ┌──────────────┐
  │ Get Image URL │      │ Validate JWT │
  └───────┬───────┘      └────────┬─────┘
          │                       │
          └─────────┬─────────────┘
                    │
                    ▼
           ┌──────────────────┐
           │ Save to MongoDB  │
           │ (Gig Document)   │
           └────────┬─────────┘
                    │
                    ▼
           ┌──────────────────┐
           │ Return Success   │
           │ Message & Gig ID │
           └────────┬─────────┘
                    │
                    ▼
           ┌──────────────────┐
           │ Redirect to      │
           │ Gig Details Page │
           └──────────────────┘
```

---

## Search Flow

```
USER TYPES IN SEARCH BAR
         │
         ▼
┌──────────────────────┐
│ onChange event fired │
│ Debounce 300ms       │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────┐
│ GET /api/search?q=query      │
└──────────┬───────────────────┘
           │
      ┌────┴────┬───────┐
      │          │       │
      ▼          ▼       ▼
┌──────────┐ ┌──────┐ ┌─────────┐
│ Gigs     │ │ Jobs │ │ Users   │
│ Search   │ │Search│ │ Search  │
└─────┬────┘ └──┬───┘ └────┬────┘
      │         │          │
      └────┬────┴─────┬────┘
           │          │
           ▼          ▼
      ┌─────────────────────┐
      │ Aggregate Results   │
      │ (Gigs, Jobs, Users) │
      └──────────┬──────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │ Display Results      │
      │ Categorized by Type  │
      └──────────────────────┘
```

---

## Admin Moderation Flow

```
ADMIN NAVIGATES TO DASHBOARD
         │
         ▼
┌──────────────────────────────┐
│ Check User Role (admin?)     │
└──────────┬───────────────────┘
           │ (Yes)
           ▼
┌──────────────────────────────┐
│ GET /api/admin/flagged-gigs  │
│ GET /api/admin/flagged-jobs  │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Display Flagged Content      │
│ • Flagged Gigs              │
│ • Flagged Jobs              │
└──────────┬───────────────────┘
           │
      ┌────┴─────────┐
      │               │
      ▼               ▼
   APPROVE         REJECT/UNLIST
      │               │
      ▼               ▼
┌─────────────┐ ┌────────────────┐
│ PUT /api/   │ │ PUT /api/admin │
│ admin/      │ │ /unlist-gig/:id│
│ approve-gig │ │ With reason    │
│ /:id        │ └────────┬───────┘
└──────┬──────┘          │
       │                 │
       ▼                 ▼
   ┌────────────────────────┐
   │ Update in MongoDB      │
   │ flagged: true/false    │
   └────────────────────────┘
```

---

## Job Proposal Flow

```
FREELANCER BROWSES JOBS
         │
         ▼
┌──────────────────────┐
│ Clicks on Job Detail │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────┐
│ Reads Job Description    │
│ Budget, Skills, etc.    │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│ Fills Proposal Form:     │
│ • Bid Amount            │
│ • Proposal Text         │
│ • Estimated Time        │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│ Clicks "Submit Proposal" │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────────┐
│ POST /api/jobs/:id/propose   │
│ Authenticated request        │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ Backend Validates:           │
│ • JWT valid                  │
│ • Job exists                 │
│ • Bid amount > 0            │
└──────────┬───────────────────┘
           │
      ┌────┴────┐
      │          │
      ▼          ▼
   Valid     Invalid
      │          │
      ▼          ▼
┌──────────┐ ┌──────────┐
│ Save to  │ │ Return   │
│ MongoDB  │ │ Error    │
└─────┬────┘ └──────────┘
      │
      ▼
┌──────────────────┐
│ Success Message  │
│ "Proposal Sent!" │
└──────────────────┘
```

---

## Database Schema Relationships

```
┌──────────────┐
│    USER      │◄─────────────┐
├──────────────┤              │
│ _id          │              │
│ username     │              │
│ email        │              │ (creator)
│ password     │              │
│ role         │              │
│ avatar       │              │
│ rating       │              │
│ createdAt    │              │
└──────────────┘              │
       ▲                       │
       │                    ┌──────────┐
       │ (seller)           │   GIG    │
       │                    ├──────────┤
       │                    │ _id      │
       │                    │ title    │
       └────────────────────┤ seller   │
                            │ price    │
                            │ image    │
                            │ rating   │
                            │ tags     │
                            │ trending │
                            │ popular  │
                            │ flagged  │
                            │ createdAt│
                            └──────────┘


┌──────────────┐
│    USER      │◄─────────────┐
├──────────────┤              │
│ _id          │              │
│ username     │              │ (poster)
│ email        │              │
│ role         │              │
└──────────────┘              │
       ▲                       │
       │                    ┌──────────┐
       │ (freelancer)       │   JOB    │
       │ in proposals       ├──────────┤
       │                    │ _id      │
       └────────────────────┤ title    │
                            │ poster   │
                            │ budget   │
                            │ proposals│
                            │ status   │
                            │ tags     │
                            │ flagged  │
                            │ createdAt│
                            └──────────┘
```

---

## Data Flow for Gig Browse

```
USER VISITS HOMEPAGE
         │
         ▼
┌────────────────────────┐
│ Home Component Mounts  │
└──────────┬─────────────┘
           │
           ▼
┌────────────────────────┐
│ useEffect Triggered    │
│ Fetch Data             │
└──────────┬─────────────┘
           │
      ┌────┴─────────┬────────────┐
      │              │            │
      ▼              ▼            ▼
┌──────────┐  ┌────────────┐  ┌──────────┐
│ GET      │  │ GET /api/  │  │ Display  │
│ /api/gigs│  │ gigs/      │  │ Results  │
│ /trending│  │ popular    │  │ in Grig  │
└─────┬────┘  └─────┬──────┘  └──────────┘
      │             │
      └─────┬───────┘
            │
            ▼
   ┌──────────────────┐
   │ Filter & Format  │
   │ Response Data    │
   └────────┬─────────┘
            │
            ▼
   ┌──────────────────┐
   │ Update State     │
   │ [gigs]           │
   └────────┬─────────┘
            │
            ▼
   ┌──────────────────┐
   │ Re-render Grid   │
   │ Map GigCard      │
   │ Components       │
   └────────┬─────────┘
            │
            ▼
   ┌──────────────────┐
   │ User Sees Gigs   │
   │ With Images &    │
   │ Ratings          │
   └──────────────────┘
```

---

## Security Flow - JWT Authentication

```
LOGIN SUCCESS
     │
     ▼
┌───────────────────────────┐
│ Generate JWT Token        │
│ • Payload: { id, role }   │
│ • Sign with SECRET        │
│ • Expires: 7 days         │
└───────────┬───────────────┘
            │
            ▼
┌───────────────────────────┐
│ Send to Frontend          │
│ localStorage.setItem(     │
│  'token', jwt)            │
└───────────┬───────────────┘
            │
NEXT REQUEST │
TO PROTECTED │
ENDPOINT     │
     │       │
     ▼       ▼
┌───────────────────────────┐
│ Include in Header:        │
│ Authorization:            │
│ "Bearer <jwt_token>"      │
└───────────┬───────────────┘
            │
            ▼
┌───────────────────────────┐
│ Backend Middleware        │
│ Extract & Verify JWT      │
└───────────┬───────────────┘
            │
      ┌─────┴─────┐
      │           │
      ▼           ▼
  VALID       INVALID
    │           │
    ▼           ▼
 Continue   Return 401
 Process    Unauthorized
    │           │
    ▼           ▼
┌────────┐ ┌──────────┐
│Attach  │ │Redirect  │
│userId, │ │to Login  │
│userRole│ └──────────┘
└────────┘
```

---

## File Upload Flow

```
USER CLICKS FILE INPUT
         │
         ▼
┌──────────────────────┐
│ Browser File Dialog  │
│ Select Image         │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ File Object in State │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ User Clicks Submit   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────┐
│ FormData + File + Preset     │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ POST to Cloudinary API       │
│ https://api.cloudinary.com/  │
│ v1_1/[cloud_name]/image/     │
│ upload                       │
└──────────┬───────────────────┘
           │
      ┌────┴──────┐
      │            │
      ▼            ▼
  SUCCESS       ERROR
    │             │
    ▼             ▼
 Get URL   Show Error
 (https)   Message
    │
    ▼
┌─────────────────────────┐
│ Use URL in API Request  │
│ as image field          │
└─────────────────────────┘
```

---

## Component Hierarchy

```
App.jsx
├── Navbar
│   ├── Logo
│   ├── SearchBar
│   ├── NavLinks
│   └── ProfileDropdown
│
├── Routes
│   ├── Home
│   │   ├── Hero
│   │   ├── SearchBar
│   │   ├── TrendingSection
│   │   │   └── GigCard (multiple)
│   │   └── PopularSection
│   │       └── GigCard (multiple)
│   │
│   ├── SignUp
│   │   └── Form
│   │
│   ├── SignIn
│   │   └── Form
│   │
│   ├── Profile
│   │   ├── ProfileHeader
│   │   ├── ProfileStats
│   │   ├── TabNavigation
│   │   └── TabContent
│   │       ├── Overview
│   │       ├── MyJobs
│   │       ├── AppliedJobs
│   │       └── Settings
│   │
│   ├── CreateGig
│   │   └── GigForm
│   │
│   ├── PostJob
│   │   └── JobForm
│   │
│   └── AdminDashboard
│       ├── TabNavigation
│       ├── FlaggedGigsList
│       │   └── FlaggedItem
│       └── FlaggedJobsList
│           └── FlaggedItem
```

---

## Error Handling Flow

```
USER ACTION
    │
    ▼
TRY-CATCH BLOCK
    │
    ├─────────────┬──────────────┐
    │             │              │
    ▼             ▼              ▼
VALIDATION    NETWORK         SERVER
ERROR         ERROR           ERROR
    │             │              │
    ▼             ▼              ▼
SET ERROR   SET ERROR       SET ERROR
STATE       STATE           STATE
    │             │              │
    └─────┬───────┴──────┬───────┘
          │              │
          ▼              ▼
    ┌─────────────────────────┐
    │ Display Error Message   │
    │ to User                 │
    └─────────────────────────┘
```

---

## Deployment Architecture

```
DEVELOPMENT                PRODUCTION
    │                           │
┌───┴────────┐            ┌────┴──────┐
│            │            │           │
▼            ▼            ▼           ▼
Frontend  Backend    Vercel/Netlify  Railway/Render
(3000)    (5000)         (CDN)        (Cloud Server)
  │          │             │            │
  │          │             └────┬───────┘
  │          │                  │
  └─────┬────┴──────────┬───────┘
        │               │
        │        ┌──────┴───────┐
        │        │              │
        ▼        ▼              ▼
    User    MongoDB Atlas   Firebase
   Browser   (Cloud DB)     (Firestore)
            │
            └─ Cloudinary (CDN)
```

---

These diagrams provide a complete visual reference for understanding the Visible platform architecture, data flows, and component relationships.

**For code-level implementation details, refer to the source files in the repository.**
