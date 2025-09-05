# JalSatark - Community Health Monitoring System

## Overview

JalSatark is a community health monitoring and early warning system designed specifically for water-borne diseases in rural Northeast India. The application serves as a comprehensive platform that enables community members to report disease symptoms, receive health alerts, and access educational resources. The system combines modern web technologies with location-based services and multilingual support to provide an accessible and effective health monitoring solution.

The application features a full-stack architecture with a React frontend, Express.js backend, and PostgreSQL database, designed to handle disease reporting, user management, alert distribution, and educational resource delivery in multiple regional languages.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using **React with TypeScript** and follows a component-based architecture. The UI framework utilizes **shadcn/ui components** with **Tailwind CSS** for styling, providing a consistent and accessible interface. The application implements **React Query (@tanstack/react-query)** for efficient data fetching and state management, with automatic caching and background updates.

Key architectural decisions:
- **Wouter** for client-side routing instead of React Router for lighter bundle size
- Component structure organized with reusable UI components in `/components/ui/`
- Custom hooks for authentication (`useAuth`) and toast notifications
- Form handling with **React Hook Form** and **Zod** schema validation

### Backend Architecture  
The server implements a **Node.js Express.js** RESTful API with TypeScript support. The architecture follows a layered approach with clear separation of concerns:

- **Route handlers** (`/server/routes.ts`) for API endpoint definitions
- **Storage abstraction layer** (`/server/storage.ts`) implementing repository pattern for database operations
- **Authentication middleware** using Replit's OIDC authentication system
- **File upload handling** with Multer for document processing

The server uses **ESM modules** and includes comprehensive error handling and request logging middleware.

### Database Design
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations. The schema includes:

- **Users table** with profile information, location data, and language preferences
- **Disease reports table** tracking symptoms, locations, and file attachments  
- **Alerts table** for community health notifications
- **Educational resources table** with multilingual content support
- **Sessions table** for authentication session management

The database connection utilizes **Neon serverless PostgreSQL** with WebSocket support for optimal performance.

### Authentication & Authorization
The system implements **Replit Authentication** using OpenID Connect (OIDC) protocol. Key features:
- Session-based authentication with PostgreSQL session storage
- Automatic user profile creation and management
- Protected API endpoints with authentication middleware
- Secure session cookies with appropriate security headers

### Multi-language Support
The application provides comprehensive internationalization support:
- Translation system supporting English, Hindi, Assamese, Bengali, and Manipuri
- Context-based translation provider with React hooks
- Language preference storage in user profiles
- Localized educational content delivery

### File Upload System
Document handling capabilities include:
- Secure file upload for government ID verification
- File type validation (PDF, JPEG, PNG)
- Size limitations (5MB maximum)
- Organized file storage in dedicated upload directories

### Location Services
Geographic functionality incorporates:
- Browser-based geolocation detection
- Coordinate storage (latitude/longitude) with high precision
- Location name resolution and storage
- Privacy-conscious location handling

## External Dependencies

### Database & ORM
- **Neon Database** - Serverless PostgreSQL hosting
- **Drizzle ORM** - Type-safe database operations and migrations
- **connect-pg-simple** - PostgreSQL session store for Express

### Authentication
- **Replit Auth** - OpenID Connect authentication provider
- **Passport.js** - Authentication middleware framework
- **openid-client** - OIDC client implementation

### UI Components & Styling
- **Radix UI** - Accessible component primitives for complex UI elements
- **shadcn/ui** - Pre-built component library with consistent design system
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography

### Form Management
- **React Hook Form** - Performant form handling with minimal re-renders
- **Zod** - Schema validation and type inference
- **@hookform/resolvers** - Integration between React Hook Form and Zod

### Data Fetching
- **@tanstack/react-query** - Server state management with caching and synchronization

### File Processing
- **Multer** - Express middleware for handling multipart/form-data file uploads

### Development Tools
- **Vite** - Fast build tool and development server
- **TypeScript** - Static type checking and enhanced developer experience
- **ESBuild** - Fast JavaScript bundler for production builds

### Monitoring & Development
- **@replit/vite-plugin-runtime-error-modal** - Development error handling
- **@replit/vite-plugin-cartographer** - Development environment integration