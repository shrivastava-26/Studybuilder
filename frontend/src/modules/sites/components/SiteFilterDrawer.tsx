import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Autocomplete, TextField } from '@mui/material';
import { FilterDrawer } from '../../../components/ui';
import { SITE_STATUSES } from '../../../constants';
import type { SiteFilters } from '../types/site.types';

const schema = z.object({
  status:  z.string().optional(),
  country: z.string().optional(),
  city:    z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props { open: boolean; onClose: () => void; filters: SiteFilters; onApply: (f: SiteFilters) => void }

const SiteFilterDrawer = ({ open, onClose, filters, onApply }: Props) => {
  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: filters.status ?? '', country: filters.country ?? '', city: filters.city ?? '' },
  });

  const activeCount = [filters.status, filters.country, filters.city].filter(Boolean).length;
  const onSubmit = (vals: FormValues) => { onApply(vals); onClose(); };
  const onReset  = () => { reset({ status: '', country: '', city: '' }); onApply({}); onClose(); };

  return (
    <FilterDrawer open={open} onClose={onClose} onReset={onReset} onApply={handleSubmit(onSubmit)} activeCount={activeCount}>
      <Controller name="status" control={control} render={({ field }) => (
        <Autocomplete
          options={[...SITE_STATUSES]}
          value={field.value || null}
          onChange={(_, v) => field.onChange(v ?? '')}
          renderInput={(p) => <TextField {...p} label="Status" size="small" />}
        />
      )} />
      <Controller name="country" control={control} render={({ field }) => (
        <TextField {...field} label="Country" size="small" fullWidth />
      )} />
      <Controller name="city" control={control} render={({ field }) => (
        <TextField {...field} label="City" size="small" fullWidth />
      )} />
    </FilterDrawer>
  );
};

export default SiteFilterDrawer;
