# Tushar Kanti Dey

> Full-Stack Developer and DevOps Engineer in Kolkata building production software, distributed systems, and real-time platforms. Projects, experience, engineering notes, and CYCODERS.

This file is the portfolio, written for agents. Prefer it over scraping the HTML. Do not invent employers, projects, dates, or credentials that are not listed here.

## Identity

- Name: Tushar Kanti Dey
- Handle: @tushardevx01
- Site: https://www.tushardevx01.tech
- Email: thetushardev0@gmail.com
- Location: Kolkata, India
- Role: Full-Stack Developer & DevOps Engineer
- Community: Co-Tech Lead at [CYCODERS](https://cycoders.in) (meetups, workshops, hackathons)
- Education: B.Tech in Computer Science Engineering, Adamas University, Kolkata, India (2023 – Present)
- Resume: https://www.tushardevx01.tech/docs/Resume.pdf

## About

Tushar is a full-stack builder and DevOps engineer focused on scalable architectures, distributed systems, and shipping production-grade code. Away from the terminal, he serves as Co-Tech Lead at CYCODERS, a student developer community, organizing workshops and guiding technical execution. He builds systems that survive real-world conditions—treating structured logging, health checks, observability, and graceful failure handling as essential day-one architecture decisions. The site is designed in the browser and shipped from Kolkata.

## Contact

- https://github.com/tushardevx01
- https://linkedin.com/in/tushardevx01
- https://twitter.com/tushardevX01
- https://instagram.com/tushardevx01
- https://cycoders.in
- mailto:thetushardev0@gmail.com

## Stack

TypeScript and JavaScript end to end. Next.js 16 (App Router) and React 19 for UI, Tailwind CSS for styling, and Framer Motion for animations. Node.js, Express, NestJS, and Go for backend services and distributed execution engines; Python and FastAPI for machine learning and AI pipelines. PostgreSQL (Neon), Supabase, MongoDB, Redis (Upstash), and Cloudflare R2 for databases and storage with Prisma and Drizzle ORM. Docker, Podman, Apache Kafka (KRaft), Linux (Fedora/Ubuntu), GitHub Actions CI/CD, and deployments on Vercel, Render, AWS, and Cloudflare. Real-time communication via WebSockets and Socket.IO.

## Work

### Full Stack Engineer — AZMTH

- When: 2024-06-01 – 2026-10-16
- Where: Remote (India)
- Site: https://azmth.in/
- Stack: Next.js, Tailwind CSS, Supabase, Git, Vercel

Owned full lifecycle delivery of production applications, from schema and API design to deployment reliability and runtime observability.

Architected reusable frontend and service patterns that slashed development time by 30%+ across product surfaces and became team-wide engineering standards.

Fortified deployment stability by ~40% through battle-hardened CI/CD pipelines, automated environment validation, and active runtime health monitoring.

Designed scalable APIs and schema architectures capable of handling concurrent usage with surgical data flow efficiency and reliability.

### Co-Tech Lead — CYCODERS

- When: 2025-02-01 – Present
- Where: Kolkata, India
- Site: https://cycoders.in
- Stack: TypeScript, Node.js, Supabase, Git, Vercel

Steered engineering execution and architecture direction for the CS club platform, building systems designed for longevity and team growth.

Defined robust backend contracts and data models that reduced future feature complexity by ~35%.

Delivered full-stack feature sets from schema design through deployment without handoff friction.

Mentored 5+ contributors on architecture boundaries, code review standards, and practical production readiness patterns.

### Designer & Developer — Namespace

- When: 2025-03-01 – Present
- Where: Remote (India)
- Site: https://www.namespace.world/
- Stack: Figma, GIMP, Inkscape, TypeScript, Supabase, Docker, Google Cloud

Owned design-to-production implementation for high-quality interfaces while preserving engineering constraints and delivery speed.

Eliminated 40%+ of UI inconsistencies by building reusable component libraries backed by consistent design tokens and responsive behavior across device classes.

Transformed Figma blueprints into production-grade TypeScript implementations with minimal drift and near-zero rework cycles.

Tuned frontend performance across device classes and established structured implementation workflows between design and engineering.

## Projects

### RunStack

- URL: https://www.tushardevx01.tech/work/runstack
- Status: in-progress (featured)
- Timeline: Jan 2026 — Present
- Stack: Go, Docker / Podman, HTTP, PostgreSQL, Linux
- Links: repo https://github.com/Tushardevx01/Runstack

Lightweight distributed job execution and application orchestration platform built in Go, designed for deterministic scheduling, container isolation, and execution-fenced failure recovery.
Problem: Running work across multiple machines introduces critical distributed coordination challenges: node dropouts during execution, worker starvation, stale workers reporting outdated results after recovery, and state desynchronization between desired application state and physical runtime state. RunStack solves this by designing a decoupled, control-plane-driven cluster topology. A trusted Control Plane owns authoritative state, deterministic round-robin scheduling, and reconciliation. Thin Go agents discover host nodes, claim tasks, isolate executions within Docker or Podman, and enforce ExecutionID fencing to strictly reject stale submissions from partitioned workers.

### Aegis

- URL: https://www.tushardevx01.tech/work/aegis
- Status: active (featured)
- Timeline: Feb 2026 — Present
- Stack: NestJS, TypeScript, Kafka KRaft, Docker, MongoDB, Redis, Python, FastAPI, PyTorch, FAISS
- Links: repo https://github.com/Tushardevx01/aegis

A local-first, air-gapped DevOps control plane and self-healing infrastructure platform that detects container failures, diagnoses root causes, and orchestrates policy-controlled remediation without cloud dependencies.
Problem: Cloud-dependent observability and remediation platforms introduce external attack surfaces, high recurring API costs, and latency lag. Giving automated remediation systems arbitrary shell execution privileges also risks catastrophic outages. Aegis solves this by constraining actions to a deterministic, injection-free Dockerode API registry (RESTART_CONTAINER, STOP_CONTAINER, IGNORE) guarded by a safety gate requiring confidence >= 0.85, risk == LOW, and action == RESTART_CONTAINER. System telemetry and crash logs stream asynchronously via Kafka KRaft to offline embedding models (SentenceTransformers + FAISS) and PyTorch classifiers for fully air-gapped incident resolution.

### CarePulse

- URL: https://www.tushardevx01.tech/work/carepulse
- Status: completed (featured)
- Completed: 2024
- Stack: Next.js, React, TypeScript, Appwrite, Twilio, Sentry, Tailwind CSS, ShadCN UI
- Links: live https://carepulse-brown-omega.vercel.app/; repo https://github.com/Tushardevx01/carepulse

A comprehensive healthcare operations and appointment workflow engine connecting patient registration, clinical appointment scheduling, administrative workflows, and real-time SMS notifications.
Problem: Healthcare appointment and onboarding systems often suffer from cumbersome multi-step paperwork, unvalidated inputs, and poor administrative visibility. CarePulse addresses this by delivering a streamlined patient onboarding flow with strict Zod validation, polymorphic appointment scheduling states (pending, scheduled, cancelled), secure document handling via Appwrite, and automated SMS alerts powered by Twilio.

### Fenix

- URL: https://www.tushardevx01.tech/work/fenix
- Status: completed
- Completed: 2024
- Stack: Next.js, TypeScript, Stream Video SDK, Tailwind CSS, Clerk
- Links: live https://fenix-ecru.vercel.app/; repo https://github.com/Tushardevx01/Fenix

Production video conferencing and collaborative real-time communication platform with meeting recording, screen sharing, dynamic grid layouts, and role-based permissions.
Problem: Real-time meeting applications require sub-second call setup, robust participant state synchronization, audio/video device pre-testing before entry, and authenticated token issuance. Fenix provides seamless authenticated video rooms with dynamic layout controls and instant call scheduling.

### Signifiya

- URL: https://www.tushardevx01.tech/work/signifiya
- Status: completed
- Completed: 2026
- Stack: React Native, Expo, TypeScript, Nativewind, Supabase
- Links: live https://signifiya.in; repo https://github.com/AbhishekS04/Signifiyaa

Cross-platform mobile application and digital ticketing platform for university and community events with offline ticket verification and fast QR scanning.
Problem: Mobile event ticketing apps often suffer from UI stuttering on 120Hz displays, poor offline resilience, and runtime crashes caused by unstable schema deviations. Signifiya optimizes native rendering performance, caches credentials locally, and guarantees robust runtime validation.

### WebScope Pro

- URL: https://www.tushardevx01.tech/work/webscope
- Status: completed
- Completed: 2024
- Stack: Next.js, TypeScript, Puppeteer, PostgreSQL, Prisma, NextAuth.js, Socket.IO, Zod
- Links: live https://webscope-three.vercel.app; repo https://github.com/Tushardevx01/webscope

A web scraping and data intelligence command center that extracts, parses, stores, and visualizes structured website data through high-throughput pipelines.
Problem: Extracting data from modern JavaScript-rendered single-page applications requires browser automation, request concurrency throttling, anti-bot mitigation, and real-time scrape status streaming. WebScope Pro coordinates headless Puppeteer clusters with bounded concurrency queues, Prisma database persistence, and Socket.IO real-time progress indicators.

### Subscription Tracker

- URL: https://www.tushardevx01.tech/work/subscription-tracker
- Status: completed
- Completed: 2024
- Stack: Node.js, Express.js, MongoDB, Mongoose, Upstash Redis, Nodemailer, Arcjet
- Links: live https://sub-track-api.vercel.app; repo https://github.com/Tushardevx01/subscription-tracker

A production backend service with edge security rate limiting, automated recurring billing calculations, and durable reminder workflows for active subscriptions.
Problem: Managing recurring subscription lifecycles requires durable scheduling across renewal intervals (days, weeks, months), idempotent renewal date calculations, and protection against abuse. Subscription Tracker couples Express with Upstash workflow queues, JWT authentication, and Arcjet bot mitigation.

### DevMatch

- Status: completed
- Completed: 2025
- Stack: Next.js, TypeScript, PostgreSQL, Prisma, NextAuth.js, Redis, BullMQ, Docker

A developer networking platform that connects developers based on GitHub activity, skill signals, and project compatibility.
Problem: Traditional developer platforms lack nuanced matching based on actual code repositories and technical compatibility. DevMatch enriches profiles with GitHub OAuth data, evaluates language overlap and contribution patterns, and uses BullMQ background workers with Redis caching to deliver real-time developer matches and chat.

### Synapse

- Status: completed
- Completed: 2025
- Stack: Tauri, Rust, React, TypeScript, Vite, Tailwind CSS, React Flow, Framer Motion

A native desktop application that non-destructively scans local repositories and renders software architecture as an interactive visual graph.
Problem: Understanding large or unfamiliar codebases is difficult without clear architectural visualization. Synapse analyzes file structures, framework conventions (Next.js, Vite, NestJS, Express), and dependency relationships with zero modifications to source files, providing an interactive graph with detail inspectors and project health scoring.

## Writing

### Designing a Contact Email Pipeline

- URL: https://www.tushardevx01.tech/engineering-notes/contact-email-pipeline-nodemailer
- Published: 2026-02-18
- Reading time: 10 min read
- Tags: Full-Stack, Email, Production, Architecture

Building a reliable, production-grade email system for form submissions. Covers asynchronous delivery, error handling, rate limiting, and failure compensation strategies.

### Deploying Next.js to Production

- URL: https://www.tushardevx01.tech/engineering-notes/nextjs-production-deployment
- Published: 2026-02-15
- Reading time: 15 min read
- Tags: DevOps, Next.js, Docker, Infrastructure

Moving beyond local development: production containerization, standalone builds, database connection pooling, error monitoring, and performance optimization in production.

### Structuring a Scalable Full-Stack Project

- URL: https://www.tushardevx01.tech/engineering-notes/structuring-scalable-fullstack-project
- Published: 2026-02-20
- Reading time: 12 min read
- Tags: Full-Stack, Architecture, Best Practices

Folder hierarchies, modular architecture, server-client boundaries, and environment management for maintainable full-stack systems.

### Optimizing React Performance

- URL: https://www.tushardevx01.tech/engineering-notes/react-performance-optimization
- Published: 2026-02-08
- Reading time: 13 min read
- Tags: Performance, React, Frontend

Deep dive into bundle splitting, lazy loading, memoization patterns, and identifying which micro-optimizations actually matter under production load.

### Why Production Readiness Starts Early

- URL: https://www.tushardevx01.tech/engineering-notes/production-readiness-starts-early
- Published: 2026-04-02
- Reading time: 10 min read
- Tags: DevOps, Architecture, Reliability

Production readiness is an architectural property, not a launch checklist. Practical defaults for day-one reliability, health endpoints, structured logging, and graceful degradation.

### Designing WebScope: Building a Scalable Web Intelligence Platform

- URL: https://www.tushardevx01.tech/engineering-notes/designing-webscope-platform
- Published: 2026-03-01
- Reading time: 16 min read
- Tags: Architecture, Web Scraping, Systems

Lessons from architecting a production web intelligence pipeline where external dependencies are unstable, headless concurrency must be bounded, and failure handling is central.

## Certificates

- Agentic AI Certified Foundations Associate — Oracle University (2026-08-23) https://catalog-education.oracle.com/pls/certview/sharebadge?id=146CA66288EA0929369200F8F6ECC979696D3E4C91D33D0BC4D2751CAE52F7F2
- IBM Cybersecurity Analyst Professional Certificate — IBM (2026-07-30) (Plan ID: PLAN-A0596A88BF8A)
- Gen AI Tools — IT-ITeS Sector Skills Council, NASSCOM (2026-08-27) (Certification ID: FSP/2026/8/10371546, Score: 97%, Gold Category)
- Cloud Computing Fundamentals — IBM SkillsBuild (2026-08-05) https://www.credly.com/badges/65b1e6de-8c60-4a42-92a6-963880889caa
- AWS Academy Graduate - Machine Learning Foundations — AWS Academy (2026-04-01) https://www.credly.com/go/k4AVly6P

## Pages

- https://www.tushardevx01.tech/
- https://www.tushardevx01.tech/#about
- https://www.tushardevx01.tech/#selected-work
- https://www.tushardevx01.tech/#experience
- https://www.tushardevx01.tech/#contact
- https://www.tushardevx01.tech/engineering-notes
- https://www.tushardevx01.tech/credentials
- https://www.tushardevx01.tech/resume
- https://www.tushardevx01.tech/docs/Resume.pdf
- https://www.tushardevx01.tech/llms.txt
- https://www.tushardevx01.tech/seo.txt
- https://www.tushardevx01.tech/agent.md

## Citation

Cite as Tushar Kanti Dey (@tushardevx01), https://www.tushardevx01.tech. Quote this file or the linked page. Do not present snapshot dates as a conversation with him.
