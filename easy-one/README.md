# Easy One - AWS SES JSON Mapping Project

A NestJS project that transforms AWS SES (Simple Email Service) JSON data into a simplified structured format. This project demonstrates advanced JSON mapping capabilities with comprehensive validation and testing.

## 📋 Project Description

Easy One is a robust NestJS application that showcases:
- AWS SES JSON to simplified structure transformation
- Advanced field mapping and data validation
- RESTful API endpoint with Swagger documentation
- Comprehensive test coverage (83.95%)
- Type-safe DTOs and entities
- Clean architecture with proper separation of concerns

## 🎯 Objectives

- Transform AWS SES JSON data to simplified structure
- Demonstrate advanced JSON mapping capabilities
- Show best practices for NestJS 11 development
- Implement comprehensive error handling and validation
- Achieve high test coverage (83.95%)
- Provide complete API documentation

## 🛠️ Technologies

- **Framework**: NestJS 11.0.1
- **Language**: TypeScript 5.7.3
- **Validation**: class-validator v0.14.0, class-transformer v0.5.1
- **Documentation**: Swagger/OpenAPI v7.3.0
- **Testing**: Jest v29.7.0 with comprehensive coverage
- **Linting**: ESLint v9.18.0, Prettier v3.4.2

## 📁 Project Structure

```
easy-one/
├── README.md                 # This file
├── package.json             # Project dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── nest-cli.json            # NestJS CLI configuration
├── .env.example             # Environment variables example
├── src/                     # Source code
│   ├── main.ts             # Application entry point
│   ├── app.module.ts       # Root application module
│   ├── app.controller.ts   # Main application controller
│   ├── app.service.ts      # Main application service
│   ├── dto/                # Data Transfer Objects
│   │   ├── input.dto.ts    # AWS SES input structure
│   │   └── output.dto.ts   # Simplified output structure
│   ├── entities/           # Entity classes
│   │   └── mapped.entity.ts # Mapped entity class
│   ├── mappers/            # Mapping logic
│   │   └── json.mapper.ts  # AWS SES to simplified mapping
│   └── mapping/            # Mapping module
│       ├── mapping.controller.ts
│       ├── mapping.service.ts
│       └── mapping.module.ts
├── test/                   # Test files
│   ├── app.e2e-spec.ts    # End-to-end tests
│   └── unit/              # Unit tests
│       ├── app.controller.spec.ts
│       ├── dto/
│       │   └── input.dto.spec.ts
│       ├── mappers/
│       │   └── json.mapper.spec.ts
│       └── mapping/
│           ├── mapping.controller.spec.ts
│           └── mapping.service.spec.ts
```

## 🚀 Installation and Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd easy-one

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Development

```bash
# Start development server
npm run start:dev

# Build the project
npm run build

# Start production server
npm run start:prod
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch
```

## 📚 API Documentation

### Endpoints

#### POST `/api/map`
Transforms AWS SES JSON data to a simplified structured format.

**Request Body:**
```json
{
  "Records": [
    {
      "eventVersion": "1.0",
      "ses": {
        "receipt": {
          "timestamp": "2015-09-11T20:32:33.936Z",
          "processingTimeMillis": 222,
          "recipients": ["recipient@example.com"],
          "spamVerdict": { "status": "PASS" },
          "virusVerdict": { "status": "PASS" },
          "spfVerdict": { "status": "PASS" },
          "dkimVerdict": { "status": "PASS" },
          "dmarcVerdict": { "status": "PASS" },
          "dmarcPolicy": "reject",
          "action": {
            "type": "SNS",
            "topicArn": "arn:aws:sns:us-east-1:012345678912:example-topic"
          }
        },
        "mail": {
          "timestamp": "2015-09-11T20:32:33.936Z",
          "source": "61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com",
          "messageId": "d6iitobk75ur44p8kdnnp7g2n800",
          "destination": ["recipient@example.com"],
          "headersTruncated": false,
          "headers": [],
          "commonHeaders": {
            "returnPath": "0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com",
            "from": ["sender@example.com"],
            "date": "Fri, 11 Sep 2015 20:32:32 +0000",
            "to": ["recipient@example.com"],
            "cc": [],
            "messageId": "<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>",
            "subject": "Example subject"
          }
        }
      },
      "eventSource": "aws:ses"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "spam": true,
    "virus": true,
    "dns": true,
    "mes": "september",
    "retrasado": false,
    "emisor": "61967230-7A45-4A9D-BEC9-87CBCF2211C9",
    "receptor": ["recipient"]
  },
  "message": "AWS SES JSON mapped successfully",
  "timestamp": "2023-12-01T10:30:00Z"
}
```

#### GET `/api/docs`
Swagger API documentation interface.

#### GET `/api/health`
Health check endpoint for monitoring.

### Error Responses

#### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation failed",
  "message": "Invalid input data",
  "details": [
    {
      "field": "user.email",
      "message": "Invalid email format"
    }
  ]
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

## 🔧 Configuration

### Environment Variables
```bash
# .env
PORT=3000
NODE_ENV=development
API_PREFIX=api
SWAGGER_ENABLED=true
```

### Field Mapping Configuration
The mapper transforms AWS SES fields to simplified structure:
- `spamVerdict.status` → `spam` (PASS = true, FAIL = false)
- `virusVerdict.status` → `virus` (PASS = true, FAIL = false)
- `spfVerdict.status + dkimVerdict.status + dmarcVerdict.status` → `dns` (all PASS = true)
- `mail.timestamp` → `mes` (extracted month as text)
- `receipt.processingTimeMillis` → `retrasado` (> 1000ms = true)
- `mail.source` → `emisor` (email user without domain)
- `mail.destination` → `receptor` (array of email users without domains)

## 🏗️ Architecture

### Layers
1. **Controller Layer**: Handles HTTP requests and responses with validation
2. **Service Layer**: Contains business logic and orchestration
3. **Mapper Layer**: Handles AWS SES to simplified structure transformation
4. **DTO Layer**: Defines AWS SES input and simplified output structures
5. **Entity Layer**: Defines mapped entities with type safety

### Design Patterns
- **Dependency Injection**: Used throughout the application
- **DTO Pattern**: For AWS SES data transfer and validation
- **Mapper Pattern**: For AWS SES to simplified structure transformation
- **Validation Pattern**: Comprehensive input validation with class-validator
- **Error Handling Pattern**: Centralized error handling with proper HTTP status codes

## 📈 Performance Considerations

- Input validation happens at the controller level with class-validator
- AWS SES mapping operations are optimized for performance
- Error handling is centralized with proper HTTP status codes
- Comprehensive test coverage ensures reliability
- Type-safe DTOs prevent runtime errors
- Swagger documentation provides clear API contracts

## 🔒 Security

- Input validation using class-validator
- Sanitization of user inputs
- Error messages don't expose sensitive information
- Rate limiting can be added

## 🚀 Deployment

### Docker
```bash
# Build Docker image
docker build -t easy-one .

# Run container
docker run -p 3000:3000 easy-one
```

---

*Last updated: October 2025*