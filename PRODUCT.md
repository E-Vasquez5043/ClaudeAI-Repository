# Product Definition

## Project Overview
NetEngineer Toolkit — a static, single-site reference and toolset for network engineers and students working toward CCNA/CCNP certification and DevNet automation skills.

## Target Audience
Network engineers, network engineering students, and IT professionals studying for Cisco CCNA/CCNP certifications who need quick reference material and working calculators during study or on-the-job troubleshooting.

## Brand Voice & Tone
Precise, technical, no-nonsense. Written the way a senior network engineer would explain something to a colleague — direct, accurate, no marketing fluff.

## Core Value Proposition
One place with CCNA/CCNP fundamentals, DevNet automation basics, AI-in-networking concepts, routing protocol references, a Cisco CLI command reference, and two fully functional tools (IPv4/IPv6 subnet calculator, VLAN builder) — no sign-up, no backend, works offline once loaded.

## Key Features
- [x] CCNA/CCNP basics reference
- [x] Automation (DevNet) foundations reference
- [x] AI foundations reference (educational)
- [x] IPv4/IPv6 subnetting calculator (functional)
- [x] VLAN builder, L2 and L3 (functional)
- [x] Routing protocols reference
- [x] Cisco CLI command reference (searchable)

## Design Constraints
Static HTML/CSS/JS only, no build step, no backend, no external dependencies/CDNs. Must work by opening files directly or via a simple static file server.

## Accessibility Requirements
- WCAG AA compliance minimum
- Full keyboard navigation for all interactive tools
- Visible focus states, sufficient color contrast in both light and dark mode

## Performance Targets
- Sub-1s load on a static host
- No layout shift on interaction
- No external requests (fonts/scripts/styles all local/system)

---
