# Security Specification: SocialMarket

## 1. Data Invariants
- Users can only edit their own profile.
- Posts must have a valid `authorId` matching the authenticated user.
- Listings must have a valid `vendorId` matching the authenticated user.
- Likes on posts are tracked by userId to prevent double-liking.
- Comments can only be deleted by the author of the comment or the author of the post.
- Messages can only be read/written by participants in the chat.
- Timestamps must be server-generated (`request.time`).
- Prices must be positive numbers.

## 2. The "Dirty Dozen" Payloads (Deny Cases)
1. **Identity Theft**: Update another user's bio.
2. **Post Spoofing**: Create a post with someone else's `authorId`.
3. **Ghost Feature**: Inject `isAdmin: true` into a user profile.
4. **Infinite Price**: Create a listing with a negative price or a price that is not a number.
5. **Chat Eavesdropping**: Read messages from a chat where the user is not a participant.
6. **Double Liking**: Create multiple like documents for the same user on the same post (handled by doc path `/posts/{postId}/likes/{userId}`).
7. **Bypassing Immutability**: Change the `createdAt` timestamp of a post.
8. **Malicious Content**: Inject 1MB of text into a comment.
9. **Listing Hijacking**: Change the `vendorId` of an existing listing to yourself.
10. **Shadow Field Injection**: Add a hidden field `isVerified: true` to a listing.
11. **Unauthorized Deletion**: Delete someone else's listing.
12. **Spam Comments**: Create a comment without being signed in.

## 3. Test Runner Concept
The `firestore.rules` will be designed to fail all the above scenarios. I will implement helpers like `isValidUser`, `isValidPost`, `isValidListing`, etc., to enforce these.
