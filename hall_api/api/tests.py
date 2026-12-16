from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from .models import Booking, Controle, Hall, Payment, Personnel, Room
from .views import _compute_booking_totals, _compute_room_addons_total


class PendingBookingAutomationTests(TestCase):
    def setUp(self):
        self.hall = Hall.objects.create(
            name='Grande Salle',
            capacity=250,
            price_per_day='150000.00',
        )

    def test_sends_pending_reminder_after_two_days(self):
        booking = Booking.objects.create(
            hall=self.hall,
            customer_name='Client Test',
            customer_email='client@example.com',
            event_type='Mariage',
            start_date=timezone.localdate() + timedelta(days=10),
            end_date=timezone.localdate() + timedelta(days=12),
            total_price='450000.00',
            status='pending',
            created_at=timezone.now() - timedelta(days=2, hours=1),
        )

        call_command('process_pending_bookings')

        booking.refresh_from_db()
        self.assertEqual(booking.status, 'pending')
        self.assertIsNotNone(booking.pending_reminder_sent_at)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn('attend toujours une confirmation', mail.outbox[0].subject)
        self.assertIn(str(booking.id), mail.outbox[0].body)

    def test_auto_cancels_pending_booking_after_three_days(self):
        booking = Booking.objects.create(
            hall=self.hall,
            customer_name='Client Test',
            customer_email='client@example.com',
            event_type='Séminaire',
            start_date=timezone.localdate() + timedelta(days=10),
            end_date=timezone.localdate() + timedelta(days=10),
            total_price='150000.00',
            status='pending',
            created_at=timezone.now() - timedelta(days=3, hours=1),
        )

        call_command('process_pending_bookings')

        booking.refresh_from_db()
        self.assertEqual(booking.status, 'cancelled')
        self.assertIsNotNone(booking.auto_cancelled_at)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn('Annulation automatique', mail.outbox[0].subject)
        self.assertIn(str(booking.id), mail.outbox[0].body)


class ControleApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = get_user_model().objects.create_user(
            username='controleur',
            password='test-pass-123',
            first_name='Alice',
            last_name='Test',
        )
        self.client.force_authenticate(self.user)

    def test_saves_control_data_and_records_creator(self):
        control_data = {
            'checklists': {'salle': {'avant': [{'label': 'Salle prête', 'done': True}]}},
            'rapport': {'nb_clients': '12', 'decisions': 'Suivi requis'},
        }

        response = self.client.post('/api/controles/', {
            'date': str(timezone.localdate()),
            'controleur': 'A. Test',
            'session': 'matin',
            'data': control_data,
        }, format='json')

        self.assertEqual(response.status_code, 201, getattr(response, 'data', None))
        controle = Controle.objects.get(id=response.data['id'])
        self.assertEqual(controle.date, timezone.localdate())
        self.assertEqual(controle.controleur, 'Alice Test')
        self.assertEqual(controle.session, 'matin')
        self.assertEqual(controle.data, control_data)
        self.assertEqual(controle.created_by, self.user)

    def test_filters_control_history_by_date_and_controller(self):
        today = timezone.localdate()
        response = self.client.post('/api/controles/', {
            'date': str(today),
            'session': 'matin',
            'data': {},
        }, format='json')
        self.assertEqual(response.status_code, 201, getattr(response, 'data', None))

        Controle.objects.create(
            date=today - timedelta(days=1),
            controleur='Other Controller',
            session='matin',
            data={},
            created_by=self.user,
        )

        date_response = self.client.get('/api/controles/', {'date': str(today)})
        self.assertEqual(date_response.status_code, 200)
        self.assertEqual(len(date_response.data), 1)
        self.assertEqual(date_response.data[0]['date'], str(today))

        controller_response = self.client.get('/api/controles/', {'controleur': 'alice'})
        self.assertEqual(controller_response.status_code, 200)
        self.assertEqual(len(controller_response.data), 1)
        self.assertEqual(controller_response.data[0]['controleur'], 'Alice Test')


