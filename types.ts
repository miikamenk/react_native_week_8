export type Entry = {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
};

export type EntryDraft = Pick<Entry, 'title' | 'body'>;
