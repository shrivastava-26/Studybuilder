import { db } from '../../db';
import { Study } from '../study/study.types';
import { Site } from '../sites/site.types';
import { Examiner } from '../examiners/examiner.types';

const escapeLike = (s: string) => s.replace(/[\\%_]/g, '\\$&');

export interface SearchFilters {
  studyStatus?:  string;
  studyPhase?:   string;
  siteCountry?:  string;
  examinerRole?: string;
}

export interface SearchResult {
  studies:        Study[];
  sites:          Site[];
  examiners:      Examiner[];
  totalStudies:   number;
  totalSites:     number;
  totalExaminers: number;
}

export const searchService = {
  search(query: string, filters?: SearchFilters): SearchResult {
    const safe = escapeLike(query.trim().slice(0, 200));
    const like = `%${safe}%`;

    // ── Studies ────────────────────────────────────────────────────────────
    const studyConds: string[] = ['(studyName LIKE ? OR sponsor LIKE ? OR protocolId LIKE ? OR phase LIKE ?)'];
    const studyParams: unknown[] = [like, like, like, like];

    if (filters?.studyStatus) { studyConds.push('status = ?'); studyParams.push(filters.studyStatus); }
    if (filters?.studyPhase)  { studyConds.push('phase = ?');  studyParams.push(filters.studyPhase); }

    const studyWhere = `WHERE ${studyConds.join(' AND ')}`;
    const totalStudies = (db.prepare(`SELECT COUNT(*) as c FROM studies ${studyWhere}`).get(...studyParams) as { c: number }).c;
    const studies = db.prepare(`SELECT * FROM studies ${studyWhere} ORDER BY studyName LIMIT 20`).all(...studyParams) as Study[];

    // ── Sites ─────────────────────────────────────────────────────────────
    const siteConds: string[] = ['(siteName LIKE ? OR city LIKE ? OR country LIKE ?)'];
    const siteParams: unknown[] = [like, like, like];

    if (filters?.siteCountry) { siteConds.push('country LIKE ?'); siteParams.push(`%${escapeLike(filters.siteCountry)}%`); }

    const siteWhere = `WHERE ${siteConds.join(' AND ')}`;
    const totalSites = (db.prepare(`SELECT COUNT(*) as c FROM sites ${siteWhere}`).get(...siteParams) as { c: number }).c;
    const sites = db.prepare(`SELECT * FROM sites ${siteWhere} ORDER BY siteName LIMIT 20`).all(...siteParams) as Site[];

    // ── Examiners ─────────────────────────────────────────────────────────
    const examConds: string[] = ['isActive = 1', '(fullName LIKE ? OR role LIKE ?)'];
    const examParams: unknown[] = [like, like];

    if (filters?.examinerRole) { examConds.push('role = ?'); examParams.push(filters.examinerRole); }

    const examWhere = `WHERE ${examConds.join(' AND ')}`;
    const totalExaminers = (db.prepare(`SELECT COUNT(*) as c FROM examiners ${examWhere}`).get(...examParams) as { c: number }).c;
    const examiners = db.prepare(`SELECT * FROM examiners ${examWhere} ORDER BY fullName LIMIT 20`).all(...examParams) as Examiner[];

    return { studies, sites, examiners, totalStudies, totalSites, totalExaminers };
  },
};
