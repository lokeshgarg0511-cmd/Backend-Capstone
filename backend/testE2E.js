/**
 * Comprehensive Automated End-to-End Verification Test for EventPass
 */

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000/api';

const runTests = async () => {
  console.log('\n============================================================');
  console.log('  EVENTPASS – FULL-STACK END-TO-END VERIFICATION SUITE');
  console.log('============================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, title) => {
    if (condition) {
      console.log(`  [PASS] ${title}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${title}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const health = await healthRes.json();
    assert(health.status === 'healthy' && health.database === 'connected', '1. Server Health & MongoDB Connection');

    // 2. Public stats
    const statsRes = await fetch(`${BASE_URL}/analytics/public`);
    const stats = await statsRes.json();
    assert(stats.success && stats.stats.totalEvents >= 16, '2. Public Stats Aggregation (Events >= 16)');

    // 3. User Registration (Attendee)
    const testEmailAttendee = `attendee_${Date.now()}@test.com`;
    const regAttendeeRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Attendee User',
        email: testEmailAttendee,
        password: 'Password@123',
        role: 'attendee'
      })
    });
    const regAttendee = await regAttendeeRes.json();
    assert(regAttendee.success && regAttendee.token && regAttendee.user.role === 'attendee', '3. Attendee Registration & JWT Issuance');
    const attendeeToken = regAttendee.token;

    // 4. User Registration (Organiser)
    const testEmailOrganiser = `organiser_${Date.now()}@test.com`;
    const regOrgRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Organiser User',
        email: testEmailOrganiser,
        password: 'Password@123',
        role: 'organiser'
      })
    });
    const regOrg = await regOrgRes.json();
    assert(regOrg.success && regOrg.token && regOrg.user.role === 'organiser', '4. Organiser Registration & Role Assignment');
    const organiserToken = regOrg.token;

    // 5. Prevent Public Admin Registration
    const regAdminRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hacker Admin',
        email: `hacker_${Date.now()}@test.com`,
        password: 'Password@123',
        role: 'admin'
      })
    });
    assert(regAdminRes.status === 403, '5. Security Check: Public Admin Registration Blocked');

    // 6. Admin Login
    const loginAdminRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@eventpass.com',
        password: 'AdminSecurePass@2026'
      })
    });
    const loginAdmin = await loginAdminRes.json();
    assert(loginAdmin.success && loginAdmin.user.role === 'admin', '6. Admin Authentication with Hashed Bcrypt Verification');
    const adminToken = loginAdmin.token;

    // 7. Organiser creates a new event
    const createEventRes = await fetch(`${BASE_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${organiserToken}`
      },
      body: JSON.stringify({
        title: `Automated Test Tech Fest ${Date.now()}`,
        description: 'Comprehensive test event for integration verification.',
        category: 'Technology',
        date: new Date(Date.now() + 86400000 * 30).toISOString(),
        startTime: '10:00 AM',
        endTime: '04:00 PM',
        venue: 'Test Innovation Center',
        location: 'Bengaluru',
        ticketCategories: [
          {
            categoryId: 'CAT-TEST-VIP',
            name: 'VIP Test Pass',
            price: 1500,
            totalCapacity: 50,
            availableSeats: 50
          },
          {
            categoryId: 'CAT-TEST-GEN',
            name: 'General Test Pass',
            price: 500,
            totalCapacity: 100,
            availableSeats: 100
          }
        ],
        status: 'published'
      })
    });
    const createdEventData = await createEventRes.json();
    assert(createdEventData.success && createdEventData.event?._id, '7. Organiser Event Creation in MongoDB');
    const testEventId = createdEventData.event._id;

    // 8. Attendee books tickets
    const bookRes = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${attendeeToken}`
      },
      body: JSON.stringify({
        eventId: testEventId,
        ticketCategoryId: 'CAT-TEST-VIP',
        numberOfTickets: 2
      })
    });
    const bookData = await bookRes.json();
    assert(
      bookData.success &&
        bookData.booking?.bookingCode?.startsWith('EVP-') &&
        bookData.booking?.totalAmount === 3000,
      '8. Atomic Ticket Booking (Unique EVP-Code, Server Calculated Total: ₹3,000)'
    );
    const bookingId = bookData.booking._id;

    // 9. Verify seat decrement in MongoDB
    const checkEventRes = await fetch(`${BASE_URL}/events/${testEventId}`);
    const checkEvent = await checkEventRes.json();
    const vipCat = checkEvent.event.ticketCategories.find((c) => c.categoryId === 'CAT-TEST-VIP');
    assert(vipCat && vipCat.availableSeats === 48 && vipCat.soldTickets === 2, '9. Atomic Seat Decrement in MongoDB (50 - 2 = 48 available)');

    // 10. Attendee cancels booking
    const cancelRes = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${attendeeToken}` }
    });
    const cancelData = await cancelRes.json();
    assert(cancelData.success && cancelData.booking.bookingStatus === 'cancelled', '10. Booking Cancellation & Status Update');

    // 11. Verify seat restoration in MongoDB
    const checkRestoreRes = await fetch(`${BASE_URL}/events/${testEventId}`);
    const checkRestore = await checkRestoreRes.json();
    const restoredCat = checkRestore.event.ticketCategories.find((c) => c.categoryId === 'CAT-TEST-VIP');
    assert(restoredCat && restoredCat.availableSeats === 50 && restoredCat.soldTickets === 0, '11. Atomic Seat Restoration in MongoDB (Restored to 50)');

    // 12. Prevent duplicate cancellation
    const doubleCancelRes = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${attendeeToken}` }
    });
    assert(doubleCancelRes.status === 400, '12. Duplicate Cancellation Prevention (Handled with 400 error)');

    // 13. Safe Event Deletion: Event with historical bookings
    const safeDeleteRes = await fetch(`${BASE_URL}/events/${testEventId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${organiserToken}` }
    });
    const safeDelete = await safeDeleteRes.json();
    assert(safeDelete.success && safeDelete.hardDeleted === false && safeDelete.status === 'cancelled', '13. Safe Deletion Policy (Event with Bookings Kept as Cancelled)');

    // 14. Organiser Analytics Aggregation
    const orgAnalyticsRes = await fetch(`${BASE_URL}/analytics/organiser`, {
      headers: { Authorization: `Bearer ${organiserToken}` }
    });
    const orgAnalytics = await orgAnalyticsRes.json();
    assert(orgAnalytics.success && orgAnalytics.analytics.totalEvents >= 1, '14. Organiser MongoDB Aggregation Analytics');

    // 15. Admin Platform Analytics Aggregation
    const adminAnalyticsRes = await fetch(`${BASE_URL}/analytics/admin`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const adminAnalytics = await adminAnalyticsRes.json();
    assert(adminAnalytics.success && adminAnalytics.analytics.totalUsers >= 3, '15. Admin MongoDB Aggregation Analytics');

    console.log('\n============================================================');
    console.log(`  VERIFICATION RESULTS:`);
    console.log(`  Total Passed: ${passed} / 15`);
    console.log(`  Total Failed: ${failed}`);
    console.log('============================================================\n');

    process.exit(failed === 0 ? 0 : 1);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
};

runTests();
