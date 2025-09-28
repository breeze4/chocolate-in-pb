# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Angular 17 application named "chocolate-in-pb" using standalone components architecture. The project uses Angular CLI for development tooling and follows modern Angular patterns with standalone components rather than NgModules.

## Development Commands

- **Development server**: `ng serve` or `npm start` - Serves on http://localhost:4200 with hot reload
- **Build**: `ng build` or `npm run build` - Builds for production in `dist/chocolate-in-pb/`
- **Watch mode**: `npm run watch` - Builds in development mode with file watching
- **Test**: `ng test` or `npm test` - Runs unit tests via Karma and Jasmine
- **Generate components**: `ng generate component component-name` - Creates new components, services, etc.

## Architecture

**Micro-Frontend System**: This is a micro-frontend application that dynamically loads React components within an Angular shell. The system supports multiple loading strategies (local, package, git) and provides a shared application core for cross-framework communication.

**Standalone Components**: The application uses Angular's standalone component architecture (Angular 17+). Components are standalone and import their dependencies directly rather than using NgModules.

**Configuration**:
- Application configuration is in `src/app/app.config.ts` using `ApplicationConfig`
- Routing configuration is in `src/app/app.routes.ts`
- Main entry point is `src/main.ts` which bootstraps the standalone `AppComponent`
- Component loading configuration in `src/component-manifest.json` (optional)

**Shared Application Core**: RxJS-based services provide cross-framework communication between Angular shell and React components.

**TypeScript**: Strict mode enabled with comprehensive compiler options including `noImplicitReturns`, `noFallthroughCasesInSwitch`, and Angular-specific strict settings.

**Testing**: Uses Karma test runner with Jasmine framework. Test configuration in `tsconfig.spec.json`.


## Key Configuration Files

### Core Application Wiring

- **`src/app/app.config.ts`**: Angular application bootstrap configuration
- **`src/app/app.routes.ts`**: Route definitions for dynamic components
- **`src/main.ts`**: Application entry point
- **`src/app/app.component.ts`**: Root component with global service listeners

### Component Loading System

- **`src/component-manifest.json`**: Optional explicit component configuration
- **`package.json`**: Auto-detection of component dependencies
- **`src/app/services/component-loader.service.ts`**: Dynamic loading logic with fallbacks

### Cross-Framework Communication

- **`src/app/services/state.service.ts`**: RxJS-based shared state
- **`src/app/services/router-bridge.service.ts`**: Navigation bridge
- **`src/app/services/ui.service.ts`**: Global UI element management
- **`libs/shared/src/react/app-core-provider.tsx`**: React integration layer

### Component Libraries

**Angular Components (A & B)**:
- **`src/app/component-a-angular/`**: Angular Component A (native Angular)
- **`src/app/component-b-angular/`**: Angular Component B (native Angular)

**Publishable React Libraries (C & D)**:
- **`libs/component-c-publishable/src/index.tsx`**: React Component C for npm publishing
- **`libs/component-d-publishable/src/index.tsx`**: React Component D for npm publishing
- **`libs/component-c-publishable/package.json`**: Component C metadata and build config
- **`libs/component-d-publishable/package.json`**: Component D metadata and build config
- **`libs/component-c-publishable/rsbuild.config.ts`**: Build system for Component C
- **`libs/component-d-publishable/rsbuild.config.ts`**: Build system for Component D

**Local React Components (E & F)**:
- **`src/libs/component-e-local/src/index.tsx`**: React Component E for local development
- **`src/libs/component-f-local/src/index.tsx`**: React Component F for local development
- **`src/libs/component-e-local/package.json`**: Component E local metadata
- **`src/libs/component-f-local/package.json`**: Component F local metadata

## Key Technologies

- Angular 17.3.x with standalone components
- TypeScript 5.4.x with strict configuration
- RxJS for reactive programming
- Karma + Jasmine for testing