import { db } from '../db';
import { AuditLog, AuditFilter, CreateAuditInput } from './audit.types';
import { SortInput } from '../utils/pagination';
import { randomUUID } from 'crypto';

const SORTABLE = ['createdAt', 'action', 'entityType'];

export const auditRepository = {
  create(input: CreateAuditInput): void {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO audit_logs
        (id, actorUserId, actorEmail, actorRole, entityType, entityId, action,
         beforeState, afterState, outcome, requestId, operationName, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      randomUUID(),
      input.actorId    != null ? String(input.actorId) : null,
      input.actorEmail ?? null,
      input.actorRole  ?? null,
      input.entityType ?? null,
      input.entityId   ?? null,
      input.action,
      input.beforeState ? JSON.stringify(input.beforeState) : null,
      input.afterState  ? JSON.stringify(input.afterState)  : (input.metadata ? JSON.stringify(input.metadata) : null),
      input.outcome ?? 'SUCCESS',
      input.requestId     ?? null,
      input.operationName ?? null,
      now,
    );
  },

  findAll(filter?: AuditFilter, sort?: SortInput, page = 1, pageSize = 50): { items: AuditLog[]; total: number } {
    const conditions: string[] = [];
    const params: unknown[]    = [];

    if (filter?.search) {
      conditions.push(`(action LIKE ? OR entityType LIKE ? OR actorEmail LIKE ? OR actorUserId LIKE ?)`);
      const like = `%${filter.search}%`;
      params.push(like, like, like, like);
    }
    if (filter?.action)     { conditions.push('action = ?');      params.push(filter.action); }
    if (filter?.actorId)    { conditions.push('actorUserId = ?'); params.push(filter.actorId); }
    if (filter?.actorRole)  { conditions.push('actorRole = ?');   params.push(filter.actorRole); }
    if (filter?.entityType) { conditions.push('entityType = ?');  params.push(filter.entityType); }
    if (filter?.entityId)   { conditions.push('entityId = ?');    params.push(filter.entityId); }
    if (filter?.outcome)    { conditions.push('outcome = ?');     params.push(filter.outcome); }
    if (filter?.dateFrom)   { conditions.push('createdAt >= ?');  params.push(filter.dateFrom); }
    if (filter?.dateTo)     { conditions.push('createdAt <= ?');  params.push(filter.dateTo); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const field = sort?.field && SORTABLE.includes(sort.field) ? sort.field : 'createdAt';
    const dir   = sort?.direction === 'ASC' ? 'ASC' : 'DESC';

    const total  = (db.prepare(`SELECT COUNT(*) as c FROM audit_logs ${where}`).get(...params) as { c: number }).c;
    const offset = (page - 1) * pageSize;
    const items  = db.prepare(`SELECT * FROM audit_logs ${where} ORDER BY ${field} ${dir} LIMIT ? OFFSET ?`)
                     .all(...params, pageSize, offset) as AuditLog[];

    return { items, total };
  },

  findById(id: string): AuditLog | undefined {
    return db.prepare('SELECT * FROM audit_logs WHERE id = ?').get(id) as AuditLog | undefined;
  },

  summary() {
    const today = new Date().toISOString().slice(0, 10);
    const total    = (db.prepare(`SELECT COUNT(*) as c FROM audit_logs WHERE createdAt >= ?`).get(`${today}T00:00:00`) as { c: number }).c;
    const denied   = (db.prepare(`SELECT COUNT(*) as c FROM audit_logs WHERE outcome = 'DENIED'`).get() as { c: number }).c;
    const byAction = db.prepare(`SELECT action, COUNT(*) as count FROM audit_logs GROUP BY action ORDER BY count DESC LIMIT 10`).all() as { action: string; count: number }[];
    const byEntity = db.prepare(`SELECT entityType, COUNT(*) as count FROM audit_logs WHERE entityType IS NOT NULL GROUP BY entityType ORDER BY count DESC`).all() as { entityType: string; count: number }[];
    const byActor  = db.prepare(`SELECT actorEmail, COUNT(*) as count FROM audit_logs WHERE actorEmail IS NOT NULL GROUP BY actorEmail ORDER BY count DESC LIMIT 10`).all() as { actorEmail: string; count: number }[];
    const activityDay = db.prepare(`SELECT date(createdAt) as day, COUNT(*) as count FROM audit_logs GROUP BY day ORDER BY day DESC LIMIT 30`).all() as { day: string; count: number }[];
    return { total, denied, byAction, byEntity, byActor, activityDay };
  },
};
