from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import Booking, Room


# Client bookings that are still pending are removed after 48 hours.
REMINDER_AFTER = timedelta(hours=24)
DELETE_AFTER = timedelta(hours=48)


def _booking_status_label(status_value: str) -> str:
    return {
        'pending': 'En attente',
        'confirmed': 'Confirmé',
        'paid': 'Payé',
        'cancelled': 'Annulé',
    }.get(status_value, status_value or '')


def _booking_item_label(booking: Booking) -> str:
    return getattr(booking, 'booked_item_name', '') or 'Non spécifié'


def _send_pending_confirmation_reminder_email(booking: Booking) -> None:
    email = (getattr(booking, 'customer_email', '') or '').strip()
    if not email:
        return

    subject = 'Rappel: votre réservation attend toujours une confirmation'
    body = (
        f"Bonjour {booking.customer_name},\n\n"
        "Votre réservation est toujours en attente de confirmation.\n"
        "Il vous reste 24 heures avant sa suppression automatique si elle n'est pas confirmée.\n\n"
        "Détails de la réservation :\n"
        f"- Référence : {booking.code}\n"
        f"- Prestation : {_booking_item_label(booking)}\n"
        f"- Type d'événement : {booking.event_type}\n"
        f"- Date début : {booking.start_date}\n"
        f"- Date fin : {booking.end_date}\n"
        f"- Statut : {_booking_status_label(booking.status)}\n\n"
        "Merci de contacter LaBertha Villa ou de finaliser les démarches nécessaires avant l'expiration.\n"
    )
    send_mail(
        subject=subject,
        message=body,
        from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None) or 'no-reply@hall.local',
        recipient_list=[email],
        fail_silently=False,
    )


def _send_auto_deletion_email(booking: Booking) -> None:
    email = (getattr(booking, 'customer_email', '') or '').strip()
    if not email:
        return

    subject = 'Suppression de votre réservation non confirmée'
    body = (
        f"Bonjour {booking.customer_name},\n\n"
        "Votre réservation a été supprimée automatiquement car elle est restée en attente de confirmation pendant plus de 48 heures.\n\n"
        "Détails de la réservation supprimée :\n"
        f"- Référence : {booking.code}\n"
        f"- Prestation : {_booking_item_label(booking)}\n"
        f"- Date début : {booking.start_date}\n"
        f"- Date fin : {booking.end_date}\n\n"
        "Si vous souhaitez réserver à nouveau, merci de contacter LaBertha Villa.\n"
    )
    send_mail(
        subject=subject,
        message=body,
        from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None) or 'no-reply@hall.local',
        recipient_list=[email],
        fail_silently=False,
    )


def _release_rooms_after_deletion(booking: Booking) -> None:
    """A deleted room booking must not keep its rooms marked as reserved."""
    room_ids = set(getattr(booking, 'selected_room_ids', []) or [])
    if getattr(booking, 'room_id', None):
        room_ids.add(booking.room_id)
    if not room_ids:
        return

    today = timezone.localdate()
    other_active_bookings = list(
        Booking.objects.filter(
            booking_type='room',
            status__in=['pending', 'confirmed', 'paid'],
        ).exclude(id=booking.id)
    )

    for room in Room.objects.filter(id__in=room_ids):
        if room.status != 'reserved':
            continue
        busy = any(
            room.id in set(other.selected_room_ids)
            and (not other.end_date or other.end_date >= today)
            for other in other_active_bookings
        )
        if not busy:
            room.status = 'available'
            room.save(update_fields=['status', 'updated_at'])


def process_pending_booking_expirations(now=None):
    """
    Remind client bookings after 24h and delete unconfirmed client bookings after 48h.
    Admin-created bookings are never touched.
    """
    now = now or timezone.now()
    reminder_cutoff = now - REMINDER_AFTER
    deletion_cutoff = now - DELETE_AFTER

    reminders_sent = 0
    bookings_deleted = 0

    reminder_bookings = Booking.objects.filter(
        booking_source='client',
        status='pending',
        created_at__lte=reminder_cutoff,
        created_at__gt=deletion_cutoff,
        pending_reminder_sent_at__isnull=True,
    )

    for booking in reminder_bookings:
        if (getattr(booking, 'customer_email', '') or '').strip():
            try:
                _send_pending_confirmation_reminder_email(booking)
            except Exception:
                pass
        booking.pending_reminder_sent_at = now
        booking.save(update_fields=['pending_reminder_sent_at'])
        reminders_sent += 1

    # Never delete a booking that already has payments recorded.
    expired_bookings = Booking.objects.filter(
        booking_source='client',
        status='pending',
        created_at__lte=deletion_cutoff,
        payments__isnull=True,
    ).distinct()

    for booking in expired_bookings:
        if (getattr(booking, 'customer_email', '') or '').strip():
            try:
                _send_auto_deletion_email(booking)
            except Exception:
                pass
        _release_rooms_after_deletion(booking)
        booking.delete()
        bookings_deleted += 1

    return {
        'reminders_sent': reminders_sent,
        'bookings_deleted': bookings_deleted,
    }
