import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

/**
 * Bootstrap the NestJS application for Real Challenge
 * Configures validation, CORS, Swagger documentation, and starts the server
 */
async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Global validation pipe with transform option
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            forbidNonWhitelisted: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // Enable CORS
    app.enableCors({
        origin: process.env.CORS_ORIGIN || '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Accept, Authorization',
    });

    // API prefix
    const apiPrefix = process.env.API_PREFIX || 'api';
    app.setGlobalPrefix(apiPrefix);

    // Swagger documentation setup
    const config = new DocumentBuilder()
        .setTitle(process.env.SWAGGER_TITLE || 'Real Challenge API')
        .setDescription(
            process.env.SWAGGER_DESCRIPTION ||
            'Advanced Email Parser API with JSON extraction from multiple sources'
        )
        .setVersion(process.env.SWAGGER_VERSION || '1.0.0')
        .addTag('email-parser', 'Email parsing and JSON extraction operations')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });

    // Start the server
    const port = process.env.PORT || 3001;
    await app.listen(port);

    console.log(`🚀 Real Challenge API is running on: http://localhost:${port}/${apiPrefix}`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
