import { useState, useCallback } from 'react';
import {
  AppBar, Avatar, Box, CircularProgress, Divider,
  IconButton, Menu, MenuItem, Toolbar, Typography,
  Autocomplete, TextField, InputAdornment,
} from '@mui/material';
import SearchIcon  from '@mui/icons-material/Search';
import LogoutIcon  from '@mui/icons-material/Logout';
import MenuIcon    from '@mui/icons-material/Menu';
import ScienceIcon from '@mui/icons-material/Science';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../store';
import { ROUTES } from '../../constants';
import { useLazyQuery, gql, useApolloClient } from '@apollo/client';
import { useDebounce } from '../../hooks';
import type { Study, Site, Examiner } from '../../graphql/types';
import { NEUTRAL, BRAND } from '../../theme/theme';

const GLOBAL_SEARCH = gql`
  query GlobalSearch($q: String!) {
    search(q: $q) {
      studies   { id name protocolId sponsor }
      sites     { id name city country }
      examiners { id fullName role }
    }
  }
`;

type SearchOption =
  | { type: 'study';    data: Pick<Study,    'id' | 'name' | 'protocolId' | 'sponsor'> }
  | { type: 'site';     data: Pick<Site,     'id' | 'name' | 'city' | 'country'> }
  | { type: 'examiner'; data: Pick<Examiner, 'id' | 'fullName' | 'role'> };

interface Props { onMenuClick: () => void }

const TYPE_COLORS: Record<string, string> = {
  study:    '#818cf8',
  site:     '#34d399',
  examiner: '#fb923c',
};

