# Overview

This is a web-based shape editor application that allows users to create, manipulate, and visualize geometric shapes on an interactive canvas. The application features a modern React frontend with a TypeScript Express backend, utilizing WebGL for high-performance rendering of shapes and providing drag-and-drop functionality for shape creation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **UI Components**: shadcn/ui component library built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: React hooks (useState, useCallback) for local state management
- **Data Fetching**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Canvas Rendering**: Custom WebGL implementation for high-performance shape rendering
- **Build Tool**: Vite with custom configuration for development and production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database**: PostgreSQL with Neon serverless database adapter
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Session Management**: PostgreSQL session store with connect-pg-simple
- **Development**: Hot module replacement with Vite middleware in development mode
- **Schema Validation**: Zod for runtime type validation and schema definition

## Data Storage
- **Database**: PostgreSQL configured through Drizzle with migrations stored in `/migrations`
- **Schema**: Centralized schema definitions in `shared/schema.ts` using Zod for validation
- **Fallback Storage**: In-memory storage implementation (`MemStorage`) for development/testing
- **Connection**: Neon serverless adapter for PostgreSQL connectivity

## Canvas System
- **Rendering**: WebGL-based renderer for efficient shape drawing and manipulation
- **Shape Types**: Support for circles, rectangles, and triangles with customizable properties
- **Interactions**: Drag-and-drop shape creation, selection, and movement with visual feedback
- **Features**: Zoom controls, grid overlay, and real-time shape manipulation

## Development Tools
- **TypeScript**: Strict type checking across frontend, backend, and shared code
- **Path Aliases**: Configured aliases for clean imports (@/, @shared/, @assets/)
- **Hot Reload**: Vite HMR with error overlay for rapid development iteration
- **Build Process**: Separate client and server builds with ESBuild for production optimization

# External Dependencies

- **Database**: Neon PostgreSQL serverless database for production data storage
- **UI Framework**: Radix UI primitives for accessible, unstyled components
- **Build Tools**: Vite for frontend bundling and development server
- **Styling**: Tailwind CSS for utility-first styling approach
- **Icons**: FontAwesome icons for UI elements and shape representations
- **Validation**: Zod for schema validation and type inference
- **ORM**: Drizzle Kit for database migrations and schema management
- **Session Storage**: PostgreSQL-based session storage for user sessions
- **Development**: Replit-specific plugins for enhanced development experience