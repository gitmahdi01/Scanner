# ReceiptsApp

Phase 1 project scaffold for a React Native Expo + Firebase receipt management platform.

## Architecture

- TypeScript only
- React Native with Expo
- Firebase / Firestore for backend
- Feature-based folder structure
- Repository pattern
- Organization-aware SaaS-ready design

## Next steps

1. Install dependencies: `npm install`
2. Add Firebase configuration in `app.json` extra or use environment variables in `src/services/firebase.ts`
3. create Firestore collections: `schools`, `users`, `receipts`
4. Phase 3 complete: receipt upload, OCR extraction, duplicate detection, and school-scoped receipt listing
5. Phase 4 complete: approval workflow, receipt detail review, admin approve/reject actions, reimbursement history tracking, and audit trail support

## Environment variables

- `EXPO_FIREBASE_API_KEY`
- `EXPO_FIREBASE_AUTH_DOMAIN`
- `EXPO_FIREBASE_PROJECT_ID`
- `EXPO_FIREBASE_STORAGE_BUCKET`
- `EXPO_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_FIREBASE_APP_ID`
- `GOOGLE_CLOUD_VISION_API_KEY` (optional for OCR)


<img width="818" height="550" alt="image" src="https://github.com/user-attachments/assets/cb40ec53-688e-4d67-86ef-e2bd19b13740" />
