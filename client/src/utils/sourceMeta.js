export const SOURCE_STYLES = {
  techcrunch: {
    short: 'TC',
    label: 'TechCrunch',
    dotClass: 'bg-[#4F5D4E]',
  },
  'the-verge': {
    short: 'TV',
    label: 'The Verge',
    dotClass: 'bg-[#E4573D]',
  },
  wired: {
    short: 'WR',
    label: 'WIRED',
    dotClass: 'bg-[#191919]',
  },
};

export function getSourceStyle(sourceId) {
  return (
    SOURCE_STYLES[sourceId] || {
      short: 'TP',
      label: 'TechPulse',
      dotClass: 'bg-[#77736C]',
    }
  );
}
