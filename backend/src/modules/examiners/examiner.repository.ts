import { db } from '../../db';
import { Examiner, ExaminerInput, ExaminerFilter } from './examiner.types';
import { SortInput } from '../../utils/pagination';
import { randomUUID } from 'crypto';

const SORTABLE = ['fullName', 'role'];
const NOW      = () => new Date().toISOString();

const findAll = (filter?: ExaminerFilter, sort?: SortInput): Examiner[] => {
  const conditions: string[] = ['e.isActive = 1'];
  const params: unknown[] = [];
  let needsJoin = false;

  if (filter?.search) {
    conditions.push(`(e.fullName LIKE ? OR e.role LIKE ?)`);
    const like = `%${filter.search}%`;
    params.push(like, like);
  }
  if (filter?.role) { conditions.push('e.role = ?'); params.push(filter.role); }
  if (filter?.siteId) {
    conditions.push('se.siteId = ? AND se.assignmentStatus = ?');
    params.push(filter.siteId, 'ACTIVE');
    needsJoin = true;
  }
  if (filter?.studyId) {
    conditions.push(`EXISTS (
      SELECT 1 FROM study_site_examiner_assignments ssea
      JOIN study_sites ss ON ss.id = ssea.studySiteId
      JOIN site_examiners se2 ON se2.id = ssea.siteExaminerId
      WHERE se2.examinerId = e.id AND ss.studyId = ? AND ssea.assignmentStatus = 'ACTIVE'
    )`);
    params.push(filter.studyId);
  }

  const from  = needsJoin
    ? 'SELECT DISTINCT e.* FROM examiners e JOIN site_examiners se ON se.examinerId = e.id'
    : 'SELECT e.* FROM examiners e';
  const where = `WHERE ${conditions.join(' AND ')}`;
  const field = sort?.field && SORTABLE.includes(sort.field) ? `e.${sort.field}` : 'e.fullName';
  const dir   = sort?.direction === 'DESC' ? 'DESC' : 'ASC';

  return db.prepare(`${from} ${where} ORDER BY ${field} ${dir}`).all(...params) as Examiner[];
};

const findById = (id: string): Examiner | undefined =>
  db.prepare('SELECT * FROM examiners WHERE id = ? AND isActive = 1').get(id) as Examiner | undefined;

const create = (input: ExaminerInput, actorId?: string): Examiner => {
  const now = NOW();
  const id  = randomUUID();
  db.prepare(
    'INSERT INTO examiners (id, fullName, role, isActive, createdAt, updatedAt, createdBy, updatedBy) VALUES (?, ?, ?, 1, ?, ?, ?, ?)'
  ).run(id, input.fullName, input.role, now, now, actorId ?? null, actorId ?? null);
  return findById(id)!;
};

const update = (id: string, input: Partial<ExaminerInput>, actorId?: string): Examiner | undefined => {
  const sets: string[] = [];
  const params: unknown[] = [];

  if (input.fullName !== undefined) { sets.push('fullName = ?'); params.push(input.fullName); }
  if (input.role !== undefined)     { sets.push('role = ?');     params.push(input.role); }

  if (!sets.length) return findById(id);
  sets.push('updatedAt = ?', 'updatedBy = ?');
  params.push(NOW(), actorId ?? null, id);

  db.prepare(`UPDATE examiners SET ${sets.join(', ')} WHERE id = ? AND isActive = 1`).run(...params);
  return findById(id);
};

const remove = (id: string): boolean =>
  db.prepare('UPDATE examiners SET isActive = 0, updatedAt = ? WHERE id = ? AND isActive = 1')
    .run(NOW(), id).changes > 0;

export const examinerRepository = { findAll, findById, create, update, remove };
