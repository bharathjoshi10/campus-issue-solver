# CampusFix

An AI-assisted campus issue reporting and maintenance-triage platform for students and campus administrators.

## Problem Statement

Students regularly encounter everyday campus issues — broken lights, damaged furniture, water leaks, overflowing garbage, faulty fans, unsafe areas, and other maintenance problems. Reporting these issues is usually informal (word of mouth, scattered messages, or no reporting at all), which makes it hard for campus management to track, prioritize, and resolve them efficiently.

## Solution

CampusFix gives students a simple way to report campus issues with a description, location, and optional photo. Behind the scenes, an AI-assisted analysis step turns that unstructured report into structured information — category, priority, a short natural-language title, and a recommended maintenance action — so campus administrators can see, filter, and act on issues from a single dashboard.

## Key Features

- **Simple campus issue reporting** — describe a problem, pick a location, and submit in a few steps
- **AI-assisted issue analysis/triage** — automatically analyzes the description to classify and summarize the issue
- **Natural suggested issue titles** — generates a short, readable title
- **Category classification** — sorts issues into categories such as Electrical, Plumbing, Furniture, Sanitation, Safety, IT & Network, and Structural
- **Priority classification** — flags issues as Critical, High, Medium, or Low based on the description
- **Recommended maintenance action** — suggests a next step for the relevant maintenance team
- **Location and optional photo reporting** — attach a location and an optional photo to give admins more context
- **Student reports / tracking** — students can view their submitted reports and current status
- **Admin dashboard** — administrators can view all issues, see totals and high-priority counts, filter by category/priority/status, and update status through the workflow (Reported → Assigned → In Progress → Resolved)

## How It Works

1. A student opens **Report an Issue** and enters a description, selects or enters a location, and optionally attaches a photo.
2. The student clicks **Analyze with AI**, which runs the issue description through the app's AI analysis logic to generate a suggested title, category, priority, and recommended action.
3. The student reviews and can edit the suggested fields before submitting the report.
4. Submitted reports appear in **My Reports** with their current status.
5. Administrators use the **Admin Dashboard** to view all reported issues, filter by category, priority, or status, open individual issue details, and move an issue through the status workflow.

> **Note:** The current AI analysis is implemented as local, rule-based mock logic (no external AI API or API key is required). This makes the app fully functional out of the box and is designed so a real AI service could be integrated in a future version.

## Tech Stack

- React with TypeScript
- TanStack Router (file-based routing)
- Tailwind CSS
- shadcn/ui components
- lucide-react (icons)
- sonner (toast notifications)

## Project Structure

```
src/
  routes/
    report.tsx                     # Report an Issue page
  components/
    campusfix/
      IssueBits.tsx                # CategoryBadge, PriorityBadge
      SiteNav.tsx                  # PageShell / site navigation
    ui/
      button.tsx
      input.tsx
      label.tsx
      select.tsx
      textarea.tsx
  lib/
    campusfix/
      mockAi.ts                    # rule-based mock AI analysis (category, priority, title, action)
      store.ts                     # issue/report state (addIssue, setStudentName)
      types.ts                     # shared types (categories, priorities, locations)
    utils.ts                       # shared utilities (cn, formatPersonName)
```

## Running Locally

Requires Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```sh
git clone https://github.com/bharathjoshi10/campus-issue-solver.git
cd campus-issue-solver
npm i
npm run dev
```

## Live Demo

https://campus-issue-solver.vercel.app/

## Future Improvements

The following are planned/future ideas and are **not** part of the current implementation:

- Integrating a real external AI API for issue analysis in place of the current mock logic
- Persistent backend storage and database for reports (beyond current client-side state)
- User authentication for students and administrators
- Notifications when an issue's status changes
- Analytics and reporting for campus administrators

## Hackathon Context

CampusFix was built as a solo project for an Open Innovation hackathon challenge, with a focus on solving a real, relatable campus problem with a clear and functional end-to-end user flow within a limited build window. This project was built with [Lovable](https://lovable.dev).
