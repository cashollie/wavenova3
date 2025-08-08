# Wave Nova - Digital Music Production E-commerce Platform

## Overview

Wave Nova is a specialized e-commerce platform designed for music producers, offering digital products like sample packs, drum kits, MIDI packs, presets, and virtual instruments. The platform features a dark, professional UI inspired by music production tools like Ableton and Splice, with integrated audio preview capabilities and subscription-based access to premium content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with separate pages for landing, browse, profile, and admin areas
- **UI Components**: Radix UI primitives with shadcn/ui components for consistent design system
- **Styling**: TailwindCSS with custom Wave Nova dark theme variables and CSS custom properties
- **State Management**: React Query (TanStack Query) for server state and custom hooks for local state
- **Audio Player**: Custom audio player implementation with HTML5 Audio API for sample previews

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon serverless PostgreSQL with connection pooling
- **Authentication**: Replit Auth integration with OpenID Connect and Passport.js
- **Session Management**: Express sessions stored in PostgreSQL with connect-pg-simple

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless
- **Schema Design**: 
  - Users table with subscription tiers and admin roles
  - Products table with categories, favorites, and cart relationships
  - Session storage for authentication
  - Favorites and downloads tracking
- **File Storage**: Audio previews and product images (configured for CDN integration)

### Authentication and Authorization
- **Provider**: Replit Auth with OpenID Connect flow
- **Session Storage**: PostgreSQL-backed sessions with 7-day TTL
- **Authorization Levels**: 
  - Public access for browsing and landing pages
  - Authenticated users for favorites, cart, and downloads
  - Admin-only access for product management and upload functionality
- **Security**: HTTP-only cookies, CSRF protection, and secure session configuration

### API Architecture
- **Pattern**: RESTful API with Express.js routes
- **Error Handling**: Centralized error middleware with consistent error responses
- **Data Validation**: Zod schemas for request/response validation
- **CORS**: Configured for frontend-backend communication

## External Dependencies

### Core Libraries
- **@neondatabase/serverless**: PostgreSQL database connectivity with WebSocket support
- **drizzle-orm**: Type-safe ORM with PostgreSQL adapter
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **express**: Backend web framework with middleware support

### UI and Styling
- **@radix-ui/react-***: Accessible UI primitives (dialogs, dropdowns, forms, etc.)
- **tailwindcss**: Utility-first CSS framework with custom theme configuration
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library for consistent iconography

### Authentication and Security
- **openid-client**: OpenID Connect authentication flow
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **typescript**: Type safety across frontend and backend
- **vite**: Fast development server and build tool
- **tsx**: TypeScript execution for server development
- **@replit/vite-plugin-***: Replit-specific development plugins

### Form Handling and Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

The application is designed as a monorepo with shared schemas between client and server, ensuring type safety across the full stack while maintaining clear separation of concerns between frontend and backend logic.