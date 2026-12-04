import type { Team, TeamUser, User } from '../../types'
import { Icon } from './Icon'

interface Props {
  team: Team
  currentUser: User
  busy: boolean
  onSendRequest: (team: Team) => void
  onHandleRequest: (teamId: string, userId: string, action: 'accept' | 'refuse') => void
  onViewProfile: (member: TeamUser) => void
}

export function TeamCard({ team, currentUser, busy, onSendRequest, onHandleRequest, onViewProfile }: Props) {
  const isLead = currentUser.role === 'lead'
  const isOwner = isLead && team.lead?._id === currentUser.id
  const isMember = team.members.some((m) => m._id === currentUser.id)
  const isRequested = team.requests.some((r) => r._id === currentUser.id)

  return (
    <article className="card">
      <div className="card__top">
        <span className="type-chip type-chip--hackathon">
          Lead: {team.lead?.name ?? 'Unknown'} ({team.lead?.discord_username ?? ''})
        </span>
        {isOwner && <span className="badge">Your team</span>}
      </div>

      <h3>{team.team_name}</h3>
      <p className="card__blurb">{team.description || 'No description yet.'}</p>

      <div className="card__section">
        <span className="label-sm">Members ({team.members.length})</span>
        {team.members.length ? (
          <ul className="tags">
            {team.members.map((m) => (
              <li key={m._id}>
                {isLead ? (
                  <button
                    type="button"
                    className="tag tag--btn"
                    title="View member profile"
                    onClick={() => onViewProfile(m)}
                  >
                    {m.name} ({m.discord_username})
                  </button>
                ) : (
                  <span className="tag">
                    {m.name} ({m.discord_username})
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <span className="card__event">No accepted members yet.</span>
        )}
      </div>

      {isOwner && (
        <div className="card__section">
          <span className="label-sm">Join Requests ({team.requests.length})</span>
          {team.requests.length ? (
            <ul className="request-list">
              {team.requests.map((reqUser) => (
                <li key={reqUser._id} className="request-item">
                  <div className="request-item__info">
                    <button type="button" className="link-btn" onClick={() => onViewProfile(reqUser)}>
                      {reqUser.name}
                    </button>{' '}
                    <span>@{reqUser.discord_username}</span>
                    <p>{reqUser.skills}</p>
                  </div>
                  <div className="request-item__actions">
                    <button type="button" className="btn btn--sm btn--accept" disabled={busy}
                      onClick={() => onHandleRequest(team._id, reqUser._id, 'accept')}>
                      Accept
                    </button>
                    <button type="button" className="btn btn--sm btn--refuse" disabled={busy}
                      onClick={() => onHandleRequest(team._id, reqUser._id, 'refuse')}>
                      Refuse
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <span className="card__event">No pending requests.</span>
          )}
        </div>
      )}

      {currentUser.role === 'member' && (
        <div className="card__foot">
          {isMember ? (
            <button type="button" className="btn btn--sm btn--done" disabled>
              <Icon name="check" size={14} /> Joined
            </button>
          ) : isRequested ? (
            <button type="button" className="btn btn--sm btn--outline" disabled>
              <Icon name="check" size={14} /> Requested
            </button>
          ) : (
            <button type="button" className="btn btn--sm btn--solid" disabled={busy}
              onClick={() => onSendRequest(team)}>
              Request to join
            </button>
          )}
        </div>
      )}
    </article>
  )
}
