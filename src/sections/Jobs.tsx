import { useState, type ComponentType } from 'react';
import {
  BadgeDollarSign,
  Bus,
  Car,
  Crosshair,
  Fish,
  HeartPulse,
  KeyRound,
  Package,
  Shield,
  Wrench,
  type LucideProps,
} from 'lucide-react';
import { JOBS, type Job, type JobCategory } from '../data/content';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const JOB_ICONS: Record<Job['icon'], ComponentType<LucideProps>> = {
  Car,
  Bus,
  Package,
  Wrench,
  Fish,
  HeartPulse,
  Shield,
  Crosshair,
  KeyRound,
  BadgeDollarSign,
};

const CATEGORIES: ('All' | JobCategory)[] = ['All', 'Legal', 'Emergency', 'Illegal'];

const CAT_CLASS: Record<JobCategory, string> = {
  Legal: 'legal',
  Emergency: 'emergency',
  Illegal: 'illegal',
};

export function Jobs({ onApplyJob }: { onApplyJob: (jobTitle: string) => void }) {
  const [category, setCategory] = useState<'All' | JobCategory>('All');
  const [selectedId, setSelectedId] = useState(JOBS[0].id);

  const filtered = JOBS.filter((j) => category === 'All' || j.category === category);
  const job = filtered.find((j) => j.id === selectedId) ?? filtered[0];
  const Icon = JOB_ICONS[job.icon];
  const jobIndex = JOBS.findIndex((j) => j.id === job.id) + 1;

  const pickCategory = (cat: 'All' | JobCategory) => {
    setCategory(cat);
    const next = JOBS.filter((j) => cat === 'All' || j.category === cat);
    if (!next.some((j) => j.id === selectedId) && next[0]) setSelectedId(next[0].id);
  };

  return (
    <section id="jobs" className="section jobs">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="CAREERS"
            title={
              <>
                PICK YOUR <span className="txt-red">HUSTLE.</span>
              </>
            }
            lead="Honest work, emergency service or outright crime — every path pays, every path has risk. Choose what kind of Colombo citizen you want to be, then bring it to the whitelist."
            right={
              <div className="jobs-legend">
                <span className="job-cat job-cat--legal">Legal</span>
                <span className="job-cat job-cat--emergency">Emergency</span>
                <span className="job-cat job-cat--illegal">Illegal</span>
              </div>
            }
          />
        </Reveal>

        <div className="jobs-layout">
          <Reveal className="jobs-side">
            <div className="jobs-filters" role="group" aria-label="Filter jobs by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`jobs-filter ${category === cat ? 'is-active' : ''}`}
                  aria-pressed={category === cat}
                  onClick={() => pickCategory(cat)}
                >
                  {cat}
                  <span className="jobs-filter__count">
                    {cat === 'All' ? JOBS.length : JOBS.filter((j) => j.category === cat).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="jobs-list" role="list">
              {filtered.map((j) => {
                const RowIcon = JOB_ICONS[j.icon];
                const active = j.id === job.id;
                return (
                  <button
                    key={j.id}
                    type="button"
                    role="listitem"
                    className={`job-row job-row--${CAT_CLASS[j.category]} ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setSelectedId(j.id)}
                  >
                    <span className="job-row__icon">
                      <RowIcon size={20} aria-hidden="true" />
                    </span>
                    <span className="job-row__main">
                      <span className="job-row__title">{j.title}</span>
                      <span className="job-row__meta">
                        <span className={`job-cat job-cat--${CAT_CLASS[j.category]}`}>{j.category}</span>
                        <span className="job-row__pay">{j.pay.split(' / ')[0]}</span>
                      </span>
                    </span>
                    <span className="job-row__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <article className={`job-detail job-detail--${CAT_CLASS[job.category]}`} key={job.id} aria-live="polite">
              <div className="job-detail__top">
                <span className="job-detail__icon">
                  <Icon size={34} aria-hidden="true" />
                </span>
                <div className="job-detail__heading">
                  <p className="pixel-tag">
                    JOB FILE {String(jobIndex).padStart(2, '0')} / {String(JOBS.length).padStart(2, '0')}
                  </p>
                  <h3 className="job-detail__title">{job.title}</h3>
                  <div className="job-detail__chips">
                    <span className={`job-cat job-cat--${CAT_CLASS[job.category]}`}>{job.category}</span>
                    <span className="job-chip">{job.level}</span>
                    <span className="job-chip">Risk {job.risk}/5</span>
                  </div>
                </div>
              </div>

              <p className="job-detail__tagline">“{job.tagline}”</p>
              <p className="job-detail__desc">{job.desc}</p>

              <div className="job-detail__cols">
                <div>
                  <h4 className="job-detail__label">What you’ll do</h4>
                  <ul className="job-detail__duties">
                    {job.duties.map((duty) => (
                      <li key={duty}>
                        <PixelIcon name="diamond" size={13} />
                        {duty}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="job-detail__side">
                  <div className="job-pay">
                    <span className="job-detail__label">Payout</span>
                    <b>{job.pay}</b>
                  </div>
                  <div className="job-pay job-pay--perk">
                    <span className="job-detail__label">Perk</span>
                    <span>{job.perk}</span>
                  </div>
                  <div className="job-risk" aria-label={`Risk level ${job.risk} out of 5`}>
                    <span className="job-detail__label">Risk</span>
                    <div className="risk-bars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i key={n} className={n <= job.risk ? 'is-on' : ''} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="job-detail__foot">
                <PixelButton onClick={() => onApplyJob(job.title)}>Apply with this job</PixelButton>
                <span className="job-detail__hint">Prefills your whitelist application</span>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
