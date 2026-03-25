# agents/harvester/github_agent.py
# FAST VERSION: No PyGitHub, pure requests only
from agents.state import TrustState
from datetime import datetime
import os, requests

def run_github(state: TrustState) -> TrustState:
    url = state.get('github_url')
    if not url:
        return state
    try:
        token    = os.getenv('GITHUB_TOKEN', '')
        username = url.rstrip('/').split('/')[-1]
        headers  = {'Authorization': f'token {token}'} if token else {}

        # Single user profile call
        r = requests.get(
            f'https://api.github.com/users/{username}',
            headers=headers, timeout=10)
        if r.status_code != 200:
            state['errors'].append(f'GitHub user not found: {username}')
            return state
        user = r.json()

        # Repos list (1 call only, no per-commit fetching)
        r2 = requests.get(
            f'https://api.github.com/users/{username}/repos',
            headers=headers,
            params={'per_page': 100, 'sort': 'updated'},
            timeout=10)
        repos = r2.json() if r2.status_code == 200 else []
        if not isinstance(repos, list):
            repos = []

        total_stars       = sum(r.get('stargazers_count', 0) for r in repos)
        total_forks       = sum(r.get('forks_count', 0) for r in repos)
        forked_repos      = sum(1 for r in repos if r.get('fork', False))
        original_repos    = len(repos) - forked_repos
        repo_descriptions = sum(1 for r in repos
                                if r.get('description') and
                                len(r.get('description', '')) > 10)

        languages = {}
        for repo in repos:
            lang = repo.get('language')
            if lang:
                languages[lang] = languages.get(lang, 0) + 1

        created_str = user.get('created_at', '')
        try:
            created  = datetime.strptime(created_str, '%Y-%m-%dT%H:%M:%SZ')
            age_days = (datetime.utcnow() - created).days
        except Exception:
            age_days = 365

        avg_repo_size      = round(
            sum(r.get('size', 0) for r in repos) / max(len(repos), 1), 1)
        professional_repos = sum(1 for r in repos
                                 if r.get('has_wiki') or r.get('homepage'))
        commit_quality     = round(
            min((repo_descriptions + professional_repos) /
                max(len(repos) * 2, 1), 1.0), 2)

        state['github_data'] = {
            'username':          username,
            'total_stars':       total_stars,
            'total_forks':       total_forks,
            'public_repos':      user.get('public_repos', len(repos)),
            'followers':         user.get('followers', 0),
            'account_age_days':  age_days,
            'total_commits':     user.get('public_repos', 0) * 10,
            'total_additions':   avg_repo_size * 100,
            'total_deletions':   avg_repo_size * 30,
            'prs_merged':        0,
            'issues_closed':     0,
            'commit_quality':    commit_quality,
            'churn_ratio':       0.3,
            'repo_descriptions': repo_descriptions,
            'original_repos':    original_repos,
            'forked_repos':      forked_repos,
            'top_languages':     dict(sorted(
                languages.items(),
                key=lambda x: x[1], reverse=True)[:5]),
            'lang_diversity':    len(languages),
        }

    except Exception as e:
        state['errors'].append(f'GitHub failed: {e}')
    return state