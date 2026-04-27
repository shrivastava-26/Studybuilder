import { examinerRepository } from './examiner.repository';
import { ExaminerFilter, ExaminerInput } from './examiner.types';
import { notFoundError } from '../../utils/errors';
import { validate, ExaminerInputSchema } from '../../utils/validate';

export const examinerService = {
  getAll: (filter?: ExaminerFilter) => examinerRepository.findAll(filter),

  getById: (id: string) => {
    const e = examinerRepository.findById(id);
    if (!e) throw notFoundError('Examiner');
    return e;
  },

  create: (input: ExaminerInput, actorId?: string) => {
    validate(ExaminerInputSchema, input);
    return examinerRepository.create(input, actorId);
  },

  update: (id: string, input: Partial<ExaminerInput>, actorId?: string) => {
    validate(ExaminerInputSchema.partial(), input);
    const e = examinerRepository.update(id, input, actorId);
    if (!e) throw notFoundError('Examiner');
    return e;
  },

  remove: (id: string): boolean => {
    if (!examinerRepository.findById(id)) throw notFoundError('Examiner');
    return examinerRepository.remove(id);
  },
};
