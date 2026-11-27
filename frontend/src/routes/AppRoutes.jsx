import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public Pages
import Home from '../pages/Home';
import ExploreEvents from '../pages/ExploreEvents';
import EventDetails from '../pages/EventDetails';
import AboutUs from '../pages/AboutUs';
import ContactUs from '../pages/ContactUs';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import NotFound from '../pages/NotFound';

// Attendee Pages
import AttendeeOverview from '../pages/attendee/AttendeeOverview';
import MyBookings from '../pages/attendee/MyBookings';
import DigitalTickets from '../pages/attendee/DigitalTickets';
import AttendeeProfile from '../pages/attendee/AttendeeProfile';

// Organiser Pages
import OrganiserOverview from '../pages/organiser/OrganiserOverview';
import MyEvents from '../pages/organiser/MyEvents';
import CreateEvent from '../pages/organiser/CreateEvent';
import EditEvent from '../pages/organiser/EditEvent';
import OrganiserBookings from '../pages/organiser/OrganiserBookings';
import OrganiserAnalytics from '../pages/organiser/OrganiserAnalytics';
import OrganiserProfile from '../pages/organiser/OrganiserProfile';

// Admin Pages
import AdminOverview from '../pages/admin/AdminOverview';
import UserManagement from '../pages/admin/UserManagement';
import EventManagement from '../pages/admin/EventManagement';
import BookingManagement from '../pages/admin/BookingManagement';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminSettings from '../pages/admin/AdminSettings';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages with Standard Header/Footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<ExploreEvents />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Attendee Dashboard */}
      <Route
        path="/dashboard/attendee"
        element={
          <ProtectedRoute allowedRoles={['attendee', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AttendeeOverview />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="tickets" element={<DigitalTickets />} />
        <Route path="profile" element={<AttendeeProfile />} />
      </Route>

      {/* Organiser Dashboard */}
      <Route
        path="/dashboard/organiser"
        element={
          <ProtectedRoute allowedRoles={['organiser', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OrganiserOverview />} />
        <Route path="events" element={<MyEvents />} />
        <Route path="create-event" element={<CreateEvent />} />
        <Route path="edit-event/:id" element={<EditEvent />} />
        <Route path="bookings" element={<OrganiserBookings />} />
        <Route path="analytics" element={<OrganiserAnalytics />} />
        <Route path="profile" element={<OrganiserProfile />} />
      </Route>

      {/* Admin Dashboard */}
      <Route
        path="/dashboard/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="events" element={<EventManagement />} />
        <Route path="bookings" element={<BookingManagement />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* 404 Catch-All */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
