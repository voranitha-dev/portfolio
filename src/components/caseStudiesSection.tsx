import styled from '@emotion/styled';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { CASE_STUDIES, type CaseStudy } from '../data/portfolioData';
import { Card, Chip, Container, Eyebrow, MonoLabel, noTransient, Section, SectionHeader, SectionLead } from '../styles/primitives';
import { color, font, gradient, mq, radius } from '../styles/theme';
import { Reveal } from './reveal';
import { SectionHeading } from './sectionHeading';

/*
 * Case studies: a project picker on top, one full-width story card below.
 * Every story is rendered in the same grid cell and only the active one is visible,
 * so the section is always as tall as the longest story and never jumps when switching.
 */

/* STAR letters stay for recruiters; the plain-English hint says what each block answers. */
const STAR_STEPS = [
  { key: 'situation', letter: 'S', label: 'Situation', hint: 'The Challenge' },
  { key: 'task', letter: 'T', label: 'Task', hint: 'My Role' },
  { key: 'actions', letter: 'A', label: 'Action', hint: 'What I Did' },
  { key: 'results', letter: 'R', label: 'Result', hint: 'The Impact' },
] as const;

/* ------------------------------------------------------------------ */
/* Picker                                                               */
/* ------------------------------------------------------------------ */

/* Swipeable row on phones, 2 columns on tablets, 3 on desktop. */
const Picker = styled.div`
  display: flex;
  gap: 10px;
  margin: 0 -20px 18px;
  padding: 4px 20px 8px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  ${mq.md} {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin: 0 0 18px;
    padding: 0;
    overflow: visible;
  }

  ${mq.lg} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const Pick = styled.button<{ $active: boolean }>`
  position: relative;
  flex: 0 0 78%;
  scroll-snap-align: start;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding: 14px;
  text-align: left;
  border-radius: ${radius.lg};
  border: 1px solid ${({ $active }) => ($active ? 'transparent' : color.line)};
  background: ${({ $active }) => ($active ? 'transparent' : color.bgElev)};
  isolation: isolate;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: ${({ $active }) => ($active ? 'transparent' : color.lineStrong)};
    transform: translateY(-2px);
  }

  ${mq.md} {
    flex: none;
  }
`;

const PickHighlight = styled(motion.span)`
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: ${color.bgElev};
  border: 1.5px solid ${color.accent};
  box-shadow: 0 16px 36px -22px ${color.glow};
`;

const PickIndex = styled.span<{ $active: boolean }>`
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  font-family: ${font.mono};
  font-size: 12.5px;
  font-weight: 700;
  color: ${({ $active }) => ($active ? color.onAccent : color.text3)};
  background: ${({ $active }) => ($active ? color.accent : color.bgSoft)};
  transition: color 0.2s ease, background-color 0.2s ease;
`;

const PickText = styled.span`
  display: grid;
  gap: 4px;
  min-width: 0;

  strong {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-family: ${font.display};
    font-size: 14.5px;
    font-weight: 700;
    line-height: 1.35;
    letter-spacing: -0.01em;
  }
`;

/* ------------------------------------------------------------------ */
/* Story card                                                           */
/* ------------------------------------------------------------------ */

const Stage = styled.div`
  display: grid;
`;

const Story = styled(motion.article, noTransient)<{ $active: boolean }>`
  grid-area: 1 / 1;
  visibility: ${({ $active }) => ($active ? 'visible' : 'hidden')};
  pointer-events: ${({ $active }) => ($active ? 'auto' : 'none')};
`;

const StoryCard = styled(Card)`
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr auto;
  overflow: hidden;
`;

const Head = styled.header`
  display: grid;
  gap: 18px;
  padding: 22px;
  border-bottom: 1px solid ${color.line};
  background: linear-gradient(160deg, color-mix(in srgb, var(--c-accent) 7%, var(--c-bg-elev)), var(--c-bg-elev) 55%);

  ${mq.lg} {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 28px;
    padding: 26px 28px;
  }

  h3 {
    margin-top: 6px;
    font-size: clamp(1.3rem, 1.1rem + 0.9vw, 1.75rem);
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: -0.025em;
  }
  p {
    margin-top: 8px;
    max-width: 62ch;
    color: ${color.text2};
  }
`;

/* Right-aligned on desktop, whether a story has two metrics or three. */
const Metrics = styled.ul`
  display: flex;
  gap: 8px;

  ${mq.lg} {
    justify-content: flex-end;
  }
