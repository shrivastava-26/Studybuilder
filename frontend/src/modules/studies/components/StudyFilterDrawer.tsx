import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Autocomplete, TextField } from '@mui/material';
import { FilterDrawer } from '../../../components/ui';
import { STUDY_STATUSES, STUDY_PHASES } from '../../../constants';
import type { StudyFilters } from '../types/study.types';

const schema = z.object({
  status:  z.string().optional(),
  phase:   z.string().optional(),
  sponsor: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  filters: StudyFilters;
  onApply: (f: StudyFilters) => void;
}

const StudyFilterDrawer = ({ open, onClose, filters, onApply }: Props) => {
  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: filters.status ?? '', phase: filters.phase ?? '', sponsor: filters.sponsor ?? '' },
  });

  const activeCount = [filters.status, filters.phase, filters.sponsor].filter(Boolean).length;

  const onSubmit = (vals: FormValues) => { onApply(vals); onClose(); };
  const onReset  = () => { reset({ status: '', phase: '', sponsor: '' }); onApply({}); onClose(); };

  return (
    <FilterDrawer open={open} onClose={onClose} onReset={onReset} onApply={handleSubmit(onSubmit)} activeCount={activeCount}>
      <Controller name="status" control={control} render={({ field }) => (
        <Autocomplete
          options={[...STUDY_STATUSES]}
          value={field.value || null}
          onChange={(_, v) => field.onChange(v ?? '')}
          renderInput={(p) => <TextField {...p} label="Status" size="small" />}
        />
      )} />
      <Controller name="phase" control={control} render={({ field }) => (
        <Autocomplete
          options={[...STUDY_PHASES]}
          value={field.value || null}
          onChange={(_, v) => field.onChange(v ?? '')}
          renderInput={(p) => <TextField {...p} label="Phase" size="small" />}
        />
      )} />
      <Controller name="sponsor" control={control} render={({ field }) => (
        <TextField {...field} label="Sponsor" size="small" fullWidth />
      )} />
    </FilterDrawer>
  );
};

export default StudyFilterDrawer;
