import { describe, expect, it } from 'vitest'
import { EVIDENCE } from '../evidence'
import { sandboxFile } from '@/data/types'

describe('EVIDENCE', () => {
  it('names the sandbox files that back each claim', () => {
    expect(EVIDENCE).toEqual({
      workflow: '.github/workflows/jira-delivery.yml',
      policy: 'policy/policy.json',
      targets: 'policy/targets.json',
      gate: 'scripts/gate-cli.ts',
      agent: 'scripts/run-agent.sh',
    })
  })

  it('links to the file on the sandbox main branch', () => {
    expect(sandboxFile(EVIDENCE.gate)).toBe(
      'https://github.com/pedromagalhaes/ai-delivery-sandbox/blob/main/scripts/gate-cli.ts',
    )
  })
})