class BookingAddonsPricingTests(TestCase):
    def test_compute_totals_with_additional_services(self):
        hall = Hall.objects.create(
            name='Salle Services',
            capacity=100,
            price_per_day='100000.00',
            additional_services=[
                {'name': 'Sonorisation', 'price': '25000.00', 'has_subservices': False, 'subservices': []},
                {'name': 'Décoration', 'price': '0.00', 'has_subservices': True, 'subservices': [
                    {'name': 'Simple', 'price': '30000.00'},
                    {'name': 'Premium', 'price': '60000.00'},
                ]},
            ],
        )

        start = timezone.localdate() + timedelta(days=10)
        end = start + timedelta(days=1)
        selected = [
            {'name': 'Sonorisation'},
            {'name': 'Décoration', 'subservices': [{'name': 'Premium'}]},
        ]

        base_total, addons_total, total, normalized_selected, subtotal_ht, tva_rate, tva_amount, discount = _compute_booking_totals(hall, start, end, selected)
        self.assertEqual(str(base_total), '200000.00')
        self.assertEqual(str(addons_total), '85000.00')
        self.assertEqual(str(total), '285000.00')
        self.assertEqual(str(discount), '0.00')
        self.assertEqual(normalized_selected[0]['name'], 'Sonorisation')
        self.assertEqual(normalized_selected[1]['name'], 'Décoration')

    def test_compute_room_totals_with_services_merged_from_multiple_rooms(self):
        room_a = Room.objects.create(
            name='Chambre A',
            room_number='101',
            room_type='double',
            status='available',
            capacity=2,
            price_per_night='50000.00',
            additional_services=[
                {'name': 'Petit-déjeuner', 'price': '10000.00', 'has_subservices': False, 'subservices': []},
                {'name': 'Navette', 'price': '0.00', 'has_subservices': True, 'subservices': [
                    {'name': 'Aéroport', 'price': '15000.00'},
                ]},
            ],
        )
        room_b = Room.objects.create(
            name='Chambre B',
            room_number='102',
            room_type='double',
            status='reserved',
            capacity=2,
            price_per_night='50000.00',
            additional_services=[
                {'name': 'Petit-déjeuner', 'price': '8000.00', 'has_subservices': False, 'subservices': []},
                {'name': 'Navette', 'price': '0.00', 'has_subservices': True, 'subservices': [
                    {'name': 'Aéroport', 'price': '12000.00'},
                ]},
            ],
        )

        selected = [
            {'name': 'Petit-déjeuner', 'quantity': 2},
            {'name': 'Navette', 'subservices': [{'name': 'Aéroport', 'quantity': 1}]},
        ]

        addons_total, normalized_selected = _compute_room_addons_total([room_a, room_b], selected)
        self.assertEqual(str(addons_total), '51000.00')
        self.assertEqual(normalized_selected[0]['name'], 'Petit-déjeuner')
        self.assertEqual(normalized_selected[1]['name'], 'Navette')


class BookingRoomNightPricingTests(TestCase):
    def setUp(self):
        self.room = Room.objects.create(
            name='Chambre Nuit',
            room_number='201',
            room_type='double',
            capacity=2,
            price_per_night='50000.00',
        )

    def test_single_night_room_is_billed_one_night(self):
        start = timezone.localdate() + timedelta(days=10)
        end = start + timedelta(days=1)  # 1 nuit -> 1 x 50 000
        base_total, *_ = _compute_booking_totals(self.room, start, end, [], booking_type='room')
        self.assertEqual(str(base_total), '50000.00')

    def test_same_day_room_is_billed_one_night(self):
        start = timezone.localdate() + timedelta(days=10)
        base_total, *_ = _compute_booking_totals(self.room, start, start, [], booking_type='room')
        self.assertEqual(str(base_total), '50000.00')

    def test_multi_night_room_is_billed_per_night(self):
        start = timezone.localdate() + timedelta(days=10)
        end = start + timedelta(days=3)  # 3 nuits -> 3 x 50 000
        base_total, *_ = _compute_booking_totals(self.room, start, end, [], booking_type='room')
        self.assertEqual(str(base_total), '150000.00')

    def test_room_price_includes_tcsth_instead_of_adding_it(self):
        start = timezone.localdate() + timedelta(days=10)
        end = start + timedelta(days=1)  # 1 nuit -> 50 000 TTC
        base_total, addons_total, total, _, subtotal_ht, tva_rate, tva_amount, discount = _compute_booking_totals(
            self.room, start, end, [], booking_type='room'
        )
        self.assertEqual(str(base_total), '50000.00')
        self.assertEqual(str(total), '50000.00')
        self.assertEqual(str(subtotal_ht), '47619.05')
        self.assertEqual(str(tva_rate), '5.00')
        self.assertEqual(str(tva_amount), '2380.95')
        self.assertEqual(str(discount), '0.00')

    def test_hall_keeps_inclusive_days(self):
        hall = Hall.objects.create(name='Salle Jours', capacity=80, price_per_day='100000.00')
        start = timezone.localdate() + timedelta(days=10)
        same_day, *_ = _compute_booking_totals(hall, start, start, [], booking_type='hall')
        two_days, *_ = _compute_booking_totals(hall, start, start + timedelta(days=1), [], booking_type='hall')
        self.assertEqual(str(same_day), '100000.00')
        self.assertEqual(str(two_days), '200000.00')


class BookingRoomNightApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = get_user_model().objects.create_user(
            username='reception',
            password='test-pass-123',
            is_staff=True,
        )
        self.client.force_authenticate(self.user)
        self.room = Room.objects.create(
            name='Chambre API',
            room_number='301',
            room_type='double',
            capacity=2,
            price_per_night='50000.00',
        )
        self.start = timezone.localdate() + timedelta(days=20)

    def _create_room_booking(self, end_date):
        return self.client.post('/api/bookings/', {
            'booking_type': 'room',
            'room': self.room.id,
            'room_ids': [self.room.id],
            'customer_kind': 'individual',
            'customer_name': 'Client Une Nuit',
            'customer_phone': '0788000000',
            'customer_email': '',
            'event_type': 'Séjour',
            'start_date': str(self.start),
            'end_date': str(end_date),
            'total_price': '0.00',
            'discount_amount': '0.00',
            'additional_services_selected': [],
        }, format='json')

    def test_single_night_room_booking_is_created_and_billed_once(self):
        response = self._create_room_booking(self.start + timedelta(days=1))
        self.assertEqual(response.status_code, 201, getattr(response, 'data', None))
        booking = Booking.objects.get(id=response.data['id'])
        # 1 nuit x 50 000 TTC (TCSTH 5% deja incluse) = 50 000 TTC (et non 2 nuits)
        self.assertEqual(str(booking.total_price), '50000.00')
        self.assertEqual(str(booking.subtotal_ht), '47619.05')
        self.assertEqual(str(booking.tva_amount), '2380.95')
        self.assertEqual(booking.start_date, self.start)
        self.assertEqual(booking.end_date, self.start + timedelta(days=1))

    def test_same_day_room_booking_is_billed_one_night(self):
        response = self._create_room_booking(self.start)
        self.assertEqual(response.status_code, 201, getattr(response, 'data', None))
        booking = Booking.objects.get(id=response.data['id'])
        self.assertEqual(str(booking.total_price), '50000.00')


class BookingDiscountPricingTests(TestCase):
    def setUp(self):
        self.hall = Hall.objects.create(
            name='Salle Remise',
            capacity=150,
            price_per_day='100000.00',
        )

    def test_compute_totals_with_discount(self):
        start = timezone.localdate() + timedelta(days=5)
        end = start + timedelta(days=1)  # 2 days -> 200 000
        discount_amount = 30000

        base_total, addons_total, total, normalized_selected, subtotal_ht, tva_rate, tva_amount, discount = _compute_booking_totals(
            self.hall, start, end, [], discount_amount=discount_amount
        )
        self.assertEqual(str(base_total), '200000.00')
        self.assertEqual(str(discount), '30000.00')
        self.assertEqual(str(subtotal_ht), '170000.00')
        self.assertEqual(str(total), '170000.00')

    def test_discount_cannot_exceed_total(self):
        start = timezone.localdate() + timedelta(days=5)
        end = start  # 1 day -> 100 000
        discount_amount = 250000  # greater than 100 000

        base_total, addons_total, total, normalized_selected, subtotal_ht, tva_rate, tva_amount, discount = _compute_booking_totals(
            self.hall, start, end, [], discount_amount=discount_amount
        )
        self.assertEqual(str(base_total), '100000.00')
        self.assertEqual(str(discount), '100000.00')
        self.assertEqual(str(subtotal_ht), '0.00')
        self.assertEqual(str(total), '0.00')


class PaymentInvoiceEmailTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.hall = Hall.objects.create(
            name='Grande Salle',
            capacity=250,
            price_per_day='150000.00',
        )

    def test_sends_invoice_email_when_new_paid_payment_has_customer_email(self):
        booking = Booking.objects.create(
            hall=self.hall,
            customer_name='Client Test',
            customer_email='client@example.com',
            event_type='Mariage',
            start_date=timezone.localdate() + timedelta(days=10),
            end_date=timezone.localdate() + timedelta(days=11),
            total_price='300000.00',
            status='confirmed',
        )

        response = self.client.post('/api/payments/', {
            'booking': booking.id,
            'date': str(timezone.localdate()),
            'reference': 'REF-EMAIL-001',
            'amount': '100000.00',
            'method': 'Cash',
            'kind': 'advance',
            'status': 'paid',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['invoice_email_sent'])
        self.assertEqual(Payment.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['client@example.com'])
        self.assertIn('Recu de paiement', mail.outbox[0].subject)
        self.assertIn(booking.code, mail.outbox[0].subject)
        self.assertIn(booking.code, mail.outbox[0].body)
        self.assertIn('100 000.00 Fbu', mail.outbox[0].body)
        self.assertEqual(len(mail.outbox[0].alternatives), 1)
        self.assertIn('text/html', mail.outbox[0].alternatives[0][1])

    def test_skips_invoice_email_when_booking_has_no_customer_email(self):
        booking = Booking.objects.create(
            hall=self.hall,
            customer_name='Client Sans Email',
            customer_email='',
            event_type='Conference',
            start_date=timezone.localdate() + timedelta(days=15),
            end_date=timezone.localdate() + timedelta(days=15),
            total_price='150000.00',
            status='confirmed',
        )

        response = self.client.post('/api/payments/', {
            'booking': booking.id,
            'date': str(timezone.localdate()),
            'reference': 'REF-EMAIL-002',
            'amount': '50000.00',
            'method': 'Cash',
            'kind': 'advance',
            'status': 'paid',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.data['invoice_email_sent'])
        self.assertEqual(Payment.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 0)

    def test_sends_invoice_email_with_discount_breakdown(self):
        booking = Booking.objects.create(
            hall=self.hall,
            customer_name='Client Remise',
            customer_email='remise@example.com',
            event_type='Gala',
            start_date=timezone.localdate() + timedelta(days=20),
            end_date=timezone.localdate() + timedelta(days=20),
            total_price='120000.00',
            discount_amount='30000.00',
            discount_reason='Promotion speciale',
            status='confirmed',
        )

        response = self.client.post('/api/payments/', {
            'booking': booking.id,
            'date': str(timezone.localdate()),
            'reference': 'REF-REMISE-001',
            'amount': '120000.00',
            'method': 'Virement',
            'kind': 'full',
            'status': 'paid',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['invoice_email_sent'])
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn('Remise accordée', mail.outbox[0].body)
        self.assertIn('30 000.00 Fbu', mail.outbox[0].body)
        self.assertIn('Promotion speciale', mail.outbox[0].body)
        html_content = mail.outbox[0].alternatives[0][0]
        self.assertIn('Remise accordée', html_content)
        self.assertIn('Promotion speciale', html_content)


class BookingRoomCancellationApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = get_user_model().objects.create_user(
            username='owner',
            password='test-pass-123',
            is_staff=True,
        )
        self.client.force_authenticate(self.owner)
        self.room = Room.objects.create(
            name='Chambre Annulation',
            room_number='401',
            room_type='double',
            capacity=2,
            price_per_night='50000.00',
        )
        self.start = timezone.localdate() + timedelta(days=10)

    def _create_room_booking(self):
        response = self.client.post('/api/bookings/', {
            'booking_type': 'room',
            'room': self.room.id,
            'room_ids': [self.room.id],
            'customer_kind': 'individual',
            'customer_name': 'Client Absent',
            'customer_phone': '0788000001',
            'customer_email': '',
            'event_type': 'Séjour',
            'start_date': str(self.start),
            'end_date': str(self.start + timedelta(days=1)),
            'total_price': '0.00',
            'discount_amount': '0.00',
            'additional_services_selected': [],
        }, format='json')
        self.assertEqual(response.status_code, 201, getattr(response, 'data', None))
        return Booking.objects.get(id=response.data['id'])

    def test_manager_can_remove_room_reservation_from_checkin_with_note(self):
        booking = self._create_room_booking()
        self.room.refresh_from_db()
        self.assertEqual(self.room.status, 'reserved')

        response = self.client.post(
            f'/api/bookings/{booking.id}/cancel-room-reservation/',
            {'note': 'Client absent'},
            format='json',
        )

        self.assertEqual(response.status_code, 200, getattr(response, 'data', None))
        booking.refresh_from_db()
        self.room.refresh_from_db()
        self.assertEqual(booking.status, 'cancelled')
        self.assertEqual(booking.cancellation_note, 'Client absent')
        self.assertEqual(self.room.status, 'available')

    def test_receptionist_cannot_remove_room_reservation_from_checkin(self):
        receptionist = get_user_model().objects.create_user(
            username='reception',
            password='test-pass-123',
            is_staff=True,
        )
        Personnel.objects.create(user=receptionist, name='Reception', role='receptionniste')
        booking = self._create_room_booking()
        self.client.force_authenticate(receptionist)

        response = self.client.post(
            f'/api/bookings/{booking.id}/cancel-room-reservation/',
            {'note': 'Non autorisé'},
            format='json',
        )

        self.assertEqual(response.status_code, 403)
        booking.refresh_from_db()
        self.assertEqual(booking.status, 'pending')
        self.assertEqual(booking.cancellation_note, '')

