from django.core.management.base import BaseCommand

from api.booking_automation import process_pending_booking_expirations


class Command(BaseCommand):
    help = "Remind unconfirmed client bookings after 24h and delete them after 48h."

    def handle(self, *args, **options):
        result = process_pending_booking_expirations()
        self.stdout.write(
            self.style.SUCCESS(
                f"Pending bookings processed: reminders_sent={result['reminders_sent']}, "
                f"bookings_deleted={result['bookings_deleted']}"
            )
        )
