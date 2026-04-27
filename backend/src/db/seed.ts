import db from './connection';
import { hashPassword } from '../utils/hash';
import { randomUUID } from 'crypto';

const uuid = () => randomUUID();

const USERS = [
  { email: 'admin@test.com',  password: 'password123', role: 'ADMIN'  },
  { email: 'viewer@test.com', password: 'password123', role: 'VIEWER' },
];

const STUDIES = [
  { studyName: 'Cardiovascular Risk Reduction Trial', sponsor: 'AstraZeneca',    phase: 'Phase III', protocolId: 'STUDY-001', startDate: '2023-01-10', endDate: '2025-01-10', status: 'Active'    },
  { studyName: 'Diabetes Prevention Program',         sponsor: 'Novo Nordisk',   phase: 'Phase II',  protocolId: 'STUDY-002', startDate: '2022-06-01', endDate: '2024-06-01', status: 'Completed' },
  { studyName: 'Oncology Phase II - Lung',            sponsor: 'Pfizer',         phase: 'Phase II',  protocolId: 'STUDY-003', startDate: '2023-03-15', endDate: '2025-03-15', status: 'Active'    },
  { studyName: 'Pediatric Asthma Management',         sponsor: 'GSK',            phase: 'Phase IV',  protocolId: 'STUDY-004', startDate: '2024-01-01', endDate: '2026-01-01', status: 'Planned'   },
  { studyName: 'Alzheimer Early Intervention',        sponsor: 'Biogen',         phase: 'Phase III', protocolId: 'STUDY-005', startDate: '2023-07-20', endDate: '2026-07-20', status: 'Active'    },
  { studyName: 'Hypertension Control Study',          sponsor: 'Novartis',       phase: 'Phase III', protocolId: 'STUDY-006', startDate: '2022-11-01', endDate: '2024-11-01', status: 'Completed' },
  { studyName: 'COVID-19 Long Haul Symptoms',         sponsor: 'Moderna',        phase: 'Phase II',  protocolId: 'STUDY-007', startDate: '2023-05-01', endDate: '2025-05-01', status: 'Active'    },
  { studyName: 'Rheumatoid Arthritis Biologics',      sponsor: 'AbbVie',         phase: 'Phase IV',  protocolId: 'STUDY-008', startDate: '2021-09-01', endDate: '2023-09-01', status: 'Completed' },
  { studyName: 'Obesity Pharmacotherapy Trial',       sponsor: 'Eli Lilly',      phase: 'Phase III', protocolId: 'STUDY-009', startDate: '2024-02-01', endDate: '2026-02-01', status: 'Planned'   },
  { studyName: 'Chronic Kidney Disease Progression',  sponsor: 'Boehringer',     phase: 'Phase III', protocolId: 'STUDY-010', startDate: '2023-08-15', endDate: '2025-08-15', status: 'Active'    },
];

const SITES = [
  { siteName: 'Boston Medical Center',     city: 'Boston',    country: 'USA'         },
  { siteName: 'Toronto General Hospital',  city: 'Toronto',   country: 'Canada'      },
  { siteName: 'Berlin Charité',            city: 'Berlin',    country: 'Germany'     },
  { siteName: 'Paris Cochin Hospital',     city: 'Paris',     country: 'France'      },
  { siteName: 'Sydney Royal Infirmary',    city: 'Sydney',    country: 'Australia'   },
  { siteName: 'Tokyo Medical University',  city: 'Tokyo',     country: 'Japan'       },
  { siteName: 'São Paulo Heart Institute', city: 'São Paulo', country: 'Brazil'      },
  { siteName: "London King's College",     city: 'London',    country: 'UK'          },
  { siteName: 'Mumbai Tata Memorial',      city: 'Mumbai',    country: 'India'       },
  { siteName: 'Chicago Northwestern',      city: 'Chicago',   country: 'USA'         },
  { siteName: 'Amsterdam UMC',             city: 'Amsterdam', country: 'Netherlands' },
  { siteName: 'Seoul National University', city: 'Seoul',     country: 'South Korea' },
];

const EXAMINER_NAMES = [
  'Alice Smith', 'Bob Johnson', 'Carol Williams', 'David Brown', 'Eva Jones',
  'Frank Garcia', 'Grace Miller', 'Henry Davis', 'Iris Wilson', 'James Moore',
  'Karen Taylor', 'Leo Anderson', 'Maria Thomas', 'Nathan Jackson', 'Olivia White',
  'Paul Harris', 'Quinn Martin', 'Rachel Lee', 'Sam Clark', 'Tina Lewis',
];

