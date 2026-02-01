# Product Context

The Fitness Tracker backend supports a mobile client that syncs user data (categories, resources, completions) and performs CRUD operations. The API must support Clerk-authenticated users and maintain data isolation between users.

## Users
- Mobile app users authenticated via Clerk JWT.

## User Experience Goals
- Fast, predictable API responses with consistent error envelopes.
- Reliable sync endpoint returning all current data.
