# DM Workshop Landing Page

## Current State
- Landing page with application form
- Admin panel (accessible via ?admin=true) with Internet Identity login for managing webhook URL
- Backend stores applications and webhook URL
- Form submits via backend actor which calls Google Sheets webhook

## Requested Changes (Diff)

### Add
- Direct Google Sheets POST from frontend on form submit (hardcoded webhook URL)

### Modify
- ApplicationForm handleSubmit: after backend submission, also POST directly to Google Sheets URL from frontend
- Remove admin panel component and all related code (AdminPanel, isAdminMode, admin imports)
- App component: always render LandingPage, no admin routing

### Remove
- AdminPanel component
- isAdminMode() function
- useGetWebhookUrl, useSetWebhookUrl hooks usage
- Internet Identity login imports from App.tsx
- Admin-related lucide icons (Lock, LogOut, Save, Copy, ExternalLink)
- Table, Badge components (only used in admin)

## Implementation Plan
1. Update App.tsx: remove AdminPanel, isAdminMode, all admin imports
2. Update handleSubmit in ApplicationForm: POST directly to hardcoded Google Sheets URL
3. Keep backend submitApplication call for data storage on ICP
4. Clean up unused imports
