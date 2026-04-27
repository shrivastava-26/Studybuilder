import { db } from '../../db';
import { Site, SiteInput, SiteFilter } from './site.types';
import { SortInput } from '../../utils/pagination';
import { randomUUID } from 'crypto';

const SORTABLE = ['siteName', 'city', 'country', 'status'];
const NOW      = () => new Date().toISOString();

const findAll = (filter?: SiteFilter, sort?: SortInput): Site[] => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filter?.studyId) {
    conditions.push('s.id IN (SELECT siteId FROM study_sites WHERE studyId = ? AND assignmentStatus = \'ACTIVE\')');
    params.push(filter.studyId);
  }
  if (filter?.search) {
    conditions.push(`(s.siteName LIKE ? OR s.city LIKE ? OR s.country LIKE ?)`);
    const like = `%${filter.search}%`;
    params.push(like, like, like);
  }
  if (filter?.country) { conditions.push('s.country LIKE ?'); params.push(`%${filter.country}%`); }
  if (filter?.city)    { conditions.push('s.city LIKE ?');    params.push(`%${filter.city}%`); }
  if (filter?.status)  { conditions.push('s.status = ?');     params.push(filter.status); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const field = sort?.field && SORTABLE.includes(sort.field) ? sort.field : 'siteName';
  const dir   = sort?.direction === 'DESC' ? 'DESC' : 'ASC';

  return db.prepare(`SELECT s.* FROM sites s ${where} ORDER BY s.${field} ${dir}`).all(...params) as Site[];
};

const findById = (id: string): Site | undefined =>
  db.prepare('SELECT * FROM sites WHERE id = ?').get(id) as Site | undefined;

const create = (input: SiteInput, actorId?: string): Site => {
  const now = NOW();
  const id  = randomUUID();
  db.prepare(
    'INSERT INTO sites (id, siteName, city, country, status, createdAt, updatedAt, createdBy, updatedBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, input.siteName, input.city, input.country, input.status ?? 'Active', now, now, actorId ?? null, actorId ?? null);
  return findById(id)!;
};

const UPDATABLE = ['siteName', 'city', 'country', 'status'] as const;
type UpdatableKey = typeof UPDATABLE[number];

const update = (id: string, input: Partial<SiteInput>, actorId?: string): Site | undefined => {
  const entries = (Object.keys(input) as UpdatableKey[])
    .filter(k => UPDATABLE.includes(k) && input[k] !== undefined)
    .map(k => [k, input[k]] as [string, unknown]);

  if (!entries.length) return findById(id);
  const fields = [...entries.map(([k]) => `${k} = ?`), 'updatedAt = ?', 'updatedBy = ?'].join(', ');
  db.prepare(`UPDATE sites SET ${fields} WHERE id = ?`)
    .run(...entries.map(([, v]) => v), NOW(), actorId ?? null, id);
  return findById(id);
};

const remove = (id: string): boolean =>
  db.prepare('DELETE FROM sites WHERE id = ?').run(id).changes > 0;

export const siteRepository = { findAll, findById, create, update, remove };
