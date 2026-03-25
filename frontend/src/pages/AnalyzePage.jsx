import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeProfile } from '../utils/api';

const FIELDS = [
  { key: 'github_url',        label: 'GitHub Profile URL',    placeholder: 'https://github.com/username' },
  { key: 'reddit_username',   label: 'Reddit Username',        placeholder: 'username (without u/)' },
  { key: 'stackoverflow_id',  label: 'Stack Overflow User ID', placeholder: '12345678 (from your profile URL)' },
  { key: 'devto_username',    label: 'Dev.to Username',        placeholder: 'username' },
  { key: 'hashnode_username', label: 'Hashnode Username',      placeholder: 'username' },
];

const STEPS = [
  'Collecting GitHub data...', 'Scanning Reddit activity...',
  'Checking Stack Overflow...', 'Reading Dev.to articles...',
  'Fetching Hashnode posts...', 'Running verification checks...',
  'Auditing for bias (SDG 10)...', 'Calculating trust score...',
  'Generating explanation...', 'Saving record...',
];

export default function AnalyzePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    github_url: '', reddit_username: '', stackoverflow_id: '',
    devto_username: '', hashnode_username: '', resume_text: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [step, setStep]       = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError(null);
    let i = 0;
    const interval = setInterval(() => { setStep(STEPS[i % STEPS.length]); i++; }, 3000);
    try {
      const data = await analyzeProfile(form);
      clearInterval(interval);
      navigate(`/result/${data.record_id}`, { state: { result: data } });
    } catch (err) {
      clearInterval(interval);
      setError(err.response?.data?.detail || 'Analysis failed. Check your inputs and API keys.');
    } finally { setLoading(false); }
  };

  return (
    <div className='max-w-2xl mx-auto py-12 px-4'>
      <h1 className='text-3xl font-bold text-slate-800 mb-2'>Analyze Your Trust Score</h1>
      <p className='text-slate-500 mb-8'>Enter at least one profile. More profiles = more accurate score.</p>
      <form onSubmit={handleSubmit} className='space-y-4'>
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className='block text-sm font-medium text-slate-700 mb-1'>{f.label}</label>
            <input type='text' placeholder={f.placeholder}
              value={form[f.key]}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              className='w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none'
            />
          </div>
        ))}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-1'>Resume (paste text, optional)</label>
          <textarea rows={3} placeholder='Paste resume text...'
            value={form.resume_text}
            onChange={e => setForm({ ...form, resume_text: e.target.value })}
            className='w-full border border-slate-300 rounded-lg px-3 py-2 text-sm'
          />
        </div>
        {error && <div className='text-red-600 text-sm bg-red-50 p-3 rounded-lg'>{error}</div>}
        {loading && (
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <div className='flex items-center gap-3'>
              <div className='w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin'/>
              <span className='text-blue-700 text-sm font-medium'>{step}</span>
            </div>
          </div>
        )}
        <button type='submit' disabled={loading}
          className='w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors'>
          {loading ? 'Analyzing...' : 'Generate Trust Score →'}
        </button>
      </form>
    </div>
  );
}