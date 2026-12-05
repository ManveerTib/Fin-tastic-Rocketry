import { JOURNAL, type JournalEntry } from '../../data/journal';
import { EmptyState } from '../ui/Ui';
import { formatDate } from '../../utils/blog';

export function JournalSection({ entries = JOURNAL }: { entries?: JournalEntry[] }) {
  if (entries.length === 0) {
    return (
      <EmptyState title="No journal entries yet.">
        This chronological log will record design decisions, software development, model revisions, testing observations and
        challenges as they actually happen. Entries are added to <code>src/data/journal.ts</code>.
      </EmptyState>
    );
  }
  const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <ol className="journal" role="list">
      {sorted.map((e) => (
        <li key={e.date + e.title} className="journal__row">
          <span className="journal__date">{formatDate(e.date)}</span>
          <span className="journal__rev">{e.revision ?? '—'}</span>
          <div>
            <p className="eyebrow eyebrow--accent">{e.category.toUpperCase()}</p>
            <h3 className="journal__title">{e.title}</h3>
            <p className="muted">{e.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
