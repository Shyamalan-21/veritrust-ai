export default function ScoreGauge({ score }) {
  const color  = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
  const angle  = (score / 100) * 180 - 90;
  const toRad  = d => (d * Math.PI) / 180;
  const r = 80, cx = 100, cy = 100;
  const nx = cx + r * Math.cos(toRad(angle - 90));
  const ny = cy + r * Math.sin(toRad(angle - 90));
  return (
    <svg width='200' height='115' viewBox='0 0 200 115'>
      <path d='M20,100 A80,80 0 0,1 180,100'
        fill='none' stroke='#E2E8F0' strokeWidth='16' strokeLinecap='round'/>
      <path d={`M20,100 A80,80 0 0,1 ${nx},${ny}`}
        fill='none' stroke={color} strokeWidth='16' strokeLinecap='round'/>
      <text x='100' y='94' textAnchor='middle' fontSize='30' fontWeight='bold' fill={color}>{score}</text>
      <text x='100' y='112' textAnchor='middle' fontSize='11' fill='#94A3B8'>/100</text>
    </svg>
  );
}