`;

const Metric = styled.li`
  flex: 1 1 0;
  min-width: 0;
  padding: 12px 14px;

  ${mq.lg} {
    flex: 0 0 136px;
  }

  border-radius: ${radius.md};
  background: ${color.bgElev};
  border: 1px solid ${color.line};

  strong {
    display: block;
    font-family: ${font.display};
    font-size: 21px;
    font-weight: 800;
    letter-spacing: -0.03em;
    background: ${gradient.brand};
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  span {
    display: block;
    font-size: 12px;
    line-height: 1.35;
    color: ${color.text2};
  }
`;

/* 2×2 on tablet and up: Situation | Task on top, Action | Result below. */
const Star = styled.ol`
  display: grid;
  gap: 12px;
  padding: 20px 22px;

  ${mq.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${mq.lg} {
    padding: 24px 28px;
    gap: 14px;
  }
`;

const Step = styled.li<{ $result?: boolean }>`
  display: grid;
  align-content: start;
  gap: 10px;
  padding: 16px 18px;
  border-radius: ${radius.md};
  border: 1px solid
    ${({ $result }) => ($result ? `color-mix(in srgb, ${color.success} 35%, transparent)` : color.line)};
  background: ${({ $result }) => ($result ? `color-mix(in srgb, ${color.success} 7%, transparent)` : color.bg)};

  p,
  li {
    font-size: 14.5px;
    line-height: 1.6;
    color: ${color.text2};
  }

  ul {
    display: grid;
    gap: 7px;
  }

  ul li {
    position: relative;
    padding-left: 18px;
  }

  ul li::before {
    content: '';
    position: absolute;
    left: 2px;
    top: 0.72em;
    width: 7px;
    height: 7px;
    border-radius: 2px;
    background: ${({ $result }) => ($result ? color.success : color.accent)};
    transform: rotate(45deg);
  }
`;

const StepHead = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Letter = styled.span<{ $result?: boolean }>`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  font-family: ${font.display};
  font-size: 14px;
  font-weight: 800;
  color: ${({ $result }) => ($result ? '#fff' : color.onAccent)};
  background: ${({ $result }) => ($result ? color.success : color.accent)};
`;

const StepLabel = styled.p`
  display: grid;
  line-height: 1.2 !important;

  span {
    font-family: ${font.mono};
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: ${color.text3};
  }
  strong {
    font-family: ${font.display};
    font-size: 15.5px;
    font-weight: 700;
    color: ${color.text};
  }
`;

const Foot = styled.footer`
  display: grid;
  gap: 12px;
  padding: 16px 22px 20px;
  border-top: 1px solid ${color.line};

  ${mq.lg} {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 24px;
    padding: 18px 28px;
  }
`;

const Stack = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;

  a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 13.5px;
    font-weight: 600;
    color: ${color.accent};
    white-space: nowrap;
  }
  a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

/* ------------------------------------------------------------------ */

function StoryBody({ study }: { study: CaseStudy }) {
  const links = [
    ...(study.links ?? []),
    ...(study.previewImage ? [{ label: 'Screenshot', url: study.previewImage }] : []),
  ];

  return (
    <StoryCard>
      <Head>
        <div>
          <MonoLabel>
            {study.organization} · {study.period} · {study.categoryLabel}
          </MonoLabel>
          <h3 id={`case-${study.id}`}>{study.title}</h3>
          <p>{study.oneLiner}</p>
        </div>
        <Metrics>
          {study.metrics.map((m) => (
            <Metric key={m.label}>
              <strong>{m.value}</strong>
              <span>{m.label}</span>
            </Metric>
          ))}
        </Metrics>
      </Head>

      <Star>
        {STAR_STEPS.map((step) => {
          const value = study[step.key];
          const isResult = step.key === 'results';
          return (
            <Step key={step.key} $result={isResult}>
              <StepHead>
                <Letter $result={isResult} aria-hidden="true">
                  {step.letter}
                </Letter>
                <StepLabel>
                  <span>{step.label}</span>
                  <strong>{step.hint}</strong>
                </StepLabel>
              </StepHead>
              {Array.isArray(value) ? (
                <ul>
                  {value.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p>{value}</p>
              )}
            </Step>
          );
        })}
      </Star>

      <Foot>
        <Stack aria-label="Tech stack">
          {study.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </Stack>
        {links.length > 0 && (
          <Links>
            {links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </Links>
        )}
      </Foot>
    </StoryCard>
  );
}

export function CaseStudiesSection() {
  const [activeId, setActiveId] = useState(CASE_STUDIES[0].id);

  return (
    <Section id="case-studies" aria-labelledby="caseTitle" $tone="elevated">
      <Container>
        <Reveal>
          <SectionHeader>
            <Eyebrow>03 · Case Studies</Eyebrow>
            <SectionHeading id="caseTitle" text="Hard problems, shipped at scale," highlight="with results to show" />
            <SectionLead>
              Pick a project to see the challenge, my role, what I did, and the impact, laid out in the STAR format
              so each story takes under a minute to read.
            </SectionLead>
          </SectionHeader>
        </Reveal>

        <Picker role="tablist" aria-label="Case studies">
          {CASE_STUDIES.map((study, i) => {
            const isActive = study.id === activeId;
            return (
              <Pick
                key={study.id}
                type="button"
                role="tab"
                id={`case-tab-${study.id}`}
                aria-selected={isActive}
                aria-controls={`case-panel-${study.id}`}
                $active={isActive}
                onClick={() => setActiveId(study.id)}
              >
                {isActive && <PickHighlight layoutId="casePick" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                <PickIndex $active={isActive}>{String(i + 1).padStart(2, '0')}</PickIndex>
                <PickText>
                  <MonoLabel>{study.categoryLabel}</MonoLabel>
                  <strong>{study.title}</strong>
                </PickText>
              </Pick>
            );
          })}
        </Picker>

        <Stage>
          {CASE_STUDIES.map((study) => {
            const isActive = study.id === activeId;
            return (
              <Story
                key={study.id}
                id={`case-panel-${study.id}`}
                role="tabpanel"
                aria-labelledby={`case-tab-${study.id}`}
                aria-hidden={!isActive}
                $active={isActive}
                initial={false}
                animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 8 }}
                transition={{ duration: isActive ? 0.3 : 0 }}
              >
                <StoryBody study={study} />
              </Story>
            );
          })}
        </Stage>
      </Container>
    </Section>
  );
}
