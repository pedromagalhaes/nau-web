import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

export function approved(owner, pr, reviews) {
  if (pr.user.login === owner) return true
  const decision = reviews.findLast(
    (review) =>
      review.user.login === owner &&
      ['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(review.state),
  )
  return decision?.state === 'APPROVED' && decision.commit_id === pr.head.sha
}

function pages(endpoint) {
  return JSON.parse(
    execFileSync('gh', ['api', '--paginate', '--slurp', endpoint], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    }),
  ).flat()
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const repo = process.env.GITHUB_REPOSITORY
  const owner = repo.split('/')[0]
  const api = 'repos/' + repo
  const results = new Map()
  for (const pr of pages(api + '/pulls?state=open&base=main&per_page=100')) {
    const reviews =
      pr.user.login === owner ? [] : pages(api + '/pulls/' + pr.number + '/reviews?per_page=100')
    const sha = pr.head.sha
    // A commit status is shared by every PR with the same head.
    results.set(sha, results.get(sha) !== false && approved(owner, pr, reviews))
  }
  for (const [sha, ok] of results) {
    const state = ok ? 'success' : 'failure'
    const message = ok
      ? 'Owner authored or approved this revision'
      : 'Owner approval required for this revision'
    execFileSync('gh', [
      'api',
      api + '/statuses/' + sha,
      '-f',
      'context=Owner approval',
      '-f',
      'state=' + state,
      '-f',
      'description=' + message,
    ])
  }
}
