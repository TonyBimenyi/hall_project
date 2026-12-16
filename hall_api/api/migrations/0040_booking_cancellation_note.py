from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0039_booking_booking_source'),
    ]

    operations = [
        migrations.AddField(
            model_name='booking',
            name='cancellation_note',
            field=models.TextField(blank=True, default=''),
        ),
    ]
