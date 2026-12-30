import type { ReactNode } from 'react';

export function SectionHead({
  tag,
  title,
  lead,
  right,
  center = false,
}: {
  tag: string;
  title: ReactNode;
  lead?: ReactNode;
  right?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`sec-head ${center ? 'sec-head--center' : ''}`}>
      <div className="sec-head__main">
        <p className="sec-head__tag">
          <span className="pixel-tag">{tag}</span>
        </p>
        <h2 className="sec-head__title">{title}</h2>
        {lead && <p className="sec-head__lead">{lead}</p>}
      </div>
      {right && <div className="sec-head__aside">{right}</div>}
    </div>
  );
}
