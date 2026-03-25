# agents/harvester/devto_agent.py
# Enhanced: article quality, engagement rate, consistency
import requests
from agents.state import TrustState

def run_devto(state: TrustState) -> TrustState:
    username = state.get('devto_username')
    if not username:
        return state
    try:
        r = requests.get(
            f'https://dev.to/api/articles?username={username}&per_page=100',
            timeout=10)
        articles = r.json()
        if not isinstance(articles, list):
            raise ValueError('Unexpected response')

        if not articles:
            state['warnings'].append('Dev.to: no articles found for this user')
            return state

        total_reactions  = sum(a.get('positive_reactions_count', 0) for a in articles)
        total_comments   = sum(a.get('comments_count', 0) for a in articles)
        total_views      = sum(a.get('page_views_count', 0) for a in articles)
        avg_read_time    = sum(a.get('reading_time_minutes', 0) for a in articles) / max(len(articles), 1)

        # Quality metrics
        high_quality     = sum(1 for a in articles
                               if a.get('positive_reactions_count', 0) >= 10)
        engagement_rate  = round(
            (total_reactions + total_comments) / max(total_views, 1), 4)
        avg_reactions    = round(total_reactions / max(len(articles), 1), 1)

        # Tag diversity
        all_tags = [tag for a in articles for tag in a.get('tag_list', [])]
        unique_tags = list(set(all_tags))

        state['devto_data'] = {
            'username':        username,
            'article_count':   len(articles),
            'total_reactions': total_reactions,
            'total_comments':  total_comments,
            'total_views':     total_views,
            'avg_reading_time': round(avg_read_time, 1),
            'avg_reactions':   avg_reactions,
            'high_quality':    high_quality,
            'engagement_rate': engagement_rate,
            'tags':            unique_tags,
            'tag_count':       len(unique_tags),
        }
    except Exception as e:
        state['errors'].append(f'Dev.to failed: {e}')
    return state