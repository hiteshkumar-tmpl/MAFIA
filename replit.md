# Mafia Phone Moderator

## Overview

This is a mobile-first, single-device Mafia game moderator web application built with Vite, React, and TypeScript. The app serves as a digital game master for the classic party game Mafia, where players pass around a single phone to receive their roles and progress through game phases. The application manages all game state in-memory without requiring a backend, making it perfect for instant party gaming.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Vite + React 18 with TypeScript for type safety and modern development experience
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming, configured with a dark theme optimized for mobile screens
- **State Management**: Pure React state with a finite state machine pattern for game flow control
- **Build System**: Vite for fast development and optimized production builds

### Game State Machine
The application uses a centralized state machine pattern to manage game flow through distinct phases:
- **SETUP**: Player registration and role assignment
- **ROLE_REVEAL**: Sequential role revelation to players
- **NIGHT**: Nighttime actions (Mafia elimination, Healer protection)
- **DAY**: Discussion phase with night resolution display
- **VOTING**: Democratic elimination voting with tie-breaking
- **CHECK_WIN**: Victory condition evaluation
- **END**: Game completion with statistics

### Component Architecture
- **Screen Container**: Main layout wrapper with phase indicators
- **Phase Components**: Modular components for each game phase (PlayerEntry, RoleReveal, NightPhase, etc.)
- **Game Logic**: Separated business logic for role configuration, night resolution, and win conditions
- **Utility Functions**: Pure functions for randomization, timing, and game calculations

### Mobile-First Design
- **Responsive Layout**: Optimized for single-device pass-around gameplay
- **Touch-Friendly UI**: Large buttons and clear visual hierarchy for easy interaction
- **Screen Transitions**: Smooth phase transitions with visual feedback
- **Dark Theme**: Eye-friendly dark color scheme for party environments

### Data Models
- **Player**: ID, name, role (Villager/Mafia/Healer), alive status
- **Game State**: Current phase, day count, player list, voting records, night actions
- **Role System**: Configurable role distribution based on player count

## External Dependencies

### UI Framework Dependencies
- **@radix-ui/***: Accessible UI primitives for components like dialogs, buttons, and form controls
- **class-variance-authority**: Type-safe component variant management
- **clsx**: Conditional CSS class utilities
- **tailwindcss**: Utility-first CSS framework with custom theme configuration

### Development Tools
- **Vite**: Modern build tool with HMR and optimized bundling
- **TypeScript**: Static type checking and enhanced developer experience
- **@replit/vite-plugin-***: Replit-specific development plugins for runtime error handling and debugging

### Backend Infrastructure (Unused in Current Game)
While the Mafia game runs entirely client-side, the repository includes backend infrastructure for potential future features:
- **Express.js**: REST API server framework
- **Drizzle ORM**: Type-safe database toolkit configured for PostgreSQL
- **@neondatabase/serverless**: PostgreSQL database connection (currently only used for user management schema)

The backend components are scaffolded but not utilized by the Mafia game, which maintains all state in-memory for simplicity and instant gameplay.