const EXAMINER_ROLES = ['Principal Investigator', 'Sub-Investigator'];

const seedUsers = () => {
  if (db.prepare('SELECT id FROM users LIMIT 1').get()) return;
  const insert = db.prepare('INSERT INTO users (id, email, passwordHash, role, isActive) VALUES (?, ?, ?, ?, 1)');
  db.transaction(() => {
    USERS.forEach(({ email, password, role }) => insert.run(uuid(), email, hashPassword(password), role));
  })();
};

const seedStudies = () => {
  if (db.prepare('SELECT id FROM studies LIMIT 1').get()) return;
  const insert = db.prepare(
    'INSERT INTO studies (id, studyName, sponsor, phase, protocolId, startDate, endDate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  db.transaction(() => {
    STUDIES.forEach(s => insert.run(uuid(), s.studyName, s.sponsor, s.phase, s.protocolId, s.startDate, s.endDate, s.status));
  })();
};

const seedSites = () => {
  if (db.prepare('SELECT id FROM sites LIMIT 1').get()) return;
  const insert = db.prepare('INSERT INTO sites (id, siteName, city, country, status) VALUES (?, ?, ?, ?, ?)');
  db.transaction(() => {
    SITES.forEach(s => insert.run(uuid(), s.siteName, s.city, s.country, 'Active'));
  })();
};

const seedExaminers = () => {
  if (db.prepare('SELECT id FROM examiners LIMIT 1').get()) return;
  const insert = db.prepare('INSERT INTO examiners (id, fullName, role, isActive) VALUES (?, ?, ?, 1)');
  db.transaction(() => {
    EXAMINER_NAMES.forEach((name, i) => {
      const role = EXAMINER_ROLES[i % EXAMINER_ROLES.length];
      insert.run(uuid(), name, role);
    });
  })();
};

const seedRelationships = () => {
  if (db.prepare('SELECT id FROM study_sites LIMIT 1').get()) return;

  const studies   = db.prepare('SELECT id FROM studies').all()   as { id: string }[];
  const sites     = db.prepare('SELECT id FROM sites').all()     as { id: string }[];
  const examiners = db.prepare('SELECT id FROM examiners').all() as { id: string }[];

  const insertSS = db.prepare(
    'INSERT OR IGNORE INTO study_sites (id, studyId, siteId, assignmentStatus, activeFrom) VALUES (?, ?, ?, ?, ?)'
  );
  const insertSE = db.prepare(
    'INSERT OR IGNORE INTO site_examiners (id, siteId, examinerId, assignmentStatus, isPrimaryAtSite, activeFrom) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertSSEA = db.prepare(
    'INSERT OR IGNORE INTO study_site_examiner_assignments (id, studySiteId, siteExaminerId, assignmentStatus, isPrimaryForStudySite, activeFrom) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const now = new Date().toISOString();

  db.transaction(() => {
    // Each study gets 2-3 sites
    studies.forEach((study, si) => {
      const siteCount = 2 + (si % 2);
      for (let s = 0; s < siteCount && s < sites.length; s++) {
        const site = sites[(si * 2 + s) % sites.length];
        const ssId = uuid();
        insertSS.run(ssId, study.id, site.id, 'ACTIVE', now);

        // Each site gets 2-3 examiners
        const examCount = 2 + (s % 2);
        for (let e = 0; e < examCount && e < examiners.length; e++) {
          const examiner = examiners[(si * 3 + s * 2 + e) % examiners.length];
          const seId = uuid();
          try {
            insertSE.run(seId, site.id, examiner.id, 'ACTIVE', e === 0 ? 1 : 0, now);
          } catch {
            // UNIQUE constraint — examiner already at this site, reuse existing
          }

          // Look up the actual site_examiner id for this pair
          const seRow = db.prepare(
            'SELECT id FROM site_examiners WHERE siteId = ? AND examinerId = ?'
          ).get(site.id, examiner.id) as { id: string } | undefined;

          if (seRow) {
            try {
              insertSSEA.run(uuid(), ssId, seRow.id, 'ACTIVE', e === 0 ? 1 : 0, now);
            } catch {
              // UNIQUE constraint — already assigned
            }
          }
        }
      }
    });
  })();
};

export const seed = () => {
  seedUsers();
  seedStudies();
  seedSites();
  seedExaminers();
  seedRelationships();
};
