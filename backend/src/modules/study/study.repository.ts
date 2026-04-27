import { db } from '../../db';
import { Study, StudyInput, StudyFilter } from './study.types';
import { SortInput } from '../../utils/pagination';
import { randomUUID } from 'crypto';

const SORTABLE = ['studyName', 'sponsor', 'phase', 'startDate', 'endDate', 'status', 'protocolId'];
const NOW = () => new Date().toISOString();

const findAll = (filter?: StudyFilter, sort?: SortInput): Study[] => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filter?.search) {
    conditions.push(`(studyName LIKE ? OR sponsor LIKE ? OR protocolId LIKE ?)`);
    const like = `%${filter.search}%`;
    params.push(like, like, like);
  }
  if (filter?.status)  { conditions.push('status = ?');        params.push(filter.status); }
  if (filter?.phase)   { conditions.push('phase = ?');         params.push(filter.phase); }
  if (filter?.sponsor) { conditions.push('sponsor LIKE ?');    params.push(`%${filter.sponsor}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const field = sort?.field && SORTABLE.includes(sort.field) ? sort.field : 'studyName';
  const dir   = sort?.direction === 'DESC' ? 'DESC' : 'ASC';

  return db.prepare(`SELECT * FROM studies ${where} ORDER BY ${field} ${dir}`).all(...params) as Study[];
};

const findById = (id: string): Study | undefined =>
  db.prepare('SELECT * FROM studies WHERE id = ?').get(id) as Study | undefined;

const create = (input: StudyInput, actorId?: string): Study => {
  const now = NOW();
  const id  = randomUUID();
  db.prepare(
    'INSERT INTO studies (id, studyName, sponsor, phase, protocolId, startDate, endDate, status, createdAt, updatedAt, createdBy, updatedBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, input.studyName, input.sponsor, input.phase, input.protocolId, input.startDate, input.endDate, 'Planned', now, now, actorId ?? null, actorId ?? null);
  return findById(id)!;
};

const UPDATABLE = ['studyName', 'sponsor', 'phase', 'protocolId', 'startDate', 'endDate'] as const;
type UpdatableKey = typeof UPDATABLE[number];

const update = (id: string, input: Partial<StudyInput>, actorId?: string): Study | undefined => {
  const entries = (Object.keys(input) as UpdatableKey[])
    .filter(k => UPDATABLE.includes(k) && input[k] !== undefined)
    .map(k => [k, input[k]] as [string, unknown]);

  if (!entries.length) return findById(id);
  const fields = [...entries.map(([k]) => `${k} = ?`), 'updatedAt = ?', 'updatedBy = ?'].join(', ');
  db.prepare(`UPDATE studies SET ${fields} WHERE id = ?`)
    .run(...entries.map(([, v]) => v), NOW(), actorId ?? null, id);
  return findById(id);
};

/** System-driven: Planned → Active */
const activateStudy = (id: string): Study | undefined => {
  const now = NOW();
  db.prepare(
    `UPDATE studies SET status = 'Active', activatedAt = ?, updatedAt = ? WHERE id = ? AND status = 'Planned'`
  ).run(now, now, id);
  return findById(id);
};

/** System-driven: Active → Completed */
const completeStudy = (id: string): Study | undefined => {
  const now = NOW();
  db.prepare(
    `UPDATE studies SET status = 'Completed', completedAt = ?, updatedAt = ? WHERE id = ? AND status = 'Active'`
  ).run(now, now, id);
  return findById(id);
};

/** Returns all Active studies whose endDate has passed (for the cron job). */
const findActiveStudiesPastEndDate = (): Study[] =>
  db.prepare(
    `SELECT * FROM studies WHERE status = 'Active' AND endDate <= ?`
  ).all(new Date().toISOString().slice(0, 10)) as Study[];

const remove = (id: string): boolean =>
  db.prepare('DELETE FROM studies WHERE id = ?').run(id).changes > 0;

export const studyRepository = {
  findAll, findById, create, update,
  activateStudy, completeStudy, findActiveStudiesPastEndDate,
  remove,
};
