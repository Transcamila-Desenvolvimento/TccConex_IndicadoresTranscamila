import React from 'react';

const formatPercentPlain = (value: number, digits = 2) =>
  `${Math.abs(value).toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;

export function CardIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="meta-fat-ref-icon" aria-hidden="true">
      {children}
    </span>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span className="meta-fat-ref-info-wrap">
      <button type="button" className="meta-fat-ref-info" aria-label="Mais informações">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="6.15" stroke="currentColor" strokeWidth="1.15" />
          <path d="M8 7.15V11" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
          <circle cx="8" cy="5.15" r="0.7" fill="currentColor" />
        </svg>
      </button>
      <span className="meta-fat-ref-tip" role="tooltip">{text}</span>
    </span>
  );
}

export function DeltaBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return null;
  const up = value >= 0;
  return (
    <span className={`meta-fat-ref-delta ${up ? 'is-up' : 'is-down'}`}>
      {formatPercentPlain(value)}
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        {up ? (
          <path d="M3.2 8.8 8.8 3.2M5.2 3.2h3.6v3.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M3.2 3.2 8.8 8.8M5.2 8.8h3.6V5.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  );
}
