export const META_FAT_GREEN = '#009974';
export const META_FAT_GREEN_FILL = 'rgba(0, 153, 116, 0.12)';
export const META_FAT_COMPARE = '#c5d0da';
export const META_FAT_META = '#d5dbe3';
export const META_FAT_MUTED = '#8b97a3';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatMetaFatAxis(val: string | number): string {
  const n = Number(val);
  if (Math.abs(n) >= 1_000_000) {
    return `R$ ${(n / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}M`;
  }
  if (Math.abs(n) >= 1_000) {
    return `R$ ${(n / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}K`;
  }
  return formatCurrency(n);
}

export const metaFatTooltip = {
  backgroundColor: '#ffffff',
  titleColor: '#2f3137',
  bodyColor: '#5c6770',
  borderColor: '#e7eaee',
  borderWidth: 1,
  padding: 10,
  cornerRadius: 8,
  boxPadding: 4,
  boxWidth: 8,
  boxHeight: 8,
  usePointStyle: true,
  titleFont: { size: 12, weight: 600 as const, family: 'inherit' },
  bodyFont: { size: 12, family: 'inherit' },
  callbacks: {
    label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) =>
      `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0)}`,
  },
};

export const metaFatLegend = {
  position: 'top' as const,
  align: 'center' as const,
  labels: {
    usePointStyle: true,
    pointStyle: 'rectRounded' as const,
    boxWidth: 8,
    boxHeight: 8,
    padding: 16,
    color: '#66717c',
    font: { size: 12, weight: 500 as const, family: 'inherit' },
  },
};

export const metaFatScales = {
  x: {
    grid: { display: false },
    border: { display: false },
    ticks: { color: '#8b97a3', font: { size: 11, family: 'inherit' } },
  },
  y: {
    border: { display: false },
    grid: { color: '#eef1f4', drawTicks: false },
    ticks: {
      color: '#8b97a3',
      padding: 8,
      font: { size: 11, family: 'inherit' },
      callback: formatMetaFatAxis,
    },
  },
};

export const metaFatBar = {
  borderRadius: 6,
  maxBarThickness: 22,
  categoryPercentage: 0.72,
  barPercentage: 0.86,
};
