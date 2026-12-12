export async function fetchLeaderboard() {

  const response = await fetch('/api/ai/leaderboard')

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.error || 'Could not load the leaderboard.'
    )
  }

  return result.data
}