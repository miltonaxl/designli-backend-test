# DesignLi - Monorepo

This repository contains two NestJS projects demonstrating different levels of complexity and functionality.

## 📁 Repository Structure

```
designli/
├── README.md                    # This file - Main documentation
├── easy-one/                   # Project 1: Easy One (JSON Mapping)
│   ├── README.md
│   ├── package.json
│   ├── src/
│   ├── test/
│   └── docs/
├── real-challenge/             # Project 2: Real Challenge (Email Parser)
│   ├── README.md
│   ├── package.json
│   ├── src/
│   ├── test/
│   └── docs/
├── docs/                       # Shared documentation
│   └── architecture.md
└── docker-compose.yml          # Docker setup for both projects
```

## 🚀 Included Projects

### 1. Easy One - AWS SES JSON Mapping Project
- **Description**: NestJS project that transforms AWS SES (Simple Email Service) JSON data into a simplified structured format
- **Technology**: NestJS 11, TypeScript, class-transformer, class-validator
- **Location**: [`./easy-one/`](./easy-one/)
- **Documentation**: [View README](./easy-one/README.md)
- **Features**:
  - AWS SES JSON to simplified structure mapping
  - Field transformation and validation
  - RESTful API endpoint with Swagger documentation
  - Comprehensive test coverage (83.95%)
  - Type-safe DTOs and entities

### 2. Real Challenge - Email Parser Project
- **Description**: Advanced NestJS project that parses emails and extracts JSON from various sources
- **Technology**: NestJS, TypeScript, mail-parser, axios
- **Location**: [`./real-challenge/`](./real-challenge/)
- **Documentation**: [View README](./real-challenge/README.md)
- **Features**:
  - Email parsing with attachments support
  - JSON extraction from multiple sources (attachments, links, nested links)
  - File and URL parameter support
  - Advanced error handling

## 🛠️ Prerequisites

### Required Software
- Node.js 18+ 
- npm or yarn
- Git

### Optional
- Docker & Docker Compose
- VS Code with TypeScript extensions

## 🚀 Quick Start

### Clone and Install
```bash
# Clone the repository
git clone <repository-url>
cd designli

# Install dependencies for both projects
cd easy-one && npm install
cd ../real-challenge && npm install
```

### Run Projects

#### Easy One Project
```bash
cd easy-one

# Development mode
npm run start:dev

# Production mode
npm run start:prod

# Run tests
npm run test
```

#### Real Challenge Project
```bash
cd real-challenge

# Development mode
npm run start:dev

# Production mode
npm run start:prod

# Run tests
npm run test
```

### Using Docker (Recommended)
```bash
# Build and run both projects
docker-compose up --build

# Run in background
docker-compose up -d --build
```

## 📖 API Documentation

### Easy One Endpoints
- `POST /api/map` - Transform AWS SES JSON to simplified structure
- `GET /api/docs` - Swagger API documentation
- `GET /api/health` - Health check endpoint

### Real Challenge Endpoints
- `POST /api/parse-email` - Parse email and extract JSON

For detailed API documentation, see each project's README file.

## 🧪 Testing

### Run All Tests
```bash
# Run tests for easy-one
cd easy-one && npm run test

# Run tests for real-challenge
cd real-challenge && npm run test

# Run tests with coverage
npm run test:cov
```

### Test Coverage
- **Easy One**: 83.95% statement coverage with comprehensive unit tests
- **Real Challenge**: Unit tests, integration tests, and e2e tests

## 🔧 Development

### Code Style
Both projects use:
- ESLint for code linting
- Prettier for code formatting
- Husky for git hooks
- Conventional Commits for commit messages

### Commit Convention
We use [Conventional Commits](https://www.conventionalcommits.org/):
```
feat: add new email parsing endpoint
fix: resolve JSON mapping validation issue
docs: update API documentation
test: add unit tests for email parser
```

### Scripts
```bash
# Format code
npm run format

# Lint code
npm run lint

# Build projects
npm run build
```

## 📦 Project Dependencies

### Easy One
- `@nestjs/common` v11.0.1 - NestJS core framework
- `@nestjs/platform-express` v11.0.1 - Express platform adapter
- `@nestjs/swagger` v7.3.0 - API documentation
- `class-validator` v0.14.0 - Input validation decorators
- `class-transformer` v0.5.1 - Object transformation utilities

### Real Challenge
- `@nestjs/common` - NestJS core
- `@nestjs/platform-express` - Express platform
- `mail-parser` - Email parsing
- `axios` - HTTP client for fetching URLs
- `cheerio` - HTML parsing for web scraping

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run both projects
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop services
docker-compose down
```

### Environment Variables
Each project includes environment configuration:
- `easy-one/.env.example`
- `real-challenge/.env.example`

---

*Last updated: October 2025*