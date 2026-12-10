import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Flag, TrendingDown, Timer, Trophy, Sparkles } from 'lucide-react';
import {
  DailyLapRecord,
  RIVAL_TRACK_RECORD_SEC,
  formatLapTimePrecise,
} from '../leaderboardService';

interface LapTimeTrendChartProps {
  dailyHistory: DailyLapRecord[];
  driverCallsign: string;
  onStartCircuit: () => void;
}

interface EnrichedChartPoint extends DailyLapRecord {
  prevDeltaSec: number | null;
  gapToRivalSec: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: EnrichedChartPoint }>;
}

function TelemetryLapTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  const beatRival = point.bestLapSec <= RIVAL_TRACK_RECORD_SEC;

  return (
    <div className="rounded-xl bg-[#090c12]/95 backdrop-blur-xl border border-emerald-400/40 px-3.5 py-2.5 shadow-2xl text-xs font-mono tabular-nums space-y-1.5 min-w-[205px]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-1">
        <span className="font-bold text-white">
          {point.dayLabel} <span className="text-slate-400 font-normal">· {point.shortDate}</span>
        </span>
        {point.isPlayerRecorded && (
          <span className="text-[10px] text-emerald-300 font-semibold">LIVE PB</span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-4">
        <span className="text-slate-400 text-[11px]">Best Lap:</span>
        <span className="text-sm font-black text-emerald-300">
          {formatLapTimePrecise(point.bestLapSec)}
        </span>
      </div>

      {point.prevDeltaSec !== null && (
        <div className="flex items-baseline justify-between gap-4 text-[11px]">
          <span className="text-slate-400">Daily Pace Delta:</span>
          <span
            className={
              point.prevDeltaSec <= 0
                ? 'text-emerald-400 font-semibold'
                : 'text-amber-300 font-semibold'
            }
          >
            {point.prevDeltaSec <= 0
              ? `${point.prevDeltaSec.toFixed(2)}s faster`
              : `+${point.prevDeltaSec.toFixed(2)}s`}
          </span>
        </div>
      )}

      <div className="flex items-baseline justify-between gap-4 text-[11px]">
        <span className="text-slate-400">vs Track Record:</span>
        <span className={beatRival ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
          {beatRival
            ? `${point.gapToRivalSec.toFixed(2)}s (AHEAD)`
            : `+${point.gapToRivalSec.toFixed(2)}s`}
        </span>
      </div>

      <div className="pt-1 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between">
        <span className="capitalize">
          {point.vehicleTune} Tune · {point.weather}
        </span>
        <span>{point.lapsCompleted} Laps</span>
      </div>
    </div>
  );
}

export function LapTimeTrendChart({
  dailyHistory,
  driverCallsign,
  onStartCircuit,
}: LapTimeTrendChartProps) {
  const enrichedData: EnrichedChartPoint[] = dailyHistory.map((item, idx) => {
    const prev = idx > 0 ? dailyHistory[idx - 1] : null;
    const prevDeltaSec = prev
      ? parseFloat((item.bestLapSec - prev.bestLapSec).toFixed(2))
      : null;
    const gapToRivalSec = parseFloat(
      (item.bestLapSec - RIVAL_TRACK_RECORD_SEC).toFixed(2)
    );
    return {
      ...item,
      prevDeltaSec,
      gapToRivalSec,
    };
  });

  const allTimes = enrichedData.map((d) => d.bestLapSec);
  const fastestWeekSec = Math.min(...allTimes);
  const firstDaySec = enrichedData[0]?.bestLapSec ?? fastestWeekSec;
  const latestDaySec = enrichedData[enrichedData.length - 1]?.bestLapSec ?? fastestWeekSec;
  const totalTimeShavedSec = parseFloat((firstDaySec - latestDaySec).toFixed(2));
  const totalLapsWeek = enrichedData.reduce((acc, d) => acc + d.lapsCompleted, 0);
  const gapToTrackRecord = parseFloat(
    (fastestWeekSec - RIVAL_TRACK_RECORD_SEC).toFixed(2)
  );

  const minChartVal = Math.min(fastestWeekSec, RIVAL_TRACK_RECORD_SEC);
  const maxChartVal = Math.max(...allTimes, RIVAL_TRACK_RECORD_SEC);
  const yDomainMin = Math.max(25, Math.floor(minChartVal - 2.2));
  const yDomainMax = Math.ceil(maxChartVal + 1.8);

  return (
    <div className="space-y-3.5 animate-lb-row-slide">
      {/* 4-Metric Telemetry Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-xl bg-white/[0.03] border border-emerald-400/30">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>7-Day Fastest Pace</span>
            <Timer className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-emerald-300 mt-0.5">
            {formatLapTimePrecise(fastestWeekSec)}
          </div>
          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
            Driver: {driverCallsign}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>7-Day Time Shaved</span>
            <TrendingDown className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-cyan-300 mt-0.5">
            {totalTimeShavedSec >= 0
              ? `-${totalTimeShavedSec.toFixed(2)}s`
              : `+${Math.abs(totalTimeShavedSec).toFixed(2)}s`}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            {formatLapTimePrecise(firstDaySec)} → {formatLapTimePrecise(latestDaySec)}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/[0.03] border border-amber-400/30">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>Rival Track Benchmark</span>
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-amber-300 mt-0.5">
            {formatLapTimePrecise(RIVAL_TRACK_RECORD_SEC)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            {gapToTrackRecord <= 0
              ? `Record beaten by ${Math.abs(gapToTrackRecord).toFixed(2)}s`
              : `Gap: +${gapToTrackRecord.toFixed(2)}s to #01`}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>7-Day Circuit Volume</span>
            <span className="font-mono tabular-nums text-white font-semibold">
              {totalLapsWeek} Laps
            </span>
          </div>
          <button
            type="button"
            onClick={onStartCircuit}
            className="mt-2 w-full py-1.5 px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Drive New Lap</span>
          </button>
        </div>
      </div>

      {/* Main Recharts Area Trend Visualization Frame */}
      <div className="p-4 rounded-xl border border-white/10 bg-[#06080d]/90 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
              <span>7-Day Circuit Lap Time Progression (MM:SS.ss)</span>
              <span className="text-[11px] font-mono text-emerald-400 font-normal">
                · Lower is Faster
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Daily personal best lap times compared against the 00:41.45 Metropolis Track Record
            </p>
          </div>

          {/* Chart Legend */}
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              <span>Daily Best Lap</span>
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-4 border-t-2 border-dashed border-amber-400" />
              <span>Track Record (00:41.45)</span>
            </span>
          </div>
        </div>

        <div className="w-full h-[250px] pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={enrichedData}
              margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
            >
              <defs>
                <linearGradient id="lapTrendEmeraldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="rgba(255, 255, 255, 0.06)"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="dayLabel"
                stroke="#64748b"
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              />

              <YAxis
                domain={[yDomainMin, yDomainMax]}
                stroke="#64748b"
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                width={66}
                tickFormatter={(val: number) => formatLapTimePrecise(val)}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              />

              <Tooltip
                content={<TelemetryLapTooltip />}
                cursor={{
                  stroke: 'rgba(16, 185, 129, 0.4)',
                  strokeWidth: 1,
                  strokeDasharray: '4 4',
                }}
              />

              <ReferenceLine
                y={RIVAL_TRACK_RECORD_SEC}
                stroke="#f59e0b"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={{
                  value: 'TRACK RECORD 00:41.45',
                  position: 'insideTopRight',
                  fill: '#fcd34d',
                  fontSize: 10,
                  fontFamily: 'monospace',
                }}
              />

              <Area
                type="monotone"
                dataKey="bestLapSec"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#lapTrendEmeraldGrad)"
                isAnimationActive={true}
                animationDuration={350}
                dot={(props: {
                  cx?: number;
                  cy?: number;
                  index?: number;
                  payload?: EnrichedChartPoint;
                }) => {
                  const { cx, cy, index, payload } = props;
                  if (typeof cx !== 'number' || typeof cy !== 'number') return <g key={index} />;
                  const isToday = payload?.dayLabel === 'Today';
                  return (
                    <circle
                      key={`dot-${ payload?.dateKey || index }`}
                      cx={cx}
                      cy={cy}
                      r={isToday ? 5.5 : 4}
                      fill={isToday ? '#34d399' : '#090c12'}
                      stroke="#10b981"
                      strokeWidth={isToday ? 2.5 : 2}
                    />
                  );
                }}
                activeDot={{
                  r: 6.5,
                  fill: '#34d399',
                  stroke: '#ffffff',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 7-Day Daily Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
        {enrichedData.map((day, idx) => {
          const isToday = day.dayLabel === 'Today';
          return (
            <div
              key={day.dateKey}
              style={{ animationDelay: `${Math.min(idx * 18, 120)}ms` }}
              className={`p-2.5 rounded-xl border font-mono tabular-nums transition-all animate-lb-row-slide ${
                isToday
                  ? 'bg-emerald-500/[0.12] border-emerald-400/50 shadow-[0_0_16px_-4px_rgba(16,185,129,0.3)]'
                  : 'bg-white/[0.02] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className={isToday ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                  {day.dayLabel}
                </span>
                <span>{day.shortDate}</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-white mt-1">
                {formatLapTimePrecise(day.bestLapSec)}
              </div>
              <div className="text-[10px] mt-0.5 flex items-center justify-between">
                {day.prevDeltaSec !== null ? (
                  <span
                    className={
                      day.prevDeltaSec <= 0 ? 'text-emerald-400' : 'text-amber-300'
                    }
                  >
                    {day.prevDeltaSec <= 0
                      ? `${day.prevDeltaSec.toFixed(2)}s`
                      : `+${day.prevDeltaSec.toFixed(2)}s`}
                  </span>
                ) : (
                  <span className="text-slate-500">Baseline</span>
                )}
                <span className="text-slate-400">{day.lapsCompleted}L</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
