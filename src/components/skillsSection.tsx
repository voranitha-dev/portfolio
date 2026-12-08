import styled from '@emotion/styled';
import { motion, useInView } from 'motion/react';
import { Check } from 'lucide-react';
import { useRef, useState } from 'react';
import { SKILL_GROUPS } from '../data/portfolioData';
import {
  Card,
  Container,
  Eyebrow,
  MonoLabel,
  Section,
  SectionHeader,
  SectionLead,
} from '../styles/primitives';
import { color, font, gradient, mq, radius } from '../styles/theme';
import { Reveal } from './reveal';
import { SectionHeading } from './sectionHeading';

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = 128;

const point = (index: number, total: number, value: number) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: CENTER + Math.cos(angle) * RADIUS * value,
    y: CENTER + Math.sin(angle) * RADIUS * value,
  };
};

/*
 * Tabs span the full width above; below them the radar card and the detail card
 * share one row, so on desktop both boxes start and end at the same height.
 */
const Layout = styled.div`
  display: grid;
  gap: 20px;

  ${mq.lg} {
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    gap: 24px;
    align-items: stretch;
  }
`;

const RadarCol = styled.div`
  display: grid;

  > div {
    display: grid;
  }
`;

const RadarCard = styled(Card)`
  height: 100%;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 8px;
  padding: 20px 16px;
  background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--c-accent) 9%, var(--c-bg-elev)), var(--c-bg-elev) 70%);

  svg {
    width: 100%;
    max-width: 420px;
    overflow: visible;
  }
`;

const AxisLabel = styled.button<{ $active: boolean }>`
  font-family: ${font.display};
  font-size: 13px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 8px;
  white-space: nowrap;
  color: ${({ $active }) => ($active ? color.onAccent : color.text2)};
  background: ${({ $active }) => ($active ? color.accent : color.bgElev)};
  border: 1px solid ${({ $active }) => ($active ? 'transparent' : color.line)};
  transition: all 0.2s ease;
`;

/* Full-width row above both cards; fits on one line on desktop, wraps on phones. */
const Tabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 8px 14px;
  font-size: 13.5px;
  white-space: nowrap;
  font-weight: 700;
  border-radius: ${radius.pill};
  color: ${({ $active }) => ($active ? color.onAccent : color.text2)};
  background: ${({ $active }) => ($active ? color.accent : color.bgElev)};
  border: 1px solid ${({ $active }) => ($active ? 'transparent' : color.line)};
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }
`;

const Detail = styled(Card)`
  height: 100%;
  padding: 22px;
  display: grid;
  gap: 16px;
  align-content: start;

  h3 {
    font-size: 22px;
    font-weight: 800;
  }
`;

const FocusBar = styled.div`
  display: grid;
  gap: 6px;
`;

const Track = styled.div`
  height: 8px;
  border-radius: 99px;
  background: ${color.bgSoft};
  overflow: hidden;
