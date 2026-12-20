# GUATYES Security Specification

## 1. Data Invariants
1. A `booking` cannot exist without an atomically created `blockedSlot` document matching `incoming().slotId`.
2. A `blockedSlot` document ID is deterministically derived as `{artistId}_{YYYY-MM-DD}_{HHmm}` and contains zero PII.
3. No customer can read, list, update, or delete another customer's `booking`, `bookingRef`, `customer`, or `notification` record.
4. Only verified users (`request.auth.token.email_verified == true`) may submit bookings, upload reference images, or mark notifications as read.
5. Only studio administrators (verified `michaelangelofidelino@gmail.com` or UID present in `/admins/{uid}`) may mutate `artists`, `services`, `gallery`, `studioSettings`, block arbitrary slots, confirm/complete bookings, or list all bookings and customers.
6. All `createdAt` and `updatedAt` timestamps must match server `request.time`.
7. Once a `booking` reaches terminal status `completed` or `cancelled`, only an admin can modify it.

## 2. Dirty Dozen Attack Payloads (All MUST fail with PERMISSION_DENIED)
1. **Identity Spoofing on Booking Create**: Setting `ownerUid` to another user's UID.
2. **Unverified Admin Email Spoof**: Request with admin email string but `email_verified: false`.
3. **Shadow Field Injection on Booking**: Adding `isAdminApproved: true` or `discountPercent: 100`.
4. **Orphaned Booking Without Slot Lock**: Creating `/bookings/b1` without writing `/blockedSlots/{slotId}` in the same transaction.
5. **Double-Booking Overwrite**: Attempting to overwrite an existing `/blockedSlots/marlo_2026-12-20_1400`.
6. **Status Shortcutting on Create**: Creating a booking with `status: "confirmed"` instead of `"pending"`.
7. **Terminal State Mutation**: Customer trying to update a `cancelled` or `completed` booking back to `pending`.
8. **PII Blanket List Read**: Non-admin attempting `getDocs(collection(db, "bookings"))` without `where("ownerUid", "==", uid)`.
9. **Cross-User Booking Reference Read**: User B attempting `getDoc(doc(db, "bookingRefs", userABookingId))`.
10. **ID Poisoning**: Creating a document with a 500-char ID or invalid characters (`../hack`).
11. **Value Poisoning on Notification**: Non-admin updating notification `title` or `message` instead of only `isRead`.
12. **Client Timestamp Forgery**: Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
