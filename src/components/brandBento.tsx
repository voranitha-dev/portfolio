import styled from '@emotion/styled';
import { motion, useInView } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { NATION_BRAND_PLATFORMS, type NationBrandPlatform } from '../data/portfolioData';
import { TRUEHITS } from '../data/truehits';
import { formatCompact } from '../utils/format';
import { invertLogoOnDark, noTransient } from '../styles/primitives';
import { color, font, mq, radius } from '../styles/theme';

/*
 * Bento grid of the Nation Group brands.
 * Desktop (4 columns): the largest brand as a wide tile, then one tile per brand
 * (12 cells, so every breakpoint fills complete rows). Brand colour only appears
 * where it refers to that brand: each sparkline and the hover glow.
 */

const BRANDS = NATION_BRAND_PLATFORMS; // ordered by traffic, largest first
const FEATURED_ID = BRANDS[0].id;

const dailyOf = (id: string) => TRUEHITS.daily?.brands[id];

/* ------------------------------------------------------------------ */
/* Styles                                                               */
/* ------------------------------------------------------------------ */

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  ${mq.md} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${mq.lg} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: minmax(196px, auto);
    gap: 14px;
  }
`;

const Cell = styled(motion.li, noTransient)<{ $wide?: boolean }>`
  grid-column: ${({ $wide }) => ($wide ? 'span 2' : 'auto')};
`;

const Tile = styled.a<{ $color: string }>`
  position: relative;
  height: 100%;
  min-height: 176px;
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 12px;
  padding: 18px;
  border-radius: ${radius.xl};
  background: ${color.bgElev};
  border: 1px solid ${color.line};
  overflow: hidden;
  isolation: isolate;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.35s ease;

  /* brand-colour glow that fades in on hover */
  &::after {
    content: '';
    position: absolute;
    z-index: -1;
    right: -40%;
    bottom: -60%;
    width: 120%;
    height: 120%;
    border-radius: 50%;
    background: ${({ $color }) => $color};
    opacity: 0;
    filter: blur(60px);
    transition: opacity 0.35s ease;
  }

  &:hover,
  &:focus-visible {
    transform: translateY(-4px);
    border-color: ${({ $color }) => `color-mix(in srgb, ${$color} 45%, var(--c-line))`};
    box-shadow: ${({ $color }) => `0 22px 44px -28px ${$color}`};
  }
  &:hover::after,
  &:focus-visible::after {
    opacity: 0.16;
  }
`;

const TileTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;

  ${invertLogoOnDark};

  img {
    min-width: 0;
    height: 40px;
    width: auto;
    max-width: min(150px, calc(100% - 28px));
    object-fit: contain;
    object-position: left center;
    border-radius: 8px;
  }
  svg {
    flex-shrink: 0;
    color: ${color.text3};
    transition: transform 0.25s ease, color 0.25s ease;
  }
  a:hover & svg {
    color: ${color.text};
    transform: translate(2px, -2px);
  }
`;

const TileName = styled.div`
  margin-top: -4px;

  small {
    font-family: ${font.mono};
    font-size: 11px;
    color: ${color.text3};
  }
`;

const TileFoot = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;

  b {
    font-family: ${font.display};
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: ${color.text};
  }
  span {
    font-size: 12px;
    color: ${color.text3};
  }
`;

const Rank = styled.span<{ $top: boolean }>`
  padding: 3px 8px;
  font-family: ${font.mono};
  font-size: 11px !important;
  font-weight: 600;
  border-radius: 999px;
  color: ${({ $top }) => ($top ? `${color.onAccent} !important` : `${color.text2} !important`)};
  background: ${({ $top }) => ($top ? color.accent : color.bgSoft)};
  white-space: nowrap;
`;

/* ------------------------------------------------------------------ */
/* Pieces                                                               */
/* ------------------------------------------------------------------ */

const SPARK_W = 200;
const SPARK_H = 40;

/** 6-month trend of average daily unique IPs, drawn in the brand colour. */
function Sparkline({ brand, start, delay }: { brand: NationBrandPlatform; start: boolean; delay: number }) {
  const path = useMemo(() => {
    const values = TRUEHITS.monthly.map((m) => m.brands[brand.id]?.avgDailyUip ?? 0);
    if (values.length < 2) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = Math.max(max - min, 1);
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * SPARK_W;
        const y = 4 + (1 - (v - min) / range) * (SPARK_H - 8);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [brand.id]);

  if (!path) return <span />;

  const clipId = `spark-${brand.id}`;
  return (
    <svg viewBox={`0 0 ${SPARK_W} ${SPARK_H}`} width="100%" height={SPARK_H} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {/* left-to-right reveal; pathLength dashes misalign once the SVG is stretched */}
        <clipPath id={clipId}>
          <motion.rect
            x="-4"
            y="-4"
            height={SPARK_H + 8}
            initial={{ width: 0 }}
            animate={start ? { width: SPARK_W + 8 } : undefined}
            transition={{ duration: 1.2, delay, ease: 'easeInOut' }}
          />
        </clipPath>
      </defs>
      <path
        d={path}
        clipPath={`url(#${clipId})`}
        fill="none"
        stroke={brand.themeColor}
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */

export function BrandBento() {
  const ref = useRef<HTMLUListElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <Grid ref={ref} aria-label={`Nation Group: ${BRANDS.length} news brands`}>
      {BRANDS.map((brand, i) => {
        const daily = dailyOf(brand.id);
        return (
          <Cell
            key={brand.id}
            $wide={brand.id === FEATURED_ID}
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.15 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tile href={brand.url} target="_blank" rel="noopener noreferrer" $color={brand.themeColor} title={brand.role}>
              <TileTop>
                <img
                  src={brand.logo}
                  alt={brand.name}
                  height="40"
                  loading="lazy"
                  className={brand.invertLogoOnDark ? 'invertOnDark' : undefined}
                />
                <ArrowUpRight size={18} aria-hidden="true" />
              </TileTop>
              <div style={{ display: 'grid', gap: 10, alignSelf: 'end' }}>
                <Sparkline brand={brand} start={inView} delay={0.5 + i * 0.06} />
                {daily && (
                  <TileFoot>
                    <span>
                      <b>{formatCompact(daily.dailyUipAll)}</b> /day
                    </span>
                    <Rank $top={daily.rankThailand <= 20}>#{daily.rankThailand} TH</Rank>
                  </TileFoot>
                )}
              </div>
              <TileName>
                <small>{brand.domain}</small>
              </TileName>
            </Tile>
          </Cell>
        );
      })}
    </Grid>
  );
}
