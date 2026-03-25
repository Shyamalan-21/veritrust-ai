import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className='bg-slate-900 text-white px-6 py-4 flex items-center gap-6'>
      <Link to='/' className='text-xl font-bold text-blue-400'>VeriTrust AI</Link>
      <Link to='/analyze'
        className='ml-auto bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors'>
        Get Trust Score
      </Link>
    </nav>
  );
}