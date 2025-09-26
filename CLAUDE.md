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

**Standalone Components**: The application uses Angular's standalone component architecture (Angular 17+). Components are standalone and import their dependencies directly rather than using NgModules.

**Configuration**:
- Application configuration is in `src/app/app.config.ts` using `ApplicationConfig`
- Routing configuration is in `src/app/app.routes.ts`
- Main entry point is `src/main.ts` which bootstraps the standalone `AppComponent`

**TypeScript**: Strict mode enabled with comprehensive compiler options including `noImplicitReturns`, `noFallthroughCasesInSwitch`, and Angular-specific strict settings.

**Testing**: Uses Karma test runner with Jasmine framework. Test configuration in `tsconfig.spec.json`.

## File Structure

- `src/app/` - Application components and logic
- `src/assets/` - Static assets
- `dist/` - Build output (gitignored)
- `node_modules/` - Dependencies (gitignored)

## Key Technologies

- Angular 17.3.x with standalone components
- TypeScript 5.4.x with strict configuration
- RxJS for reactive programming
- Karma + Jasmine for testing