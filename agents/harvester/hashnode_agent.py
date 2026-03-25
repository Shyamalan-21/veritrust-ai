# agents/harvester/hashnode_agent.py
# Enhanced: post quality, reach, engagement
import requests
from agents.state import TrustState

GQL = 'https://gql.hashnode.com'

def run_hashnode(state: TrustState) -> TrustState:
    username = state.get('hashnode_username')
    if not username:
        return state
    try:
        query = '''
        query GetUser($username: String!) {
          user(username: $username) {
            numFollowers numReactions
            publications(first: 1) { edges { node {
              postsCount
              posts(first: 50) { edges { node {
                reactionCount views readTimeInMinutes
                responseCount
              }}}
            }}}
          }
        }'''
        r = requests.post(GQL,
            json={'query': query, 'variables': {'username': username}},
            timeout=10)
        data = r.json().get('data', {}).get('user', {})

        if not data:
            state['warnings'].append('Hashnode: user not found')
            return state

        posts = [p['node']
                 for pub in data.get('publications', {}).get('edges', [])
                 for p in pub['node']['posts']['edges']]

        total_reactions  = sum(p.get('reactionCount', 0) for p in posts)
        total_views      = sum(p.get('views', 0) for p in posts)
        total_responses  = sum(p.get('responseCount', 0) for p in posts)
        avg_read_time    = (sum(p.get('readTimeInMinutes', 0) for p in posts) /
                            max(len(posts), 1))
        avg_reactions    = round(total_reactions / max(len(posts), 1), 1)

        # Engagement rate
        engagement_rate  = round(
            (total_reactions + total_responses) / max(total_views, 1), 4)

        state['hashnode_data'] = {
            'username':        username,
            'followers':       data.get('numFollowers', 0),
            'total_reactions': total_reactions,
            'total_views':     total_views,
            'total_responses': total_responses,
            'post_count':      len(posts),
            'avg_read_time':   round(avg_read_time, 1),
            'avg_reactions':   avg_reactions,
            'engagement_rate': engagement_rate,
        }
    except Exception as e:
        state['errors'].append(f'Hashnode failed: {e}')
    return state