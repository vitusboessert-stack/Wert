import React, { useMemo, useState } from 'react';
import { formatEuro, formatShortMonth } from '../utils/formatters';

export interface MonthlySavingsPoint {
  yearMonth: string;
  income: number;
  expenses: number;
  invested: number;
  cashSaved: number;
  totalMonthlySaved: number;
  cumulativeSavings: number;
}

interface SavingsTrendChartProps {
  data: MonthlySavingsPoint[];
  selectedMonth: string;
  onSelectMonth: (yearMonth: string) => void;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const ctrlX = (p0.x + p1.x) / 2;
    path += ` C ${ctrlX.toFixed(2)} ${p0.y.toFixed(2)}, ${ctrlX.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return path;
}

export const SavingsTrendChart: React.FC<SavingsTrendChartProps> = ({
  data,
  selectedMonth,
  onSelectMonth,
}) => {
  const [mode, setMode] = useState<'cumulative' | 'monthly'>('cumulative');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 640;
  const height = 210;
  const padX = 24;
  const padTop = 22;
  const padBottom = 32;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const { coords, minVal, maxVal, linePath, areaPath } = useMemo(() => {
    if (data.length === 0) {
      return { coords: [], minVal: 0, maxVal: 100, linePath: '', areaPath: '' };
    }
    const vals = data.map((d) =>
      mode === 'cumulative' ? d.cumulativeSavings : d.totalMonthlySaved
    );
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = Math.max(rawMax - rawMin, 500);
    const min = mode === 'monthly' ? Math.min(0, rawMin - span * 0.1) : Math.max(0, rawMin - span * 0.18);
    const max = rawMax + span * 0.14;

    const pts = data.map((d, idx) => {
      const val = mode === 'cumulative' ? d.cumulativeSavings : d.totalMonthlySaved;
      const x =
        data.length === 1
          ? padX + plotW / 2
          : padX + (idx / (data.length - 1)) * plotW;
      const y = padTop + plotH - ((val - min) / Math.max(max - min, 1)) * plotH;
      return { x, y, val, point: d };
    });

    const line = buildSmoothPath(pts);
    const baseLineY = padTop + plotH;
    const area =
      pts.length > 0
        ? `${line} L ${pts[pts.length - 1].x.toFixed(2)} ${baseLineY} L ${pts[0].x.toFixed(2)} ${baseLineY} Z`
        : '';

    return { coords: pts, minVal: min, maxVal: max, linePath: line, areaPath: area };
  }, [data, mode, plotW, plotH]);

  const activeIdx =
    hoverIdx !== null
      ? hoverIdx
      : Math.max(
          0,
          data.findIndex((d) => d.yearMonth === selectedMonth)
        );
  const activeCoord = coords[activeIdx] ?? coords[coords.length - 1];

  const yTicks = useMemo(() => {
    const mid = (minVal + maxVal) / 2;
    return [maxVal, mid, minVal].map((v, i) => ({
      val: v,
      y: padTop + (i / 2) * plotH,
    }));
  }, [minVal, maxVal, plotH]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-2 border-b border-white/[0.06]">
        {activeCoord && (
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
                {formatEuro(activeCoord.val, false)}
              </span>
              <span className="text-xs font-medium text-slate-400">
                {formatShortMonth(activeCoord.point.yearMonth)} {activeCoord.point.yearMonth.slice(0, 4)}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400 tabular-nums">
              <span>
                Bar <strong className="text-emerald-400 font-medium">{formatEuro(activeCoord.point.cashSaved, false)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Investiert <strong className="text-blue-400 font-medium">{formatEuro(activeCoord.point.invested, false)}</strong>
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1 p-1 bg-[#090B10] border border-white/[0.06] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('cumulative')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'cumulative' ? 'bg-[#1B2230] text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Gesamt
          </button>
          <button
            type="button"
            onClick={() => setMode('monthly')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'monthly' ? 'bg-[#1B2230] text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Monat
          </button>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label="Verlauf der monatlichen Gesamtersparnisse"
        >
          <defs>
            <linearGradient id="savingsAreaGradDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, i) => (
            <line
              key={i}
              x1={padX}
              x2={width - padX}
              y1={tick.y}
              y2={tick.y}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={1}
            />
          ))}

          {areaPath && <path d={areaPath} fill="url(#savingsAreaGradDark)" />}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#3B82F6"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          )}

          {activeCoord && (
            <line
              x1={activeCoord.x}
              x2={activeCoord.x}
              y1={padTop}
              y2={padTop + plotH}
              stroke="#3B82F6"
              strokeOpacity={0.35}
              strokeDasharray="3 3"
              strokeWidth={1.25}
            />
          )}

          {coords.map((c, idx) => {
            const isActive = idx === activeIdx;
            const isSelectedMonth = c.point.yearMonth === selectedMonth;
            return (
              <g
                key={c.point.yearMonth}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                onClick={() => onSelectMonth(c.point.yearMonth)}
              >
                <rect
                  x={c.x - plotW / Math.max(coords.length * 2, 2)}
                  y={0}
                  width={plotW / Math.max(coords.length, 1)}
                  height={height}
                  fill="transparent"
                />
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isActive ? 5.5 : isSelectedMonth ? 4 : 3}
                  className={
                    isActive
                      ? 'fill-blue-500 stroke-[#11151E]'
                      : 'fill-[#11151E] stroke-blue-500'
                  }
                  strokeWidth={2.25}
                />
                <text
                  x={c.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isActive ? 'fill-white font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {formatShortMonth(c.point.yearMonth)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
