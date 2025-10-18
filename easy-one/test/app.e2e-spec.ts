import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

/**
 * End-to-end tests for the Easy One application
 * Tests the complete flow from HTTP request to response
 */
describe('Easy One (e2e)', () => {
    let app: INestApplication;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    describe('App Controller', () => {
        it('/ (GET) - should return app info', () => {
            return request(app.getHttpServer())
                .get('/')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('message');
                    expect(res.body).toHaveProperty('version');
                    expect(res.body).toHaveProperty('status');
                    expect(res.body.status).toBe('running');
                });
        });

        it('/health (GET) - should return health status', () => {
            return request(app.getHttpServer())
                .get('/health')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('status');
                    expect(res.body).toHaveProperty('uptime');
                    expect(res.body.status).toBe('healthy');
                });
        });
    });

  describe('Mapping Controller', () => {
    const validInputData = {
      Records: [
        {
          eventVersion: '1.0',
          ses: {
            receipt: {
              timestamp: '2015-09-11T20:32:33.936Z',
              processingTimeMillis: '222',
              recipients: ['recipient@example.com'],
              spamVerdict: { status: 'PASS' },
              virusVerdict: { status: 'PASS' },
              spfVerdict: { status: 'PASS' },
              dkimVerdict: { status: 'PASS' },
              dmarcVerdict: { status: 'PASS' },
              dmarcPolicy: 'reject',
              action: {
                type: 'SNS',
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
              }
            },
            mail: {
              timestamp: '2015-09-11T20:32:33.936Z',
              source: '61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com',
              messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
              destination: ['recipient@example.com'],
              headersTruncated: 'false',
              headers: [],
              commonHeaders: {
                returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                from: ['sender@example.com'],
                date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                to: ['recipient@example.com'],
                cc: [],
                messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                subject: 'Example subject'
              }
            }
          },
          eventSource: 'aws:ses'
        }
      ]
    };

    it('/api/map (POST) - should map AWS SES JSON successfully', () => {
      return request(app.getHttpServer())
        .post('/api/map')
        .send(validInputData)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('success', true);
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('message', 'AWS SES JSON mapped successfully');
          
          // Check mapped data structure
          const data = res.body.data;
          expect(data).toHaveProperty('spam', true);
          expect(data).toHaveProperty('virus', true);
          expect(data).toHaveProperty('dns', true);
          expect(data).toHaveProperty('mes', 'september');
          expect(data).toHaveProperty('retrasado', false);
          expect(data).toHaveProperty('emisor', '61967230-7A45-4A9D-BEC9-87CBCF2211C9');
          expect(data).toHaveProperty('receptor', ['recipient']);
        });
    });

        it('/api/map (POST) - should return 400 for invalid email', () => {
            const invalidData = {
                ...validInputData,
                user: {
                    ...validInputData.user,
                    email: 'invalid-email'
                }
            };

            return request(app.getHttpServer())
                .post('/api/map')
                .send(invalidData)
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('success', false);
                    expect(res.body).toHaveProperty('error');
                });
        });

        it('/api/map (POST) - should return 400 for missing required fields', () => {
            const incompleteData = {
                user: {
                    id: 1,
                    name: 'John Doe'
                    // Missing email, age, address
                },
                metadata: {
                    timestamp: '2023-12-01T10:30:00Z',
                    version: '1.0'
                }
            };

            return request(app.getHttpServer())
                .post('/api/map')
                .send(incompleteData)
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('success', false);
                });
        });

        it('/api/map (POST) - should return 400 for invalid age', () => {
            const invalidAgeData = {
                ...validInputData,
                user: {
                    ...validInputData.user,
                    age: 150 // Invalid age
                }
            };

            return request(app.getHttpServer())
                .post('/api/map')
                .send(invalidAgeData)
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('success', false);
                });
        });

        it('/api/map (POST) - should return 400 for invalid timestamp format', () => {
            const invalidTimestampData = {
                ...validInputData,
                metadata: {
                    ...validInputData.metadata,
                    timestamp: 'invalid-timestamp'
                }
            };

            return request(app.getHttpServer())
                .post('/api/map')
                .send(invalidTimestampData)
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('success', false);
                });
        });

        it('/api/map (POST) - should handle multiple users correctly', () => {
            const multipleUsersData = [
                {
                    ...validInputData,
                    user: { ...validInputData.user, id: 1, name: 'User One' }
                },
                {
                    ...validInputData,
                    user: { ...validInputData.user, id: 2, name: 'User Two', email: 'user2@example.com' }
                }
            ];

            // Test first user
            return request(app.getHttpServer())
                .post('/api/map')
                .send(multipleUsersData[0])
                .expect(200)
                .expect((res) => {
                    expect(res.body.data.fullName).toBe('User One');
                })
                .then(() => {
                    // Test second user
                    return request(app.getHttpServer())
                        .post('/api/map')
                        .send(multipleUsersData[1])
                        .expect(200)
                        .expect((res) => {
                            expect(res.body.data.fullName).toBe('User Two');
                        });
                });
        });
    });
});
