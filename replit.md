# Discord Message Relay Application

## Overview

This is a full-stack web application that enables users to send messages to Discord via webhooks. Built with React/TypeScript frontend, Express.js backend, and PostgreSQL database using Drizzle ORM. The application features a modern UI built with shadcn/ui components and Tailwind CSS, providing a seamless interface for relaying messages to Discord channels.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation
- **Build Tool**: Vite with custom configuration for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured endpoints for message relay functionality
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Development**: Hot reload with tsx for development server

### Data Storage
- **Database**: PostgreSQL with Neon serverless database integration
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Defined in shared module for consistency between frontend and backend
- **Migrations**: Drizzle Kit for database schema migrations and version control
- **Storage Abstraction**: Interface-based storage layer with in-memory fallback for development

### Authentication & Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: Environment-based configuration for sensitive data like database URLs and webhook URLs

### Message Relay System
- **Discord Integration**: Webhook-based message delivery to Discord channels
- **Message Tracking**: Database storage of sent messages with delivery status tracking
- **User Attribution**: Avatar generation using UI-avatars service for Discord webhook messages
- **Validation**: Zod schemas for message content and user input validation

## External Dependencies

### Core Runtime Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database driver for Neon
- **drizzle-orm**: Type-safe ORM for database operations
- **express**: Web application framework for Node.js
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Frontend Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form
- **UI Components**: Complete shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Data Fetching**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Validation**: Zod for runtime type checking and validation

### Development Tools
- **Vite**: Fast build tool with React plugin and custom development plugins
- **TypeScript**: Type safety across the entire application
- **Drizzle Kit**: Database schema management and migration tool
- **ESBuild**: Fast JavaScript bundler for production builds

### Third-Party Services
- **Discord Webhooks**: Direct integration for message delivery to Discord channels
- **UI-Avatars**: Dynamic avatar generation service for user representation
- **Neon Database**: Serverless PostgreSQL hosting platform
- **Google Fonts**: Web font delivery (Inter, DM Sans, Fira Code, Geist Mono, Architects Daughter)

### Optional Development Integrations
- **Replit Plugins**: Development banner, error overlay, and cartographer for Replit environment
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer