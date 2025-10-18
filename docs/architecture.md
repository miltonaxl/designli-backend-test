# Architecture Documentation

This document describes the overall architecture of the DesignLi monorepo and its projects.

## 🏗️ Monorepo Architecture

### Repository Structure
```
designli/
├── easy-one/              # Simple JSON mapping project
├── real-challenge/        # Advanced email parsing project
├── docs/                  # Shared documentation
└── README.md             # Main repository documentation
```

### Design Principles

#### 1. Separation of Concerns
- Each project has its own domain and responsibilities
- Clear boundaries between projects
- Shared documentation and best practices

#### 2. Consistency
- Similar project structure across all projects
- Consistent coding standards and conventions
- Unified documentation style

#### 3. Scalability
- Independent deployment of each project
- Easy addition of new projects
- Shared tooling and configuration

## 📦 Project Architecture

### Easy One Project (AWS SES JSON Mapping)
```
easy-one/
├── src/
│   ├── main.ts           # Application bootstrap
│   ├── app.module.ts     # Root module
│   ├── app.controller.ts # Main controller
│   ├── app.service.ts    # Main service
│   ├── dto/              # AWS SES DTOs
│   │   ├── input.dto.ts  # AWS SES input structure
│   │   └── output.dto.ts # Simplified output structure
│   ├── entities/         # Entity classes
│   │   └── mapped.entity.ts # Mapped entity
│   ├── mappers/          # AWS SES mapping logic
│   │   └── json.mapper.ts # Transformation service
│   └── mapping/          # Mapping module
│       ├── mapping.controller.ts
│       ├── mapping.service.ts
│       └── mapping.module.ts
├── test/                 # Comprehensive test suite
│   ├── unit/            # Unit tests (83.95% coverage)
│   └── e2e/             # End-to-end tests
```

**Architecture Pattern**: Layered Architecture with Domain-Driven Design
- **Controller Layer**: HTTP request handling with validation
- **Service Layer**: Business logic and orchestration
- **Mapper Layer**: AWS SES to simplified structure transformation
- **Entity Layer**: Type-safe data models
- **DTO Layer**: Input/output validation and transformation

### Real Challenge Project
```
real-challenge/
├── src/
│   ├── main.ts           # Application bootstrap
│   ├── app.module.ts     # Root module
│   ├── app.controller.ts # Main controller
│   ├── app.service.ts    # Main service
│   ├── dto/              # Data Transfer Objects
│   ├── interfaces/       # Type definitions
│   ├── services/         # Business logic services
│   └── email-parser/     # Email parser module
├── test/                 # Test files
├── sample-emails/        # Sample email files
```

**Architecture Pattern**: Service-Oriented Architecture
- **Controller Layer**: HTTP request handling
- **Service Layer**: Business logic and orchestration
- **Utility Layer**: Helper functions and validation
- **Interface Layer**: Type contracts

## 🔄 Data Flow

### Easy One Data Flow (AWS SES Mapping)
1. **Input**: AWS SES JSON data via HTTP POST
2. **Validation**: DTO validation with class-validator (type-safe)
3. **Business Rules**: Validate SES structure and requirements
4. **Mapping**: Transform AWS SES to simplified structure
5. **Response**: Return mapped data with success/error status

### Real Challenge Data Flow
1. **Input**: Email source (file path or URL)
2. **Loading**: Load email data from source
3. **Parsing**: Parse email using mail-parser
4. **Extraction**: Extract JSON using multiple methods
5. **Response**: Return extracted JSON with metadata

## 🛠️ Technology Stack

### Core Technologies
- **Framework**: NestJS 11.0.1
- **Language**: TypeScript 5.7.3
- **Runtime**: Node.js 18+

### Easy One Dependencies
- **Validation**: class-validator v0.14.0, class-transformer v0.5.1
- **Documentation**: Swagger/OpenAPI v7.3.0
- **Testing**: Jest v29.7.0 with comprehensive coverage
- **Linting**: ESLint v9.18.0, Prettier v3.4.2

### Real Challenge Dependencies
- **Email Parsing**: mail-parser
- **HTTP Client**: axios
- **HTML Parsing**: cheerio
- **Documentation**: Swagger/OpenAPI

## 🔧 Configuration Management

### Environment Variables
Each project uses environment variables for configuration:
- **Development**: `.env` files for local development
- **Production**: Environment-specific configuration
- **Testing**: Isolated test configuration

### Configuration Patterns
- **Validation**: Environment variable validation
- **Defaults**: Sensible default values
- **Documentation**: Clear documentation of all options

## 🧪 Testing Strategy

### Test Types
1. **Unit Tests**: Individual component testing (83.95% coverage in Easy One)
2. **Integration Tests**: Service integration testing
3. **E2E Tests**: End-to-end API testing

### Test Structure
```
test/
├── unit/                 # Unit tests
├── integration/          # Integration tests
├── e2e/                  # End-to-end tests
└── fixtures/             # Test data
```

### Testing Tools
- **Framework**: Jest
- **Assertions**: Built-in Jest assertions
- **Mocking**: Jest mocking capabilities
- **Coverage**: Jest coverage reports

## 📊 Monitoring and Logging

### Logging Strategy
- **Structured Logging**: JSON-formatted logs
- **Log Levels**: Debug, Info, Warn, Error
- **Context**: Request IDs and correlation IDs

### Monitoring
- **Health Checks**: Application health endpoints
- **Metrics**: Performance and usage metrics
- **Error Tracking**: Centralized error logging

## 🚀 Deployment Architecture

### Container Strategy
- **Docker**: Containerized applications
- **Multi-stage**: Optimized production builds
- **Health Checks**: Container health monitoring

### Environment Strategy
- **Development**: Local development with hot reload
- **Staging**: Production-like testing environment
- **Production**: Optimized and secure deployment

## 🔒 Security Considerations

### Input Validation
- **DTO Validation**: Request data validation
- **Sanitization**: Input sanitization
- **File Validation**: File type and size validation

### Security Headers
- **CORS**: Cross-origin resource sharing
- **Security Headers**: Standard security headers
- **Rate Limiting**: API rate limiting

## 📈 Performance Considerations

### Optimization Strategies
- **Caching**: Response caching where appropriate
- **Compression**: Response compression
- **Async Processing**: Non-blocking operations

### Resource Management
- **Memory**: Efficient memory usage
- **CPU**: Optimized processing
- **I/O**: Efficient file and network operations

## 🔄 CI/CD Pipeline

### Pipeline Stages
1. **Build**: Compile and build applications
2. **Test**: Run test suites
3. **Lint**: Code quality checks
4. **Deploy**: Deploy to environments

### Quality Gates
- **Test Coverage**: Minimum coverage requirements
- **Code Quality**: Linting and formatting
- **Security**: Security vulnerability scanning

## 📚 Documentation Standards

### Documentation Types
- **API Documentation**: Swagger/OpenAPI specs
- **Code Documentation**: Inline code comments
- **Architecture Documentation**: System design docs
- **User Documentation**: Usage guides and examples

### Documentation Tools
- **Swagger**: API documentation
- **Markdown**: General documentation
- **TypeScript**: Type documentation
- **JSDoc**: Code documentation

## 🔮 Future Considerations

### Scalability
- **Microservices**: Potential microservice architecture
- **Load Balancing**: Horizontal scaling
- **Caching**: Distributed caching

### Features
- **Authentication**: User authentication
- **Authorization**: Role-based access control
- **Rate Limiting**: Advanced rate limiting
- **Monitoring**: Advanced monitoring and alerting

---

*This architecture documentation is maintained alongside the codebase and updated as the system evolves.*
