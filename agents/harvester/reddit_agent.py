# agents/harvester/reddit_agent.py
# Enhanced: technical depth, comment quality, community contributions
import os
from agents.state import TrustState
from datetime import datetime

TECH_SUBS = {
    'programming', 'learnprogramming', 'python', 'javascript',
    'webdev', 'MachineLearning', 'datascience', 'rust', 'golang',
    'devops', 'aws', 'docker', 'linux', 'cscareerquestions',
    'cpp', 'java', 'swift', 'kotlin', 'reactjs', 'node',
    'typescript', 'databases', 'algorithms', 'compsci'
}

def run_reddit(state: TrustState) -> TrustState:
    username = state.get('reddit_username')
    if not username:
        return state

    client_id     = os.getenv('REDDIT_CLIENT_ID', '')
    client_secret = os.getenv('REDDIT_CLIENT_SECRET', '')

    if not client_id or not client_secret:
        state['warnings'].append('Reddit credentials not set — skipping Reddit harvest')
        return state

    try:
        import praw
        import spacy
        nlp = spacy.load('en_core_web_sm')

        reddit = praw.Reddit(
            client_id=client_id,
            client_secret=client_secret,
            user_agent=os.getenv('REDDIT_USER_AGENT', 'VeriTrustAI/1.0'),
        )
        redditor = reddit.redditor(username)
        comments = list(redditor.comments.top(limit=100))

        if not comments:
            state['warnings'].append('Reddit: no comments found for this user')
            return state

        tech_comments    = [c for c in comments
                            if c.subreddit.display_name.lower() in TECH_SUBS]
        tech_count       = len(tech_comments)
        avg_score        = sum(c.score for c in comments) / max(len(comments), 1)
        avg_tech_score   = (sum(c.score for c in tech_comments) /
                            max(tech_count, 1))

        # Comment length quality (longer = more detailed)
        avg_length = sum(len(c.body) for c in comments) / max(len(comments), 1)

        # Highly upvoted tech comments (score > 10)
        quality_comments = sum(1 for c in tech_comments if c.score >= 10)

        age_days = (datetime.utcnow() -
            datetime.utcfromtimestamp(redditor.created_utc)).days

        # NLP analysis on tech comments
        all_text = ' '.join([c.body for c in tech_comments[:50]])
        doc = nlp(all_text[:10000])
        unique_terms = len(set([
            t.lemma_ for t in doc
            if t.pos_ in ('NOUN', 'PROPN') and len(t.text) > 3
        ]))

        state['reddit_data'] = {
            'username':           username,
            'comment_karma':      redditor.comment_karma,
            'post_karma':         redditor.link_karma,
            'account_age_days':   age_days,
            'tech_comment_count': tech_count,
            'avg_comment_score':  round(avg_score, 2),
            'avg_tech_score':     round(avg_tech_score, 2),
            'avg_comment_length': round(avg_length, 1),
            'quality_comments':   quality_comments,
            'total_comments':     len(comments),
            'unique_tech_terms':  unique_terms,
        }
    except Exception as e:
        state['errors'].append(f'Reddit failed: {e}')
    return state