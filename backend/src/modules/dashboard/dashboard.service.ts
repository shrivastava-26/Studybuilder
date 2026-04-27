import { db } from '../../db';

interface CountRow     { count: number }
interface StatusRow    { status: string; count: number }
interface PhaseRow     { phase: string; count: number }
interface CountryRow   { country: string; count: number }
interface RoleRow      { role: string; count: number }
interface StudySiteRow { studyName: string; siteCount: number }
interface StudyExamRow { studyName: string; examinerCount: number }
interface ActivityRow  { action: string; entityType: string | null; entityId: string | null; actorEmail: string | null; timestamp: string }

export const dashboardService = {
  getSummary() {
    const totalStudies     = (db.prepare("SELECT COUNT(*) as count FROM studies").get() as CountRow).count;
    const activeStudies    = (db.prepare("SELECT COUNT(*) as count FROM studies WHERE status = 'Active'").get() as CountRow).count;
    const completedStudies = (db.prepare("SELECT COUNT(*) as count FROM studies WHERE status = 'Completed'").get() as CountRow).count;
    const plannedStudies   = (db.prepare("SELECT COUNT(*) as count FROM studies WHERE status = 'Planned'").get() as CountRow).count;
    const totalSites       = (db.prepare("SELECT COUNT(*) as count FROM sites").get() as CountRow).count;
    const activeSites      = (db.prepare("SELECT COUNT(*) as count FROM sites WHERE status = 'Active'").get() as CountRow).count;
    const totalExaminers   = (db.prepare("SELECT COUNT(*) as count FROM examiners WHERE isActive = 1").get() as CountRow).count;

    const studiesByStatus = db.prepare(
      'SELECT status, COUNT(*) as count FROM studies GROUP BY status'
    ).all() as StatusRow[];

    const studiesByPhase = db.prepare(
      'SELECT phase, COUNT(*) as count FROM studies GROUP BY phase ORDER BY count DESC'
    ).all() as PhaseRow[];

    const sitesByCountry = db.prepare(
      'SELECT country, COUNT(*) as count FROM sites GROUP BY country ORDER BY count DESC'
    ).all() as CountryRow[];

    const examinersByRole = db.prepare(
      'SELECT role, COUNT(*) as count FROM examiners WHERE isActive = 1 GROUP BY role ORDER BY count DESC'
    ).all() as RoleRow[];

    const sitesPerStudy = (db.prepare(`
      SELECT st.studyName, COUNT(ss.siteId) as siteCount
      FROM studies st LEFT JOIN study_sites ss ON ss.studyId = st.id AND ss.assignmentStatus = 'ACTIVE'
      GROUP BY st.id ORDER BY siteCount DESC LIMIT 20
    `).all() as StudySiteRow[]).map(r => ({ study: r.studyName, count: r.siteCount }));

    const examinersPerStudy = (db.prepare(`
      SELECT st.studyName, COUNT(DISTINCT se.examinerId) as examinerCount
      FROM studies st
      LEFT JOIN study_sites ss ON ss.studyId = st.id AND ss.assignmentStatus = 'ACTIVE'
      LEFT JOIN study_site_examiner_assignments ssea ON ssea.studySiteId = ss.id AND ssea.assignmentStatus = 'ACTIVE'
      LEFT JOIN site_examiners se ON se.id = ssea.siteExaminerId
      GROUP BY st.id ORDER BY examinerCount DESC LIMIT 20
    `).all() as StudyExamRow[]).map(r => ({ study: r.studyName, count: r.examinerCount }));

    const studySiteDistribution = db.prepare(`
      SELECT siteCount, COUNT(*) as studyCount FROM (
        SELECT st.id, COUNT(ss.siteId) as siteCount
        FROM studies st LEFT JOIN study_sites ss ON ss.studyId = st.id AND ss.assignmentStatus = 'ACTIVE'
        GROUP BY st.id
      ) GROUP BY siteCount ORDER BY siteCount
    `).all() as { siteCount: number; studyCount: number }[];

    const recentActivity = db.prepare(`
      SELECT al.action, al.entityType, al.entityId, u.email as actorEmail, al.createdAt as timestamp
      FROM audit_logs al LEFT JOIN users u ON u.id = al.actorUserId
      ORDER BY al.createdAt DESC LIMIT 10
    `).all() as ActivityRow[];

    return {
      totalStudies, activeStudies, completedStudies, plannedStudies,
      totalSites, activeSites, totalExaminers,
      studiesByStatus, studiesByPhase, sitesByCountry, examinersByRole,
      sitesPerStudy, examinersPerStudy, studySiteDistribution, recentActivity,
    };
  },
};
