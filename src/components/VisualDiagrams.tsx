import { ArrowDown, ArrowRight } from 'lucide-react';
import type {
  ComparisonTableData,
  DiagramData,
  FlowchartData,
  FormulaItem,
} from '../types/lesson';
import { MathFormula } from './MathText';

export function FormulaCardGrid({ formulas }: { formulas: FormulaItem[] }) {
  if (!formulas || formulas.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {formulas.map((item, idx) => (
        <div
          key={`${item.title}-${idx}`}
          className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-3"
        >
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {item.title}
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 text-center overflow-x-auto">
            <MathFormula latex={item.latex} displayMode />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {item.description}
          </p>
          {item.variables?.length > 0 && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              {item.variables.map((v, vIdx) => (
                <div key={vIdx} className="flex items-baseline gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <dt className="font-mono font-medium text-indigo-700 dark:text-indigo-400 shrink-0">
                    <MathFormula latex={v.symbol} />
                  </dt>
                  <dd className="leading-snug">{v.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
    </div>
  );
}

export function ProcessFlowchart({ data }: { data?: FlowchartData | null }) {
  if (!data || !data.steps || data.steps.length === 0) return null;

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6">
      <div className="mb-5">
        <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {data.title}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{data.caption}</p>
      </div>

      {/* Responsive horizontal-to-vertical process flow */}
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-3">
        {data.steps.map((step, idx) => (
          <div key={step.id || idx} className="flex flex-col lg:flex-row items-center gap-3 flex-1 min-w-0">
            <div className="w-full h-full rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-start">
              <div className="flex items-center justify-between gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-1.5 tabular-nums">
                <span>Step {idx + 1}</span>
                {step.stage && (
                  <span className="text-slate-500 dark:text-slate-400 font-normal truncate">
                    {step.stage}
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-1.5">
                {step.label}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {step.detail}
              </p>
            </div>
            {idx < data.steps.length - 1 && (
              <div className="shrink-0 text-indigo-500 dark:text-indigo-400">
                <ArrowRight className="w-4 h-4 hidden lg:block" aria-hidden="true" />
                <ArrowDown className="w-4 h-4 lg:hidden" aria-hidden="true" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function StructuredDiagram({ data }: { data?: DiagramData | null }) {
  if (!data || !data.parts || data.parts.length === 0) return null;

  const isCycle = data.kind === 'cycle';

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6">
      <div className="mb-5">
        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Structured {data.kind} diagram
        </div>
        <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {data.title}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{data.subtitle}</p>
      </div>

      {/* Concentric / layered structural schematic SVG paired with labeled parts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex items-center justify-center rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5">
          <svg
            viewBox="0 0 280 220"
            className="w-full max-w-[260px] h-auto"
            role="img"
            aria-label={`Labeled ${data.kind} schematic for ${data.title}`}
          >
            {isCycle ? (
              <>
                <circle
                  cx="140"
                  cy="110"
                  r="74"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  className="text-indigo-400 dark:text-indigo-500"
                />
                {data.parts.slice(0, 6).map((part, idx, arr) => {
                  const angle = (idx / arr.length) * Math.PI * 2 - Math.PI / 2;
                  const cx = 140 + Math.cos(angle) * 74;
                  const cy = 110 + Math.sin(angle) * 74;
                  return (
                    <g key={part.name}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="18"
                        className="fill-indigo-600 dark:fill-indigo-500"
                      />
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        className="fill-white text-[11px] font-semibold"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  );
                })}
                <text
                  x="140"
                  y="114"
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[11px] font-medium"
                >
                  Cycle
                </text>
              </>
            ) : (
              <>
                {data.parts.slice(0, 6).map((part, idx, arr) => {
                  const total = arr.length;
                  const yTop = 18 + idx * (184 / total);
                  const height = Math.max(22, 184 / total - 6);
                  const width = data.kind === 'hierarchy' ? 120 + (idx / Math.max(1, total - 1)) * 120 : 232;
                  const x = (280 - width) / 2;
                  const shades = [
                    'fill-indigo-600 dark:fill-indigo-500',
                    'fill-blue-600 dark:fill-blue-500',
                    'fill-indigo-500 dark:fill-indigo-400',
                    'fill-blue-500 dark:fill-blue-400',
                    'fill-violet-600 dark:fill-violet-500',
                    'fill-sky-600 dark:fill-sky-500',
                  ];
                  return (
                    <g key={part.name}>
                      <rect
                        x={x}
                        y={yTop}
                        width={width}
                        height={height}
                        rx="6"
                        className={shades[idx % shades.length]}
                        fillOpacity={0.92}
                      />
                      <text
                        x={x + 12}
                        y={yTop + height / 2 + 4}
                        className="fill-white text-[11px] font-medium"
                      >
                        {idx + 1}. {part.name.length > 26 ? `${part.name.slice(0, 24)}…` : part.name}
                      </text>
                    </g>
                  );
                })}
              </>
            )}
          </svg>
        </div>

        <ol className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950">
          {data.parts.map((part, idx) => (
            <li key={`${part.name}-${idx}`} className="p-3.5 flex items-start gap-3">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {part.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    · {part.location}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {part.role}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function ComparisonTable({ data }: { data?: ComparisonTableData | null }) {
  if (!data || !data.headers?.length || !data.rows?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950">
      <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          {data.title}
        </h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
              {data.headers.map((header, idx) => (
                <th
                  key={idx}
                  className="py-3 px-4 font-semibold text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {data.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-slate-50/60 dark:hover:bg-slate-900/30 transition-colors"
              >
                {data.headers.map((_, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-3 px-4 text-xs sm:text-sm align-top ${
                      cIdx === 0
                        ? 'font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {row[cIdx] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
