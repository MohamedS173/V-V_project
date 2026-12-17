# Original Numbered Functional Requirements (`FR-01`–`FR-34`)

Source: Approved CSC411 Project Proposal (`CSC411_SUT_Documentation_Black.pdf`, Section 4).  
*Note: Per project integrity rules, original requirements are preserved verbatim below. Discrepancies and clarifications identified during static review are recorded separately in `docs/requirements/revised-requirements.md`.*

## 01. User Authentication & Session Management
- **FR-01:** The system shall allow registration with required full name, valid unique email, unique username and matching passwords of at least 6 characters; store a hashed password and create a user account. `[accountController.register; User]`
- **FR-02:** The system shall authenticate active users by email or username and password, issue a signed JWT, support token verification and logout, and reject invalid credentials or deactivated accounts. `[accountController.login / verify / logout; authMiddleware]`

## 02. User Profile Management
- **FR-03:** The system shall allow authenticated users to view and edit profile details; enforce full name (2–100 chars), username (3–30 chars), valid email and other profile field constraints, and require the current password for email changes. `[profileController.updatePersonalInfo]`
- **FR-04:** The system shall allow profile photo upload/removal (maximum 5 MB), password changes (at least 8 chars and 3 of 4 character classes), review management, notification preferences and account deletion only with DELETE confirmation. `[profileController; profileRoutes]`

## 03. Public Event Discovery & Seat Maps
- **FR-05:** The system shall display approved events in upcoming, past or all views, including details, organizer profiles, view counts and availability/urgency indicators; apply the reported venue-confirmation gate where relevant. `[Event.getAll; eventController.getAll / getById / trackView; organizerController]`
- **FR-06:** The system shall expose Standard, Special and VIP seat capacities and occupied seat numbers, excluding cancelled bookings; reject unknown event IDs. `[eventController.getSeatMap; Booking]`

## 04. Organizer Event Management
- **FR-07:** The system shall permit eligible authenticated organizers to create events with required title, location, future start, valid registration deadline before the start and positive total seat capacity; compute listing fee, initialize vault and trigger AI evaluation. `[eventController.create; eventSeating; platformFeeService]`
- **FR-08:** The system shall allow organizers to manage their events (view, update, delete, cancel and preview cancellation); process eligible event cancellation refunds and notify affected users. `[eventController.update / delete / cancelEventWithRefunds]`

## 05. Multi-Tier Seat Reservation & Checkout
- **FR-09:** The system shall accept seat bookings only for approved, non-expired events with sufficient capacity; reject duplicated, occupied or out-of-tier seat numbers. `[walletController.payForBooking; bookingController.create; eventSeating]`
- **FR-10:** The system shall support card, wallet and split payments; enforce balance and split constraints, apply eligible promo codes and atomically record booking/payment, debit wallet as applicable, credit vault, update seats and notify users. `[walletController.payForBooking; promoPricing; walletService; eventVaultService]`

## 06. Booking Cancellation & Wallet Refunds
- **FR-11:** The system shall permit booking owners to preview refunds and cancel eligible full bookings or individual confirmed, unchecked-in seats; reject repeat cancellations and checked-in seat cancellations. `[bookingController.previewCancel / cancel / cancelSeat]`
- **FR-12:** The system shall restore seat availability, update booking state/remaining seats, transfer the applicable paid amount from vault to attendee wallet and notify the first waiting user, if present. `[calculateRefundPolicy; refundWalletUtils; eventVaultService]`

## 07. Attendee Ticket Check-In
- **FR-13:** The system shall allow only the event organizer to check in confirmed attendees using a single-seat booking ID or individual ticket code; reject invalid codes, duplicate check-ins and multi-seat check-in by booking ID. `[bookingController.checkIn / checkInByTicketCode]`
- **FR-14:** The system shall record seat-level check-ins and mark the booking attended only when all its seats are checked in; create the event check-in record and notify the attendee. `[bookingController.markSeatCheckedIn; Booking]`

## 08. Promo Code Management & Waitlist
- **FR-15:** The system shall allow event owners to create, list, activate, deactivate and delete promo codes. Validate active, unexpired codes below their usage limit; calculate fixed/percentage per-ticket discounts capped at the ticket price. `[eventController.createPromoCode / validatePromoCode; promoPricing]`
- **FR-16:** The system shall allow authenticated users to join the waitlist only for non-expired sold-out events, reject duplicate entries and notify the first waiting user when a seat becomes available. `[eventController.joinWaitlist; bookingController.notifyFirstWaitlistUser]`

