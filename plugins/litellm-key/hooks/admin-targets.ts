import type { Admin, Budgeted, Json } from './admin'
import { fail, ok, query, request, resolveKey } from './admin'
import type { Outcome } from './args'
import { truncate } from './format'
import { isObject, num, str } from './json'

const spendOf = (info: Json): Pick<Budgeted, 'spend' | 'limit' | 'duration'> => ({
  spend: num(info.spend) ?? 0,
  limit: num(info.max_budget),
  duration: str(info.budget_duration),
})

const userTarget = async (admin: Admin, id: string): Promise<Outcome<Budgeted>> => {
  const answer = await request(admin, 'GET', `/user/info?${query({ user_id: id })}`)

  if (!answer.ok && answer.status !== 404) {
    return fail(answer.message)
  }
  const body = answer.ok && isObject(answer.value) ? answer.value : {}
  const info = isObject(body.user_info) ? body.user_info : null

  return ok({
    kind: 'user',
    id,
    label: (info && (str(info.user_alias) ?? str(info.user_email))) || id,
    exists: info !== null,
    role: info ? str(info.user_role) : null,
    ...(info ? spendOf(info) : { spend: 0, limit: null, duration: null }),
  })
}

// /v2/team/list hands out 100 teams a page at most; past this many pages the alias is too common to look through.
const TEAM_PAGE = 100
const MAX_TEAM_PAGES = 10

/**
 * The teams whose alias is exactly `alias`. The filter of /v2/team/list matches any part of the alias, in any case, and
 * puts the newest team first: "eng" also finds "eng-mobile", so the one that is wanted can be on any page.
 */
const teamsByAlias = async (admin: Admin, alias: string): Promise<Outcome<Json[]>> => {
  // A team that moved between two pages while they were read counts once.
  const found = new Map<unknown, Json>()
  let pages = 1

  for (let page = 1; page <= pages; page += 1) {
    const answer = await request(admin, 'GET', `/v2/team/list?${query({ team_alias: alias, page, page_size: TEAM_PAGE })}`)

    if (!answer.ok) {
      // A proxy without this route can still name a team by id.
      return answer.status === 404 ? ok([]) : fail(answer.message)
    }
    const body = isObject(answer.value) ? answer.value : {}

    pages = num(body.total_pages) ?? 1
    if (pages > MAX_TEAM_PAGES) {
      return fail(`Too many teams have "${truncate(alias, 60)}" in their alias to look through; use the team id.`)
    }
    for (const team of Array.isArray(body.teams) ? body.teams : []) {
      if (isObject(team) && team.team_alias === alias) {
        found.set(team.team_id, team)
      }
    }
  }

  return ok([...found.values()])
}

/** A team by id, else by its exact alias. */
export const teamTarget = async (admin: Admin, ref: string): Promise<Outcome<Budgeted>> => {
  let id = ref
  let answer = await request(admin, 'GET', `/team/info?${query({ team_id: id, key_limit: 1 })}`)

  if (!answer.ok && answer.status === 404) {
    const byAlias = await teamsByAlias(admin, ref)

    if (!byAlias.ok) {
      return fail(byAlias.message)
    }
    const [match] = byAlias.value

    if (byAlias.value.length > 1) {
      return fail(`Several teams share the alias "${truncate(ref, 60)}"; use the team id.`)
    }
    if (typeof match?.team_id !== 'string') {
      return fail(`No team "${truncate(ref, 60)}" (looked by id and by alias).`)
    }
    id = match.team_id
    answer = await request(admin, 'GET', `/team/info?${query({ team_id: id, key_limit: 1 })}`)
  }
  if (!answer.ok) {
    return fail(answer.message)
  }
  const body = isObject(answer.value) ? answer.value : {}
  const info = isObject(body.team_info) ? body.team_info : null

  return info ? ok({ kind: 'team', id, label: str(info.team_alias) ?? id, exists: true, ...spendOf(info) }) : fail('The proxy answered, but not with team data.')
}

const orgBudgetOf = (info: Json): Pick<Budgeted, 'spend' | 'limit' | 'duration'> => {
  const table = isObject(info.litellm_budget_table) ? info.litellm_budget_table : null

  return { spend: num(info.spend) ?? 0, limit: num(table?.max_budget), duration: str(table?.budget_duration) }
}

/** An organization by id or alias (the list filter matches substrings, so the alias is compared exactly). */
export const orgInfo = async (admin: Admin, ref: string): Promise<Outcome<{ id: string; info: Json }>> => {
  let id = ref
  let answer = await request(admin, 'GET', `/organization/info?${query({ organization_id: id })}`)

  if (!answer.ok && answer.status === 404) {
    const byAlias = await request(admin, 'GET', `/organization/list?${query({ org_alias: ref })}`)
    if (!byAlias.ok) {
      return fail(byAlias.message)
    }
    const orgs = Array.isArray(byAlias.value) ? byAlias.value : []
    const matches = orgs.filter(org => isObject(org) && org.organization_alias === ref)
    const [match] = matches

    if (matches.length > 1) {
      return fail(`Several organizations share the alias "${truncate(ref, 60)}"; use the organization id.`)
    }
    if (!isObject(match) || typeof match.organization_id !== 'string') {
      return fail(`No organization "${truncate(ref, 60)}" (looked by id and by alias).`)
    }
    id = match.organization_id
    answer = await request(admin, 'GET', `/organization/info?${query({ organization_id: id })}`)
  }
  if (!answer.ok) {
    return fail(answer.message)
  }

  return isObject(answer.value) ? ok({ id, info: answer.value }) : fail('The proxy answered, but not with organization data.')
}

const orgTarget = async (admin: Admin, ref: string): Promise<Outcome<Budgeted>> => {
  const found = await orgInfo(admin, ref)

  return found.ok
    ? ok({ kind: 'org', id: found.value.id, label: str(found.value.info.organization_alias) ?? found.value.id, exists: true, ...orgBudgetOf(found.value.info) })
    : found
}

/** The budget a grant would change: a key, a user, a team or an organization, read the way the update endpoints name it. */
export const readTarget = async (
  admin: Admin,
  kind: Budgeted['kind'],
  ref: string | null,
  ownHash: string | null,
): Promise<Outcome<Budgeted>> => {
  if (kind === 'user') {
    return ref ? userTarget(admin, ref) : fail('--user needs a user id.')
  }
  if (kind === 'team') {
    return ref ? teamTarget(admin, ref) : fail('--team needs a team id or alias.')
  }
  if (kind === 'org') {
    return ref ? orgTarget(admin, ref) : fail('--org needs an organization id or alias.')
  }
  const row = await resolveKey(admin, ref, ownHash)

  return row.ok
    ? ok({
        kind: 'key',
        id: row.value.hash,
        label: row.value.alias ?? row.value.name ?? `${row.value.hash.slice(0, 8)}…`,
        exists: true,
        spend: row.value.spend,
        limit: row.value.limit,
        duration: row.value.duration,
      })
    : row
}
