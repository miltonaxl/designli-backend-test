# Real Challenge - Email Parser Project

An advanced NestJS project that demonstrates email parsing capabilities with JSON extraction from multiple sources. This project parses email content with attachments and extracts JSON data from various locations within the email.

## 📋 Project Description

Real Challenge is a sophisticated NestJS application that showcases:
- Email parsing with attachment support using mail-parser
- JSON extraction from multiple sources (attachments, links, nested links)
- Advanced error handling and validation
- File and URL parameter support
- Web scraping capabilities for nested link resolution

## 🎯 Objectives

- Demonstrate advanced email processing capabilities
- Show complex data extraction from multiple sources
- Implement robust error handling for various scenarios
- Provide comprehensive testing for edge cases
- Showcase real-world application patterns

## 🛠️ Technologies

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Email Parsing**: mail-parser
- **HTTP Client**: axios
- **HTML Parsing**: cheerio
- **File Handling**: fs, path
- **Testing**: Jest
- **Documentation**: Swagger/OpenAPI

## 📁 Project Structure

```
real-challenge/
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
│   │   ├── parse-email.dto.ts    # Email parsing request DTO
│   │   └── email-response.dto.ts # Email parsing response DTO
│   ├── services/           # Business logic services
│   │   ├── email-parser.service.ts    # Email parsing service
│   │   ├── file-handler.service.ts    # File handling service
│   │   ├── web-scraper.service.ts     # Web scraping service
│   │   └── json-extractor.service.ts  # JSON extraction service
│   ├── interfaces/         # Type definitions
│   │   ├── email.interface.ts        # Email-related interfaces
│   │   └── parsed-data.interface.ts  # Parsed data interfaces
│   └── utils/              # Utility functions
│       ├── file.utils.ts            # File utility functions
│       └── validation.utils.ts      # Validation utilities
├── test/                   # Test files
│   ├── app.e2e-spec.ts    # End-to-end tests
│   └── unit/              # Unit tests
│       ├── app.controller.spec.ts
│       ├── app.service.spec.ts
│       └── services/
├── sample-emails/          # Sample email files for testing
│   ├── with-json-attachment.eml
│   ├── with-json-link.eml
│   └── with-nested-link.eml
└── docs/                  # Documentation
    ├── api.md            # API documentation
    └── examples.md       # Usage examples
```

## 🚀 Installation and Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd real-challenge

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

# Test with sample emails
npm run test:samples
```

## 📚 API Documentation

### Endpoints

#### POST `/api/parse-email`
Parses an email file and extracts JSON data from various sources.

**Request Body:**
```json
{
  "emailSource": "/path/to/email.eml",
  "sourceType": "file"
}
```

**Alternative with URL:**
```json
{
  "emailSource": "https://example.com/email.eml",
  "sourceType": "url"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jsonData": {
      "id": 1,
      "name": "Sample Data",
      "timestamp": "2023-12-01T10:30:00Z"
    },
    "source": {
      "type": "attachment",
      "filename": "data.json",
      "size": 1024
    },
    "emailInfo": {
      "subject": "Email with JSON attachment",
      "from": "sender@example.com",
      "date": "2023-12-01T10:30:00Z",
      "attachmentsCount": 1
    },
    "processingInfo": {
      "parsedAt": "2023-12-01T10:30:00Z",
      "processingTime": 150,
      "extractionMethod": "attachment"
    }
  },
  "message": "Email parsed successfully and JSON extracted"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "success": false,
  "error": "Invalid input",
  "message": "Invalid email source or source type",
  "details": [
    {
      "field": "emailSource",
      "message": "Email source is required"
    }
  ]
}
```

#### 404 Not Found
```json
{
  "success": false,
  "error": "Email not found",
  "message": "The specified email file could not be found or accessed"
}
```

#### 422 Unprocessable Entity
```json
{
  "success": false,
  "error": "No JSON found",
  "message": "No valid JSON data could be extracted from the email"
}
```

## 🔧 Configuration

### Environment Variables
```bash
# .env
PORT=3001
NODE_ENV=development
API_PREFIX=api
SWAGGER_ENABLED=true
SWAGGER_TITLE=Real Challenge API
SWAGGER_DESCRIPTION=Advanced Email Parser API with NestJS
SWAGGER_VERSION=1.0.0

# File Handling
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_EXTENSIONS=.eml,.msg,.txt

# Web Scraping
REQUEST_TIMEOUT=30000    # 30 seconds
MAX_REDIRECTS=5
USER_AGENT=RealChallenge-EmailParser/1.0

# JSON Extraction
MAX_JSON_SIZE=1048576    # 1MB
SUPPORTED_JSON_EXTENSIONS=.json,.txt

# CORS Configuration
CORS_ENABLED=true
CORS_ORIGIN=*
```

## 🏗️ Architecture

### Layers
1. **Controller Layer**: Handles HTTP requests and responses
2. **Service Layer**: Contains business logic for email processing
3. **Utility Layer**: Provides helper functions and validation
4. **Interface Layer**: Defines type contracts

### Services

#### EmailParserService
- Parses email files using mail-parser
- Extracts email metadata and content
- Handles attachments and embedded content

#### FileHandlerService
- Manages file operations (read, validate, cleanup)
- Handles different file formats and sources
- Provides file validation and security checks

#### WebScraperService
- Fetches content from URLs
- Handles redirects and authentication
- Extracts links from HTML content

#### JsonExtractorService
- Extracts JSON from various sources
- Validates JSON format and structure
- Handles nested link resolution

### Design Patterns
- **Strategy Pattern**: Different extraction methods
- **Chain of Responsibility**: Multiple extraction attempts
- **Factory Pattern**: Service creation and configuration
- **Observer Pattern**: Progress tracking and logging

## 📈 JSON Extraction Methods

The application supports multiple JSON extraction methods:

### 1. File Attachment
- Direct JSON files attached to the email
- Supports .json, .txt extensions
- Validates JSON structure

### 2. Link in Email Body
- Direct links to JSON files in email content
- Fetches content from URLs
- Handles authentication if required

### 3. Nested Link Resolution
- Links in email body that lead to web pages
- Scrapes web pages for additional links
- Follows nested links to find JSON files
- Supports multiple levels of nesting

### 4. Embedded JSON
- JSON content embedded directly in email body
- Extracts JSON from HTML/plain text
- Handles various encoding formats

## 🔒 Security Considerations

- File size limits to prevent DoS attacks
- File type validation for security
- URL validation and sanitization
- Request timeout limits
- Input sanitization and validation
- Error message sanitization

## 🚀 Deployment

### Docker
```bash
# Build Docker image
docker build -t real-challenge .

# Run container
docker run -p 3001:3001 real-challenge
```

## 📊 Performance Considerations

- Asynchronous processing for large files
- Streaming for large email files
- Caching for frequently accessed URLs
- Connection pooling for HTTP requests
- Memory management for large attachments

## 🧪 Sample Email Files

The project includes sample email files for testing:

- `with-json-attachment.eml` - Email with JSON file attachment
- `with-json-link.eml` - Email with direct JSON link
- `with-nested-link.eml` - Email with nested link to JSON

---

*Last updated: October 2025*
