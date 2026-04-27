import DataLoader from 'dataloader';
import { db } from '../db';
import { Study } from '../modules/study/study.types';
import { Site } from '../modules/sites/site.types';
import { Examiner } from '../modules/examiners/examiner.types';

// ── Single-entity loaders ─────────────────────────────────────────────────────

export const createStudyLoader = () =>
  new DataLoader<string, Study | null>(async (ids) => {
    const ph = ids.map(() => '?').join(',');
    const rows = db.prepare(`SELECT * FROM studies WHERE id IN (${ph})`).all(...ids) as Study[];
    const map = new Map(rows.map(r => [String(r.id), r]));
    return ids.map(id => map.get(id) ?? null);
  });

export const createSiteLoader = () =>
  new DataLoader<string, Site | null>(async (ids) => {
    const ph = ids.map(() => '?').join(',');
    const rows = db.prepare(`SELECT * FROM sites WHERE id IN (${ph})`).all(...ids) as Site[];
    const map = new Map(rows.map(r => [r.id, r]));
    return ids.map(id => map.get(id) ?? null);
  });

export const createExaminerLoader = () =>
  new DataLoader<string, Examiner | null>(async (ids) => {
    const ph = ids.map(() => '?').join(',');
    const rows = db.prepare(`SELECT * FROM examiners WHERE id IN (${ph}) AND isActive = 1`).all(...ids) as Examiner[];
    const map = new Map(rows.map(r => [r.id, r]));
    return ids.map(id => map.get(id) ?? null);
  });

// ── Relationship loaders ──────────────────────────────────────────────────────

// Study → Sites (via study_sites junction)
export const createSitesByStudyLoader = () =>
  new DataLoader<string, Site[]>(async (studyIds) => {
    const ph = studyIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT s.*, ss.studyId as _studyId
      FROM study_sites ss
      JOIN sites s ON s.id = ss.siteId
      WHERE ss.studyId IN (${ph}) AND ss.assignmentStatus = 'ACTIVE'
    `).all(...studyIds) as (Site & { _studyId: string })[];
    const map = new Map<string, Site[]>();
    for (const row of rows) {
      if (!map.has(row._studyId)) map.set(row._studyId, []);
      map.get(row._studyId)!.push(row);
    }
    return studyIds.map(id => map.get(id) ?? []);
  });

// Site → Studies (via study_sites junction)
export const createStudiesBySiteLoader = () =>
  new DataLoader<string, Study[]>(async (siteIds) => {
    const ph = siteIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT st.*, ss.siteId as _siteId
      FROM study_sites ss
      JOIN studies st ON st.id = ss.studyId
      WHERE ss.siteId IN (${ph}) AND ss.assignmentStatus = 'ACTIVE'
    `).all(...siteIds) as (Study & { _siteId: string })[];
    const map = new Map<string, Study[]>();
    for (const row of rows) {
      if (!map.has(row._siteId)) map.set(row._siteId, []);
      map.get(row._siteId)!.push(row);
    }
    return siteIds.map(id => map.get(id) ?? []);
  });

// Site → Examiners (via site_examiners junction)
export const createExaminersBySiteLoader = () =>
  new DataLoader<string, Examiner[]>(async (siteIds) => {
    const ph = siteIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT e.*, se.siteId as _siteId
      FROM site_examiners se
      JOIN examiners e ON e.id = se.examinerId AND e.isActive = 1
      WHERE se.siteId IN (${ph}) AND se.assignmentStatus = 'ACTIVE'
    `).all(...siteIds) as (Examiner & { _siteId: string })[];
    const map = new Map<string, Examiner[]>();
    for (const row of rows) {
      if (!map.has(row._siteId)) map.set(row._siteId, []);
      map.get(row._siteId)!.push(row);
    }
    return siteIds.map(id => map.get(id) ?? []);
  });

// Study → Examiners (via study_sites → site_examiners → study_site_examiner_assignments)
export const createExaminersByStudyLoader = () =>
  new DataLoader<string, Examiner[]>(async (studyIds) => {
    const ph = studyIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT DISTINCT e.*, ss.studyId as _studyId
      FROM study_site_examiner_assignments ssea
      JOIN study_sites ss ON ss.id = ssea.studySiteId
      JOIN site_examiners se ON se.id = ssea.siteExaminerId
      JOIN examiners e ON e.id = se.examinerId AND e.isActive = 1
      WHERE ss.studyId IN (${ph}) AND ssea.assignmentStatus = 'ACTIVE'
    `).all(...studyIds) as (Examiner & { _studyId: string })[];
    const map = new Map<string, Examiner[]>();
    const seen = new Set<string>();
    for (const row of rows) {
      const key = `${row._studyId}:${row.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!map.has(row._studyId)) map.set(row._studyId, []);
      map.get(row._studyId)!.push(row);
    }
    return studyIds.map(id => map.get(id) ?? []);
  });

// Examiner → Sites (via site_examiners junction)
export const createSitesByExaminerLoader = () =>
  new DataLoader<string, Site[]>(async (examinerIds) => {
    const ph = examinerIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT s.*, se.examinerId as _examinerId
      FROM site_examiners se
      JOIN sites s ON s.id = se.siteId
      WHERE se.examinerId IN (${ph}) AND se.assignmentStatus = 'ACTIVE'
    `).all(...examinerIds) as (Site & { _examinerId: string })[];
    const map = new Map<string, Site[]>();
    for (const row of rows) {
      if (!map.has(row._examinerId)) map.set(row._examinerId, []);
      map.get(row._examinerId)!.push(row);
    }
    return examinerIds.map(id => map.get(id) ?? []);
  });

// Examiner → Studies (via site_examiners → study_sites → study_site_examiner_assignments)
export const createStudiesByExaminerLoader = () =>
  new DataLoader<string, Study[]>(async (examinerIds) => {
    const ph = examinerIds.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT DISTINCT st.*, se.examinerId as _examinerId
      FROM study_site_examiner_assignments ssea
      JOIN study_sites ss ON ss.id = ssea.studySiteId
      JOIN site_examiners se ON se.id = ssea.siteExaminerId
      JOIN studies st ON st.id = ss.studyId
      WHERE se.examinerId IN (${ph}) AND ssea.assignmentStatus = 'ACTIVE'
    `).all(...examinerIds) as (Study & { _examinerId: string })[];
    const map = new Map<string, Study[]>();
    const seen = new Set<string>();
    for (const row of rows) {
      const key = `${row._examinerId}:${String(row.id)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!map.has(row._examinerId)) map.set(row._examinerId, []);
      map.get(row._examinerId)!.push(row);
    }
    return examinerIds.map(id => map.get(id) ?? []);
  });

export const createLoaders = () => ({
  study:              createStudyLoader(),
  site:               createSiteLoader(),
  examiner:           createExaminerLoader(),
  sitesByStudy:       createSitesByStudyLoader(),
  studiesBySite:      createStudiesBySiteLoader(),
  examinersBySite:    createExaminersBySiteLoader(),
  examinersByStudy:   createExaminersByStudyLoader(),
  sitesByExaminer:    createSitesByExaminerLoader(),
  studiesByExaminer:  createStudiesByExaminerLoader(),
});

export type Loaders = ReturnType<typeof createLoaders>;
