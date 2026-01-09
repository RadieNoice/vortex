# Project Overview

This is a **face recognition attendance system** built with React and Vite. The project uses facial embeddings to identify users and track attendance logs.

## Tech Stack

- **Frontend Framework**: React 19.2.0 with Vite
- **Face Recognition**: [@vladmandic/face-api](https://www.npmjs.com/package/@vladmandic/face-api) library
- **Backend**: Supabase (for storing face embeddings and user data)
- **Linting**: ESLint with React-specific rules

## Key Components

### 1. `src/components/Face_embedding.jsx`
- Captures face embeddings from a live webcam feed
- Uses face-api.js models (SSD MobileNet, Face Landmarks, Face Recognition)
- Extracts 128-dimensional face descriptors for enrollment

### 2. `src/components/Scanner.jsx`
- Performs face recognition by comparing uploaded images against stored embeddings
- Uses Euclidean distance matching with a 0.45 threshold
- Identifies users by matching their facial features

### 3. `src/components/Userlogs.jsx`
- Placeholder component for displaying attendance logs (not yet implemented)

### 4. `src/pages/Dashboard.jsx`
- Main page that renders all three components together

## Database

The `src/helperfns/supabase.js` helper connects to Supabase and queries the `face_embeddings` table, which stores:
- `user_id`: User identifier
- `embedding`: 128-dimensional face vector

## Workflow

1. **Enrollment**: Users capture their face via `Face_embedding` component
2. **Recognition**: Users upload a photo via `Scanner` to check attendance
3. **Logging**: Attendance records would be displayed in `Userlogs`

## Development

Run the project with:
```sh
npm run dev
```

Build for production:
```sh
npm run build
```

## Environment Setup

Create a `.env` file at the root of the project (`fontend/.env`) with:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Note**: Environment variables in Vite must be prefixed with `VITE_` to be exposed to client code.
