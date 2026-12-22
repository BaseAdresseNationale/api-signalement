import { MailerModule, MailerService } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Test } from '@nestjs/testing';
import { join } from 'path';

describe('Mailer', () => {
  it('renders and sends a notification using the configured adapter', async () => {
    const module = await Test.createTestingModule({
      imports: [
        MailerModule.forRoot({
          transport: { jsonTransport: true },
          template: {
            dir: join(__dirname, '../email-templates'),
            adapter: new HandlebarsAdapter(),
            options: { strict: true },
          },
        }),
      ],
    }).compile();

    try {
      const result = await module.get(MailerService).sendMail({
        from: 'sender@example.org',
        to: 'recipient@example.org',
        subject: 'Notification',
        template: 'processed',
        context: {
          date: '01/01/2026',
          locationType: 'adresse',
          location: '1 rue du Test',
          reportUrl: 'https://example.org/report',
          commune: 'Paris',
        },
      });

      expect(result.message).toContain('1 rue du Test');
      expect(result.message).toContain('https://example.org/report');
    } finally {
      await module.close();
    }
  });
});