## 09. Digital Wallet & Card Withdrawals
- **FR-17:** The system shall allow users to view wallet balance and filtered transaction history with running balance; accept top-ups of 50–10,000 EGP inclusive and atomically credit the wallet and record payment/ledger entries. `[walletController.getWallet / topUpWallet; walletService]`
- **FR-18:** The system shall accept withdrawals of at least 100 EGP within available balance, with card number length 12–19 digits and valid card details; reject concurrent pending/processing requests, debit wallet and create a pending request with reference ID. `[walletController.withdrawToCard / getWithdrawalStatus]`

## 10. Event Publishing Payments
- **FR-19:** The system shall process event listing fees using card, wallet or split payment, using the server-calculated fee rather than a client-supplied amount; enforce applicable wallet balance rules. `[paymentController.create; platformFeeService]`
- **FR-20:** The system shall record payment, mark event payment status paid, credit the platform wallet for non-venue-booked events, and unlock AI marketing setup. `[paymentController; platformWalletService; marketingController]`

## 11. Organizer Event Vault & Analytics
- **FR-21:** The system shall restrict vault and post-event analytics access to the organizer as applicable; after an event ends, provide attendance/revenue and other summary metrics, transaction history and CSV/PDF report exports. `[eventController.getVault / getPostEventSummary / exportPostEventReport]`
- **FR-22:** The system shall release vault funds after event completion and allow an eligible organizer to withdraw a positive released balance once, crediting the personal wallet and marking the vault withdrawn. `[eventVaultService.withdrawalEligibility; eventController.withdrawVault]`

## 12. Favorites, Reviews, Followers & Notifications
- **FR-23:** The system shall allow users to add/remove/check favorite events, follow/unfollow organizers without self-following, and calculate the reported organizer verification badge. `[favoriteController; organizerController]`
- **FR-24:** The system shall allow one review per confirmed attendee per ended event with rating 1–5; support review editing/deletion. Deliver and manage notifications according to user preferences; execute event expiry, vault release, reminder and review-prompt jobs. `[eventController; profileController; notificationController; eventLifecycleService]`

## 13. Real-Time Event Chat
- **FR-25:** The system shall restrict event chat to hosts and confirmed attendees of active events; exchange and persist messages of at most 500 characters, enforce a 1-second rate limit and track read/online state. `[chatController; chatService; socketHandler]`
- **FR-26:** The system shall allow hosts to lock/unlock chat; block non-host messages while locked and remove chat messages after the reported seven-day post-expiry period. `[chatController; chatCleanupService]`

## 14. Support, FAQs & Subscription Plans
- **FR-27:** The system shall allow authenticated users to submit and view support tickets with a normalized category, subject of 1–255 characters and message of 1–500 characters; link requests to the authenticated user. `[supportController; SupportTicket]`
- **FR-28:** The system shall display public FAQs and enabled subscription plans; allow admin replies to support requests and notify users. `[faqRoutes; subscriptionRoutes; adminController]`

## 15. AI Feasibility, Prediction Notebooks & Marketing
- **FR-29:** The system shall trigger event feasibility evaluation; apply the reported approval threshold of 0.5, retain pending on service errors, and support organizer prediction notebook creation, editing, deletion and prediction requests. `[aiDecisionService; notebookController; notebookPredictionController]`
- **FR-30:** The system shall provide rule-based AI assistant responses; restrict marketing setup/generation to paid events and send the appropriate marketing input to the configured AI service. `[aiController; marketingController; openAiMarketingService]`

## 16. Admin Control Panel & Financial Oversight
- **FR-31:** The system shall authenticate administrators using session-backed JWTs, enforce the configured inactivity timeout (default 15 minutes), and display dashboard statistics and revenue reports/exports. `[adminAuthMiddleware; adminController]`
- **FR-32:** The system shall allow administrators to manage users, event approvals, bookings and cancellations; enforce access and event-state rules, notify affected users, and record audit actions. `[adminController.updateEventApproval; adminController]`
- **FR-33:** The system shall allow withdrawals to move from pending to processing/completed/failed and from processing to completed/failed; reject other state changes, refund failed requests once, and log/notify on review. `[adminController.updateWalletWithdrawalStatus; refundWalletUtils]`
- **FR-34:** The system shall allow administrators to manage platform wallet fees/withdrawals, support tickets, FAQs, subscriptions, broadcasts, site settings and audit logs; enforce lockdown on non-admin web/API access while maintaining admin access. `[adminController; platformWalletService; platformAccessMiddleware]`
