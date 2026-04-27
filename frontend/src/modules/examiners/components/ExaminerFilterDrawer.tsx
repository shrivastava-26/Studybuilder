import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Autocomplete, TextField } from '@mui/material';
import { FilterDrawer } from '../../../components/ui';
import { EXAMINER_ROLES } from '../../../constants';
import type { ExaminerFilters } from '../types/examiner.types';

const schema = z.object({ role: z.string().optional() });
type FormValues = z.infer<typeof schema>;

interface Props { open: boolean; onClose: () => void; filters: ExaminerFilters; onApply: (f: ExaminerFilters) => void }

const ExaminerFilterDrawer = ({ open, onClose, filters, onApply }: Props) => {
  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: filters.role ?? '' },
  });

  const activeCount = [filters.role].filter(Boolean).length;
  const onSubmit = (vals: FormValues) => { onApply(vals); onClose(); };
  const onReset  = () => { reset({ role: '' }); onApply({}); onClose(); };

  return (
    <FilterDrawer open={open} onClose={onClose} onReset={onReset} onApply={handleSubmit(onSubmit)} activeCount={activeCount}>
      <Controller name="role" control={control} render={({ field }) => (
        <Autocomplete
          options={[...EXAMINER_ROLES]}
          value={field.value || null}
          onChange={(_, v) => field.onChange(v ?? '')}
          renderInput={(p) => <TextField {...p} label="Role" size="small" />}
        />
      )} />
    </FilterDrawer>
  );
};

export default ExaminerFilterDrawer;
