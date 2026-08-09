# Campus Connect Fix

Build a complete, functional, responsive web application called "CampusFix".

CONTEXT:

This is an 8-hour solo hackathon project for an Open Innovation challenge. The goal is to solve a meaningful real-world problem with a polished working website.

PROBLEM:

Students frequently notice problems around their college campus such as broken lights, damaged desks, water leaks, overflowing garbage, broken fans, damaged infrastructure, and unsafe areas. Reporting these issues is usually informal and unstructured, making it difficult for campus management to prioritize and track them.

SOLUTION:

CampusFix is an AI-assisted campus issue reporting and management platform.

A student should be able to:

1. View the CampusFix home/dashboard.

2. Submit a campus issue.

3. Enter a description of the problem.

4. Select or enter the location.

5. Upload an optional photo.

6. Submit the report.

7. See the submitted report and its status.

8. View previously submitted reports.

The system should turn an unstructured report into structured information:

- Category

- Priority/severity

- Short issue title

- Location

- Description

- Status

The application should also have an ADMIN DASHBOARD where a campus administrator can:

1. View all reported issues.

2. See total issues.

3. See high-priority issues.

4. Filter issues by category, priority and status.

5. Open an issue to see its details.

6. Change issue status:

   Reported → Assigned → In Progress → Resolved.

IMPORTANT AI FEATURE:

The application should be designed so that an AI service can analyze a student's description and classify:

- issue category

- priority

- concise title

- recommended action

For the first version, create a working mock AI analysis if a real AI API is not yet configured. Do NOT require an API key just to demonstrate the application.

IMPORTANT:

- This must be a REAL WORKING WEB APP, not just a static landing page.

- Use realistic sample data where appropriate.

- Make the main user flow functional.

- Make it responsive on desktop and mobile.

- Use a clean, modern, professional design suitable for a hackathon.

- Make the UI intuitive enough that a judge can understand the application without explanation.

- Include polished loading states, empty states, success messages and error handling.

- Do not add unnecessary features.

- Do not build a chatbot.

- Do not build social media features.

- Do not add complicated authentication unless it is necessary for the implementation.

- Keep the architecture simple enough for a solo beginner to maintain during an 8-hour hackathon.

PAGES:

1. Landing/Home

2. Student Dashboard

3. Report an Issue

4. My Reports

5. Admin Dashboard

6. Issue Details

DESIGN:

Use a modern civic-tech / campus-management aesthetic.

Prioritize clarity and usability over excessive animations.

Use cards, status badges, priority indicators and clear navigation.

The website must look excellent on both desktop and mobile.

Before implementing, plan the application structure internally and then build the complete first version.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f9639825-0164-454e-9187-04e248bcbba9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