`;

const Capabilities = styled.ul`
  display: grid;
  gap: 8px;

  ${mq.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  li {
    display: grid;
    grid-template-columns: 20px minmax(0, 1fr);
    gap: 8px;
    font-size: 14px;
    line-height: 1.5;
    color: ${color.text2};
  }

  svg {
    margin-top: 2px;
    color: ${color.success};
  }
`;

const LogoGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 8px;
`;

const LogoItem = styled(motion.li)`
  display: grid;
  justify-items: center;
  gap: 8px;
  align-content: start;
  padding: 12px 6px 10px;
  text-align: center;
  border-radius: ${radius.md};
  background: ${color.bgSoft};
  border: 1px solid ${color.line};
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
  transition: border-color 0.2s ease, transform 0.25s ease;

  &:hover {
    border-color: ${color.accent};
    transform: translateY(-3px);
  }

  span.logo {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #fff;
    border: 1px solid ${color.line};
  }
  img {
    width: 26px;
    height: 26px;
    object-fit: contain;
  }
  span.mono {
    font-family: ${font.mono};
    font-size: 13px;
    font-weight: 700;
    color: ${color.accent};
  }
`;

export function SkillsSection() {
  const [activeId, setActiveId] = useState(SKILL_GROUPS[0].id);
  const radarRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(radarRef, { once: true, amount: 0.4 });
  const total = SKILL_GROUPS.length;

  const polygon = SKILL_GROUPS.map((g, i) => point(i, total, g.focus / 100))
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <Section id="skills" aria-labelledby="skillsTitle" $tone="elevated">
      <Container>
        <Reveal>
          <SectionHeader>
            <Eyebrow>05 · Skills</Eyebrow>
            <SectionHeading id="skillsTitle" text="The stack," highlight="grouped the way I use it" />
            <SectionLead>
              A snapshot of my core engineering focus. Click any node or category below to inspect the tools I use in
              production.
            </SectionLead>
          </SectionHeader>
        </Reveal>

        <Tabs role="tablist" aria-label="Skill areas">
          {SKILL_GROUPS.map((g) => (
            <Tab
              key={g.id}
              role="tab"
              aria-selected={g.id === activeId}
              aria-controls={`skill-panel-${g.id}`}
              $active={g.id === activeId}
              onClick={() => setActiveId(g.id)}
            >
              {g.title}
            </Tab>
          ))}
        </Tabs>

        <Layout>
          <RadarCol>
            <Reveal>
              <RadarCard ref={radarRef}>
              <svg viewBox={`-40 -10 ${SIZE + 80} ${SIZE + 20}`} role="img" aria-label="Radar chart of current focus by skill area">
                <defs>
                  <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--c-accent)" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="var(--c-violet)" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75, 1].map((ring) => (
                  <polygon
                    key={ring}
                    points={SKILL_GROUPS.map((_, i) => point(i, total, ring))
                      .map((p) => `${p.x},${p.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="var(--c-line)"
                    strokeDasharray={ring === 1 ? undefined : '3 5'}
                  />
                ))}
                {SKILL_GROUPS.map((g, i) => {
                  const end = point(i, total, 1);
                  return (
                    <line
                      key={g.id}
                      x1={CENTER}
                      y1={CENTER}
                      x2={end.x}
                      y2={end.y}
                      stroke={g.id === activeId ? 'var(--c-accent)' : 'var(--c-line)'}
                      strokeWidth={g.id === activeId ? 2 : 1}
                    />
                  );
                })}
                <motion.polygon
                  points={polygon}
                  fill="url(#radarFill)"
                  stroke="var(--c-accent)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={inView ? { scale: 1, opacity: 1 } : undefined}
                  transition={{ type: 'spring', stiffness: 70, damping: 14, delay: 0.2 }}
                />
                {SKILL_GROUPS.map((g, i) => {
                  const p = point(i, total, g.focus / 100);
                  const isActive = g.id === activeId;
                  return (
                    <motion.circle
                      key={g.id}
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 8 : 5}
                      fill={isActive ? 'var(--c-accent)' : 'var(--c-bg-elev)'}
                      stroke="var(--c-accent)"
                      strokeWidth="2.5"
                      initial={{ scale: 0 }}
                      animate={inView ? { scale: 1 } : undefined}
                      transition={{ delay: 0.7 + i * 0.1 }}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveId(g.id)}
                    />
                  );
                })}
                {SKILL_GROUPS.map((g, i) => {
                  const p = point(i, total, 1.22);
                  return (
                    <foreignObject key={g.id} x={p.x - 60} y={p.y - 16} width="120" height="32">
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <AxisLabel type="button" $active={g.id === activeId} onClick={() => setActiveId(g.id)}>
                          {g.shortTitle}
                        </AxisLabel>
                      </div>
                    </foreignObject>
                  );
                })}
              </svg>
              <MonoLabel>Share of Current Day-to-Day Work (Self-Assessed)</MonoLabel>
              </RadarCard>
            </Reveal>
          </RadarCol>

          {/* Every group is rendered in the same cell; only the active one is visible, so the
              card is always as tall as the longest group and nothing shifts when switching tabs. */}
          <div style={{ display: 'grid' }}>
            {SKILL_GROUPS.map((group) => {
              const isActive = group.id === activeId;
              return (
                <motion.div
                  key={group.id}
                  role="tabpanel"
                  id={`skill-panel-${group.id}`}
                  aria-hidden={!isActive}
                  style={{
                    gridArea: '1 / 1',
                    display: 'grid',
                    visibility: isActive ? 'visible' : 'hidden',
                    pointerEvents: isActive ? 'auto' : 'none',
                  }}
                  initial={false}
                  animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 8 }}
                  transition={{ duration: isActive ? 0.25 : 0 }}
                >
                  <Detail>
                    <div>
                      <h3>{group.title}</h3>
                      <p style={{ color: 'var(--c-text-2)' }}>{group.description}</p>
                    </div>
                    <FocusBar>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <MonoLabel>Current Focus</MonoLabel>
                        <MonoLabel>{group.focus}%</MonoLabel>
                      </div>
                      <Track>
                        <motion.div
                          style={{ height: '100%', borderRadius: 99, background: gradient.brand }}
                          initial={{ width: 0 }}
                          animate={{ width: isActive ? `${group.focus}%` : 0 }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </Track>
                    </FocusBar>
                    <Capabilities>
                      {group.capabilities.map((c) => (
                        <li key={c}>
                          <Check size={16} aria-hidden="true" />
                          {c}
                        </li>
                      ))}
                    </Capabilities>
                    <LogoGrid>
                      {group.skills.map((s) => (
                        <LogoItem key={s.name}>
                          <span className="logo">
                            {s.logo ? (
                              <img src={s.logo} alt="" width="26" height="26" loading="lazy" />
                            ) : (
                              <span className="mono" aria-hidden="true">
                                {s.name.slice(0, 2)}
                              </span>
                            )}
                          </span>
                          {s.name}
                        </LogoItem>
                      ))}
                    </LogoGrid>
                  </Detail>
                </motion.div>
              );
            })}
          </div>
        </Layout>
      </Container>
    </Section>
  );
}
