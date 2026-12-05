/**
 * DEVELOPMENT JOURNAL — dated entries about real design, software and testing work.
 * Leave empty until real entries exist.
 */
export type JournalCategory = 'Design' | 'Software' | 'Model' | 'Testing' | 'Challenge' | 'Competition';

export interface JournalEntry {
  date: string; // ISO
  revision?: string; // e.g. 'REV 01'
  category: JournalCategory;
  title: string;
  body: string;
}

export const JOURNAL: JournalEntry[] = [];
