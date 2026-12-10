import time

from .booking_automation import process_pending_booking_expirations


# Keep the check cheap: at most one pass per hour per server process.
RUN_INTERVAL_SECONDS = 60 * 60
_last_run = 0.0


class PendingBookingExpiryMiddleware:
    """Automatically removes unconfirmed client bookings older than 48 hours."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        global _last_run
        now = time.monotonic()
        if now - _last_run >= RUN_INTERVAL_SECONDS:
            _last_run = now
            try:
                process_pending_booking_expirations()
            except Exception:
                # Never break a request because of the housekeeping job.
                pass
        return self.get_response(request)
