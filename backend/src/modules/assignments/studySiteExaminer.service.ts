import { studySiteExaminerRepository } from './studySiteExaminer.repository';

export const studySiteExaminerService = {
  getByStudySite: (studySiteId: string) =>
    studySiteExaminerRepository.findByStudySite(studySiteId),

  getByStudy: (studyId: string) =>
    studySiteExaminerRepository.findByStudy(studyId),

  assign: (studyId: string, siteId: string, examinerId: string, isPrimary = false, actorId?: string) =>
    studySiteExaminerRepository.assign(studyId, siteId, examinerId, isPrimary, actorId),

  deactivate: (id: string) =>
    studySiteExaminerRepository.deactivate(id),
};
