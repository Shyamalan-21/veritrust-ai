# agents/harvester/stackoverflow_agent.py
# Enhanced: answer quality, tag expertise, badges, community standing
import requests, os
from agents.state import TrustState
from datetime import datetime

BASE = 'https://api.stackexchange.com/2.3'

def run_stackoverflow(state: TrustState) -> TrustState:
    uid = state.get('stackoverflow_id')
    if not uid:
        return state
    try:
        params = {'site': 'stackoverflow', 'key': os.getenv('STACKEXCHANGE_KEY', '')}

        # User profile
        user = requests.get(f'{BASE}/users/{uid}',
            params=params, timeout=10).json()['items'][0]

        # Answers with full stats
        answers_resp = requests.get(f'{BASE}/users/{uid}/answers',
            params={**params, 'pagesize': 100, 'sort': 'votes',
                    'filter': 'withbody'}, timeout=10).json()
        answers = answers_resp.get('items', [])

        # Questions
        questions_resp = requests.get(f'{BASE}/users/{uid}/questions',
            params={**params, 'pagesize': 50}, timeout=10).json()
        questions = questions_resp.get('items', [])

        # Badges
        badges = requests.get(f'{BASE}/users/{uid}/badges',
            params=params, timeout=10).json().get('items', [])

        # Top tags (expertise areas)
        tags_resp = requests.get(f'{BASE}/users/{uid}/top-answer-tags',
            params={**params, 'pagesize': 10}, timeout=10).json()
        top_tags = [t['tag_name'] for t in tags_resp.get('items', [])]

        accepted       = sum(1 for a in answers if a.get('is_accepted'))
        upvoted        = sum(1 for a in answers if a.get('score', 0) > 0)
        highly_voted   = sum(1 for a in answers if a.get('score', 0) >= 5)
        avg_score      = sum(a.get('score', 0) for a in answers) / max(len(answers), 1)
        acceptance_rate = round(accepted / max(len(answers), 1), 2)

        gold   = sum(1 for b in badges if b['rank'] == 'gold')
        silver = sum(1 for b in badges if b['rank'] == 'silver')
        bronze = sum(1 for b in badges if b['rank'] == 'bronze')

        age_days = (datetime.utcnow() -
            datetime.utcfromtimestamp(user['creation_date'])).days

        # Answer quality: ratio of answers with positive score
        answer_quality = round(upvoted / max(len(answers), 1), 2)

        state['stackoverflow_data'] = {
            'reputation':       user['reputation'],
            'answer_count':     user.get('answer_count', len(answers)),
            'question_count':   user.get('question_count', len(questions)),
            'accepted_answers': accepted,
            'acceptance_rate':  acceptance_rate,
            'avg_answer_score': round(avg_score, 2),
            'highly_voted':     highly_voted,
            'answer_quality':   answer_quality,
            'gold_badges':      gold,
            'silver_badges':    silver,
            'bronze_badges':    bronze,
            'top_tags':         top_tags,
            'tag_count':        len(top_tags),
            'account_age_days': age_days,
            'views':            user.get('view_count', 0),
        }
    except Exception as e:
        state['errors'].append(f'StackOverflow failed: {e}')
    return state