const Navbar = ({ onMenuClick }: Props) => {
  const { logout, userEmail, userRole } = useAuth();
  const navigate    = useNavigate();
  const apolloClient = useApolloClient();
  const [anchor,   setAnchor]   = useState<null | HTMLElement>(null);
  const [inputVal, setInputVal] = useState('');

  const displayName  = userEmail ? userEmail.split('@')[0] : 'User';
  const avatarLetter = displayName[0].toUpperCase();

  const handleLogout = () => {
    setAnchor(null);
    logout();
    apolloClient.clearStore();
  };

  const [runSearch, { data, loading }] = useLazyQuery<{
    search: {
      studies:   Pick<Study,    'id' | 'name' | 'protocolId' | 'sponsor'>[];
      sites:     Pick<Site,     'id' | 'name' | 'city' | 'country'>[];
      examiners: Pick<Examiner, 'id' | 'fullName' | 'role'>[];
    };
  }>(GLOBAL_SEARCH, { fetchPolicy: 'network-only' });

  const debouncedSearch = useDebounce(inputVal, 250);

  const handleInput = useCallback((val: string) => {
    setInputVal(val);
    if (val.trim().length >= 1) runSearch({ variables: { q: val.trim() } });
  }, [runSearch]);

  // Client-side partial filter on top of server results
  const filterPartial = <T extends Record<string, unknown>>(items: T[], fields: (keyof T)[], q: string): T[] => {
    const lq = q.toLowerCase();
    return items.filter(item => fields.some(f => String(item[f] ?? '').toLowerCase().includes(lq)));
  };

  const q = debouncedSearch.trim();
  const filteredStudies   = q ? filterPartial(data?.search.studies   ?? [], ['name', 'protocolId', 'sponsor'], q) : [];
  const filteredSites     = q ? filterPartial(data?.search.sites     ?? [], ['name', 'city', 'country'], q) : [];
  const filteredExaminers = q ? filterPartial(data?.search.examiners ?? [], ['fullName', 'role'], q) : [];

  const options: SearchOption[] = [
    ...filteredStudies.map(d   => ({ type: 'study'    as const, data: d as Pick<Study, 'id' | 'name' | 'protocolId' | 'sponsor'> })),
    ...filteredSites.map(d     => ({ type: 'site'     as const, data: d as Pick<Site, 'id' | 'name' | 'city' | 'country'> })),
    ...filteredExaminers.map(d => ({ type: 'examiner' as const, data: d as Pick<Examiner, 'id' | 'fullName' | 'role'> })),
  ];

  const handleSelect = (_: unknown, opt: SearchOption | null) => {
    if (!opt) return;
    const paths: Record<SearchOption['type'], string> = {
      study:    `/studies/${opt.data.id}`,
      site:     `/sites/${opt.data.id}`,
      examiner: `/examiners/${opt.data.id}`,
    };
    navigate(paths[opt.type]);
    setInputVal('');
  };

  const handleEnter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputVal.trim()) {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(inputVal.trim())}`);
      setInputVal('');
    }
  };

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        {/* Mobile menu */}
        <IconButton size="small" onClick={onMenuClick}
          sx={{ display: { md: 'none' }, color: 'rgba(255,255,255,0.7)', mr: 1.5 }}>
          <MenuIcon fontSize="small" />
        </IconButton>

        {/* Brand — visible on desktop */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.25, mr: 3 }}>
          <Box sx={{
            width: 26, height: 26, borderRadius: 1.5, flexShrink: 0,
            background: `linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%)`,
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ScienceIcon sx={{ fontSize: 14, color: '#fff' }} />
          </Box>
          <Typography fontWeight={700} fontSize="0.9rem" color="#fff" noWrap letterSpacing="-0.01em">
            StudyBuilder
          </Typography>
        </Box>

        {/* Search */}
        <Box sx={{ width: { xs: '100%', sm: 440 }, maxWidth: 440 }}>
          <Autocomplete<SearchOption, false, false, false>
            options={options}
            groupBy={(o) => o.type === 'study' ? 'Studies' : o.type === 'site' ? 'Sites' : 'Examiners'}
            getOptionLabel={(o) => o.type === 'examiner' ? o.data.fullName : o.data.name}
            inputValue={inputVal}
            onInputChange={(_, v) => handleInput(v)}
            onChange={handleSelect}
            loading={loading}
            filterOptions={(x) => x}
            noOptionsText={
              inputVal.length >= 1
                ? <Typography variant="body2" color="text.secondary" sx={{ py: 0.5 }}>No results found</Typography>
                : <Typography variant="body2" color="text.secondary" sx={{ py: 0.5 }}>Start typing to search…</Typography>
            }
            renderGroup={(params) => (
              <Box key={params.key}>
                <Typography variant="overline" sx={{
                  display: 'block', px: 2, pt: 1.5, pb: 0.5,
                  color: NEUTRAL[400], fontSize: '0.65rem', letterSpacing: '0.08em',
                }}>
                  {params.group}
                </Typography>
                {params.children}
              </Box>
            )}
            renderOption={(props, opt) => {
              const label = opt.type === 'examiner' ? opt.data.fullName : opt.data.name;
              const sub   = opt.type === 'study'    ? `${opt.data.protocolId} · ${opt.data.sponsor}`
                          : opt.type === 'site'     ? `${opt.data.city}, ${opt.data.country}`
                          : opt.data.role;
              return (
                <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, px: 2 }}>
                  <Box sx={{
                    width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                    bgcolor: TYPE_COLORS[opt.type],
                  }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{label}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>{sub}</Typography>
                  </Box>
                </Box>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Search studies, sites, examiners…"
                size="small"
                onKeyDown={handleEnter}
                slotProps={{
                  input: {
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', ml: 0.25 }} />
                      </InputAdornment>
                    ),
                    endAdornment: loading
                      ? <CircularProgress size={13} sx={{ color: 'rgba(255,255,255,0.6)', mr: 0.5 }} />
                      : params.InputProps?.endAdornment,
                    sx: {
                      bgcolor: 'rgba(255,255,255,0.09)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '0.875rem',
                      transition: 'background-color 0.2s',
                      '& fieldset': { border: '1px solid rgba(255,255,255,0.15)' },
                      '&:hover fieldset':       { borderColor: 'rgba(255,255,255,0.3) !important' },
                      '&.Mui-focused':          { bgcolor: 'rgba(255,255,255,0.13)' },
                      '&.Mui-focused fieldset': { borderColor: 'rgba(255,255,255,0.45) !important' },
                      '& input::placeholder':   { color: 'rgba(255,255,255,0.45)', opacity: 1 },
                      '& input': { color: '#fff', py: '7px' },
                      '& .MuiAutocomplete-endAdornment .MuiIconButton-root': { color: 'rgba(255,255,255,0.5)' },
                    },
                  },
                }}
              />
            )}
            slotProps={{
              paper: {
                sx: {
                  mt: 0.5,
                  borderRadius: 2,
                  boxShadow: '0 8px 32px rgba(15,23,42,0.18)',
                  border: `1px solid ${NEUTRAL[200]}`,
                  '& .MuiAutocomplete-listbox': { py: 0.5 },
                  '& .MuiAutocomplete-option': {
                    borderRadius: 1,
                    mx: 0.5,
                    '&[aria-selected="true"]': { bgcolor: BRAND[50] },
                    '&.Mui-focused': { bgcolor: NEUTRAL[50] },
                  },
                },
              },
            }}
          />
        </Box>

        {/* Right: avatar */}
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
            <Avatar sx={{
              width: 34, height: 34,
              bgcolor: 'rgba(255,255,255,0.15)',
              border: '1.5px solid rgba(255,255,255,0.25)',
              fontSize: '0.8rem', fontWeight: 700, color: '#fff',
            }}>
              {avatarLetter}
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          slotProps={{ paper: { sx: { minWidth: 220, mt: 0.75 } } }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: BRAND[100], color: BRAND[700], fontSize: '0.85rem', fontWeight: 700 }}>
                {avatarLetter}
              </Avatar>
              <Box>
                <Typography variant="body2" fontWeight={700} lineHeight={1.3}>{displayName}</Typography>
                <Typography variant="caption" color="text.secondary">{userEmail}</Typography>
                <Typography variant="caption" display="block" sx={{ color: userRole === 'ADMIN' ? 'primary.main' : 'text.disabled', fontWeight: 600, fontSize: '0.68rem', mt: 0.25 }}>
                  {userRole}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: 'error.main', mt: 0.5 }}>
            <LogoutIcon fontSize="small" />
            <Typography variant="body2" fontWeight={500}>Sign out</Typography>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
