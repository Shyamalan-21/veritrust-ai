import { useLocation } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import ScoreGauge from '../components/ScoreGauge';

export default function ResultPage() {
  const { state } = useLocation();
  const result = state?.result;
  if (!result) return (
    <div className='p-8 text-center text-slate-500'>
      No result found. Please run an analysis first.
    </div>
  );

  const shapData = Object.entries(result.shap_values || {})
    .slice(0, 14)
    .map(([name, value]) => ({
      name: name.replace(/_/g, ' ')
        .replace('gh ', 'GitHub: ')
        .replace('so ', 'SO: ')
        .replace('rd ', 'Reddit: ')
        .replace('dt ', 'Dev.to: ')
        .replace('hn ', 'Hashnode: '),
      value: parseFloat(value.toFixed(2)),
    }));

  const score  = result.trust_score;
  const label  = score >= 75 ? 'High Trust' : score >= 50 ? 'Moderate Trust' : 'Building Trust';
  const bColor = score >= 75 ? 'bg-green-100 text-green-800'
               : score >= 50 ? 'bg-yellow-100 text-yellow-800'
               :               'bg-red-100 text-red-800';

  const platforms = result.breakdown?.platforms_used || {};
  const platformIcons = {
    github: '🐙', reddit: '👾', stackoverflow: '📚',
    devto: '✍️', hashnode: '📝'
  };

  return (
    <div className='max-w-4xl mx-auto py-12 px-4 space-y-6'>

      {/* Score Card */}
      <div className='bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center'>
        <ScoreGauge score={score} />
        <h2 className='text-3xl font-bold text-slate-800 mt-3'>
          Trust Score: {score}/100
        </h2>
        <span className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${bColor}`}>
          {label}
        </span>
        <div className='mt-3 flex gap-6 text-sm text-slate-500'>
          <span>Fraud Risk: {((result.breakdown?.fraud_probability || 0) * 100).toFixed(1)}%</span>
          {result.bias_correction > 0 && (
            <span className='text-green-600 font-medium'>
              +{result.bias_correction} equity correction
            </span>
          )}
        </div>

        {/* Platform badges */}
        <div className='mt-4 flex gap-2 flex-wrap justify-center'>
          {Object.entries(platforms).map(([platform, active]) => (
            <span key={platform}
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                active
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-slate-100 text-slate-400'
              }`}>
              {platformIcons[platform]} {platform} {active ? '✓' : '—'}
            </span>
          ))}
        </div>
      </div>

      {/* LLM Explanation */}
      <div className='bg-blue-50 border border-blue-200 rounded-xl p-6'>
        <h3 className='font-semibold text-blue-900 mb-2 text-lg'>🤖 Why this score?</h3>
        <p className='text-slate-700 leading-relaxed'>{result.explanation}</p>
      </div>

      {/* Bias Audit Panel */}
      {result.bias_flags?.length > 0 && (
        <div className='bg-green-50 border border-green-200 rounded-xl p-6'>
          <h3 className='font-semibold text-green-900 mb-2 text-lg'>
            ⚖️ SDG 10 Equity Adjustments Applied
          </h3>
          <p className='text-sm text-slate-600 mb-3'>
            A correction of +{result.bias_correction} points was applied for underrepresented contributions.
          </p>
          <ul className='space-y-1'>
            {result.bias_flags.map((f, i) => (
              <li key={i} className='text-sm text-green-800'>• {f}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Verification flags */}
      {result.breakdown?.top_positive_factors?.length > 0 && (
        <div className='grid grid-cols-2 gap-4'>
          <div className='bg-white rounded-xl border p-4'>
            <h4 className='font-semibold text-green-700 mb-2 text-sm'>✅ Top Strengths</h4>
            <ul className='space-y-1'>
              {result.breakdown.top_positive_factors.map((f, i) => (
                <li key={i} className='text-xs text-slate-600'>
                  • {f.replace(/_/g, ' ')}
                </li>
              ))}
            </ul>
          </div>
          <div className='bg-white rounded-xl border p-4'>
            <h4 className='font-semibold text-red-700 mb-2 text-sm'>⚠️ Areas to Improve</h4>
            <ul className='space-y-1'>
              {(result.breakdown.top_negative_factors || []).map((f, i) => (
                <li key={i} className='text-xs text-slate-600'>
                  • {f.replace(/_/g, ' ')}
                </li>
              ))}
              {(result.breakdown.top_negative_factors || []).length === 0 && (
                <li className='text-xs text-slate-400'>No major negative factors</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* SHAP Chart */}
      <div className='bg-white rounded-2xl shadow p-6'>
        <h3 className='font-semibold text-slate-800 mb-1 text-lg'>
          📊 Score Factor Breakdown (SHAP)
        </h3>
        <p className='text-sm text-slate-500 mb-4'>
          Blue = increased your score · Red = decreased your score
        </p>
        <ResponsiveContainer width='100%' height={400}>
          <BarChart data={shapData} layout='vertical' margin={{ left: 140 }}>
            <XAxis type='number' tick={{ fontSize: 10 }} />
            <YAxis type='category' dataKey='name' width={140} tick={{ fontSize: 9 }} />
            <Tooltip formatter={v => [`${v} pts`, 'SHAP Impact']} />
            <Bar dataKey='value' radius={3}>
              {shapData.map((d, i) => (
                <Cell key={i} fill={d.value >= 0 ? '#2563EB' : '#DC2626'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Verification Status */}
      <div className={`rounded-xl p-4 border ${result.verification_passed
        ? 'bg-green-50 border-green-200'
        : 'bg-red-50 border-red-200'}`}>
        <span className='font-medium text-sm'>
          {result.verification_passed
            ? '✅ Identity & Consistency Verified'
            : '⚠️ Verification Flagged — Some suspicious signals detected'}
        </span>
      </div>

      {/* Warnings */}
      {result.warnings?.length > 0 && (
        <div className='bg-yellow-50 border border-yellow-200 rounded-xl p-4'>
          <h4 className='font-semibold text-yellow-800 mb-2 text-sm'>ℹ️ Notes</h4>
          <ul className='space-y-1'>
            {result.warnings.map((w, i) => (
              <li key={i} className='text-xs text-yellow-700'>• {w}</li>
            ))}
          </ul>
        </div>
      )}

      {result.record_id && (
        <div className='text-xs text-center text-slate-400'>
          Record ID: {result.record_id} ·
          Processed in {(result.processing_ms / 1000).toFixed(1)}s
        </div>
      )}
    </div>
  );
}