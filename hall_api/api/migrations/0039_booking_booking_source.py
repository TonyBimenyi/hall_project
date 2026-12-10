from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0038_controle'),
    ]

    operations = [
        migrations.AddField(
            model_name='booking',
            name='booking_source',
            field=models.CharField(
                choices=[('admin', 'Admin'), ('client', 'Client')],
                default='admin',
                max_length=20,
            ),
        ),
    ]
