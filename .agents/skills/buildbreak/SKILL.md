---
name: buildbreak
description: Keep an evidence-based hackathon.md build log for Build Break projects. Use when setting up, updating, or checking Build Break readiness.
---
# Build Break skill

Maintain a public, evidence-based `hackathon.md` at the project root. Inspect source, manifests, Convex configuration, and Git history before making claims. Record only integrations proven by imports, SDK calls, registered components, checked-in configuration, CI workflows, or API calls. A dependency alone is not proof of active use.

Do not list a partner unless source/configuration proves it. Convex counts only when a `convex/` directory contains functions or a schema. Do not choose partners for the builder. Ask the builder to choose a Build Break partner, then implement only the selected integration.

Never expose secrets, environment values, personal addresses, emails, phone numbers, precise coordinates, private hostnames, or database records in `hackathon.md`. Never open .env files. Use `not deployed` when no deployment is evidenced.

Build Break began 2026-12-14. Backfill meaningful pre-event work in one entry headed `before Build Break`, then append UTC-dated entries for later work. Avoid duplicate entries. Do not commit, push, deploy, publish, or submit unless the user explicitly authorizes it.

Header fields, in order: Project, Event, What it does, Live app, Repo, Frontend, Convex deployment, Components, Partner stack, Convex features, Auth, AI models, Started, Last updated. Include `## Partner evidence` then `## Log`. Use exact partner IDs from references/partners.md.
