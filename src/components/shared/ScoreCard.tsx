interface ScoreCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export default function ScoreCard({
  label,
  value,
  icon: Icon,
  color,
}: ScoreCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white p-4">
      <div className={`rounded-full p-2 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-body">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}
