/**
 * Socket.IO Handler for EventPass Real-Time Updates
 */
const initSocketIO = (io) => {
  io.on('connection', (socket) => {
    // Join event room for live seat availability
    socket.on('joinEvent', (eventId) => {
      if (eventId) {
        const roomName = `event_${eventId}`;
        socket.join(roomName);
      }
    });

    // Leave event room
    socket.on('leaveEvent', (eventId) => {
      if (eventId) {
        const roomName = `event_${eventId}`;
        socket.leave(roomName);
      }
    });

    socket.on('disconnect', () => {
      // Disconnect handling
    });
  });
};

/**
 * Broadcast updated ticket seat availability to all users in the event room
 * @param {object} io - Socket.io instance
 * @param {string} eventId - ID of the event
 * @param {Array} ticketCategories - Latest ticket categories from MongoDB
 */
const emitSeatAvailabilityUpdate = (io, eventId, ticketCategories) => {
  if (io && eventId) {
    io.to(`event_${eventId}`).emit('seatAvailabilityUpdated', {
      eventId,
      ticketCategories,
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = {
  initSocketIO,
  emitSeatAvailabilityUpdate
};
