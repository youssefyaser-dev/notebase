// Sample notes for a small engineering team. Names and projects are made up.
export const NOTES = [
`---
title: Welcome
tags: start
---
# Welcome

This is the team knowledge base for **Harbor Labs**. Start with the [[Deploy Guide]], then read how we handle [[Incident Response]]. New here? Pick a task from the [[Onboarding Checklist]].

> Write things down once, link them everywhere.`,
`---
title: Deploy Guide
tags: ops, release
---
# Deploy Guide

We ship from the \`main\` branch after CI is green.

1. Tag the release and let the pipeline build it.
2. Deploy to staging and run the smoke tests.
3. Promote to production during working hours.

Always have a [[Rollback Plan]] ready. Config values are explained in [[Environment Variables]].

\`\`\`
npm run release -- --tag v2.4.0
\`\`\``,
`---
title: Rollback Plan
tags: ops, safety
---
# Rollback Plan

If error rate doubles within 15 minutes of a release, revert first and investigate later.

- Re-deploy the previous tag
- Restore the database snapshot only if a migration ran
- Post an update in the status channel

See [[Incident Response]] for who to page.`,
`---
title: Incident Response
tags: ops, safety
---
# Incident Response

**Severity 1** means customers cannot log in or pay. Page the on-call engineer right away.

1. Acknowledge the alert
2. Open an incident note and link it here
3. Fix or [[Rollback Plan|roll back]]
4. Write a short review within two days`,
`---
title: Environment Variables
tags: config
---
# Environment Variables

- \`DATABASE_URL\` points at the primary database
- \`CACHE_TTL\` is the default cache lifetime in seconds
- \`FEATURE_FLAGS\` is a comma separated list

Used in the [[Deploy Guide]].`,
`---
title: Onboarding Checklist
tags: start, people
---
# Onboarding Checklist

- [x] Get access to the repository
- [x] Run the project locally
- [ ] Ship a small fix
- [ ] Read the [[Incident Response]] note
- [ ] Add one thing to [[Team Glossary]]`,
`---
title: Meeting Notes
tags: people
---
# Meeting Notes

Weekly sync, Thursday. Decisions go into the matching note, not here.`
];
