# Booking API

## Endpoints

### `GET /api/bookings`
Retrieves paginated list of all bookings.

### `GET /api/bookings/:id`
Retrieves a specific booking.

### `POST /api/bookings/request`
Requests a booking for a specific resource, checking for overlapping intervals.

### `PUT /api/bookings/:id/approve`
Approves a booking request. Only by Admin/Manager/Dept Head.

### `PUT /api/bookings/:id/reject`
Rejects a booking request.

### `PUT /api/bookings/:id/check-in`
Check into an approved booking.

### `PUT /api/bookings/:id/check-out`
Check out of a booking.

### `PUT /api/bookings/:id/complete`
Marks a booking as fully completed.

### `PUT /api/bookings/:id/cancel`
Cancels the booking.
