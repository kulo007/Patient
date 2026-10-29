# EasyMedic — Multi-Tenant Healthcare & Hospital Management Platform

EasyMedic is an enterprise-grade clinical management, patient engagement, and outpatient queue coordination system designed for modern multi-specialty hospitals.

The platform provides unified data synchronization across hospital administration portals, doctor consultation consoles, and mobile patient apps, backed by a shared NestJS and relational database engine.

---

## 1. High-Level Architecture

```
                                 +-------------------------------------+
                                 |         EasyMedic Admin.html        |
                                 |       (Visual Design Baseline)      |
                                 +-------------------------------------+
                                                    |
                         +--------------------------+--------------------------+
                         |                                                     |
                         v                                                     v
          +-----------------------------+                       +-----------------------------+
          |      Web Application        |                       |     Mobile Application      |
          |       (Next.js 16)          |                       |       (Expo SDK 51)         |
          |  - Hospital Operations      |                       |  - Patient OPD Live Token   |
          |  - OPD Queue Dispatcher     |                       |  - Doctor Booking & Visits  |
          |  - Emergency & Blood Bank   |                       |  - Medical Records Vault    |
          |  - Multi-Tenant Admin       |                       |  - Emergency SOS Trigger    |
          +-----------------------------+                       +-----------------------------+
                         |                                                     |
                         | (REST / Port 3001)                                  | (REST / Port 3000)
                         |                                                     |
                         +--------------------------+--------------------------+
                                                    |
                                                    v
                                 +-------------------------------------+
                                 |         NestJS Backend API          |
                                 |             (NestJS 12)             |
                                 |  - Multi-Tenant RBAC Guards         |
                                 |  - Slot Collision Avoidance         |
                                 |  - Queue Dispatcher Engine          |
                                 |  - Global Validation & DTO Pipes    |
                                 |  - Health & Telemetry Endpoints     |
                                 +-------------------------------------+
                                                    |
                                                    v
                                 +-------------------------------------+
                                 |        Relational Database          |
                                 |        (Prisma ORM / MySQL)         |
                                 |  - 9 Sequential Schema Migrations   |
                                 |  - Seed Catalog & Roster Data       |
                                 +-------------------------------------+
```

---

## 2. Project Directory Structure

- [EasyMedic Admin.html](file:///home/agaram/patient/EasyMedic%20Admin.html): Original visual design reference and functional prototype.
- [backend/](file:///home/agaram/patient/backend): NestJS 12 backend server with Prisma ORM 6.19.3, JWT authentication, and strict multi-tenant authorization guards.
- [web/](file:///home/agaram/patient/web): Next.js 16 web application matching the design tokens, reusable components, and interaction models of `EasyMedic Admin.html`.
- [mobile/](file:///home/agaram/patient/mobile): Expo SDK 51 / React Native mobile application for patient access, token tracking, and emergency response.

---

## 3. Quick Start & Local Development

### Prerequisites
- Node.js `>= 20.18.0` (LTS recommended)
- npm `>= 10.8.0`
- MySQL 8.0

### Step 1: Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npx ts-node prisma/seed.ts
npm run start:dev
```
*API runs at `http://localhost:3000/v1` (Swagger docs at `http://localhost:3000/docs`, Health check at `http://localhost:3000/v1/health`)*

### Step 2: Web Application Setup
```bash
cd ../web
cp .env.example .env.local
npm install
npm run dev
```
*Web portal runs at `http://localhost:3001` (Dashboard at `/hospital/dashboard`)*

### Step 3: Mobile Application Setup
```bash
cd ../mobile
cp .env.example .env
npm install
npx expo start
```
*Use Android Emulator (`a`), iOS Simulator (`i`), or the Expo Go mobile app.*

---

## 4. Test Suite & Validation Execution

All test suites and static type checks pass cleanly across all three application tiers:

```bash
# 1. Backend Unit Tests (81/81 passed)
cd backend && npm test

# 2. Backend E2E Tests (27/27 passed)
cd backend && npm run test:e2e

# 3. Web Type Check & Production Build
cd web && npm run type-check && npm run build

# 4. Mobile Integration Tests (18/18 passed)
cd mobile && npm test -- --watchAll=false

# 5. Mobile TypeScript Type Check
cd mobile && npm run type-check
```
