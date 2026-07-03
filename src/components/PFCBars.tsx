interface Macro {
  consumed: number;
  target: number;
}

interface PFCBarsProps {
  protein: Macro;
  fat: Macro;
  carbs: Macro;
}

function Bar({
  label,
  consumed,
  target,
  color,
}: {
  label: string;
  consumed: number;
  target: number;
  color: string;
}) {
  const ratio = target > 0 ? Math.min(1, consumed / target) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-neutral-500 mb-1">
        <span>{label}</span>
        <span>
          {Math.round(consumed)} / {Math.round(target)} g
        </span>
      </div>
      <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export default function PFCBars({ protein, fat, carbs }: PFCBarsProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
      <h2 className="text-sm font-medium text-neutral-500">PFCバランス</h2>
      <Bar label="たんぱく質" consumed={protein.consumed} target={protein.target} color="bg-sky-500" />
      <Bar label="脂質" consumed={fat.consumed} target={fat.target} color="bg-amber-500" />
      <Bar label="炭水化物" consumed={carbs.consumed} target={carbs.target} color="bg-violet-500" />
    </div>
  );
}
