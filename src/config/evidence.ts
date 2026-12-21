// Sandbox files that back the site's claims, linked through sandboxFile().
export const EVIDENCE = {
  workflow: '.github/workflows/jira-delivery.yml',
  policy: 'policy/policy.json',
  targets: 'policy/targets.json',
  gate: 'scripts/gate-cli.ts',
  agent: 'scripts/run-agent.sh',
} as const

export type EvidenceKey = keyof typeof EVIDENCE
