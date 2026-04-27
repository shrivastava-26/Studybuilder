import { Alert, Typography } from '@mui/material';
import { PageLayout } from '../../../components/layout';
import DataTable from '../components/DataTable';
import { useGetStudies } from '../services/study.service';

const StudyPage = () => {
  const { data, loading, error } = useGetStudies();

  return (
    <PageLayout>
      <Typography variant="h5" gutterBottom>Studies</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      <DataTable rows={data?.studies ?? []} loading={loading} />
    </PageLayout>
  );
};

export default StudyPage;
