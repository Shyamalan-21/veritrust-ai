import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className='max-w-4xl mx-auto px-4 py-20 text-center'>
      <div className='inline-block bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full mb-6'>
        SDG 10: Reduced Inequalities
      </div>
      <h1 className='text-5xl font-bold text-slate-900 mb-6'>
        Proof of talent.<br />
        <span className='text-blue-600'>No privilege required.</span>
      </h1>
      <p className='text-xl text-slate-500 mb-8 max-w-2xl mx-auto'>
        VeriTrust AI analyzes your real public digital footprint and produces
        a verified, bias-audited Trust Score — built on what you do, not who you know.
      </p>
      <Link to='/analyze'
        className='bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors inline-block'>
        Generate My Trust Score →
      </Link>
      <div className='mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left'>
        {[
          ['🤖 7 AI Agents',        'Orchestrated by LangGraph — each agent is a specialist'],
          ['📊 SHAP Explainability', 'Every score factor explained — never a black box'],
          ['⚖️ Bias Auditor',        'SDG 10 equity correction built into the algorithm'],
        ].map(([title, desc]) => (
          <div key={title} className='bg-white rounded-xl p-6 shadow-sm border'>
            <div className='text-2xl mb-2'>{title.split(' ')[0]}</div>
            <div className='font-semibold text-slate-800'>{title.slice(3)}</div>
            <div className='text-sm text-slate-500 mt-1'>{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}