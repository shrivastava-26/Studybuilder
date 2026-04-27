import { useState, useEffect, useRef } from 'react';
import { Box, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon  from '@mui/icons-material/Close';
import { BRAND, NEUTRAL } from '../../theme/theme';

interface Props {
  placeholder?: string;
  onSearch:     (q: string) => void;
}

const SearchBox = ({ placeholder = 'Search…', onSearch }: Props) => {
  const [input,   setInput]   = useState('');
  const [focused, setFocused] = useState(false);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  useEffect(() => {
    const t = setTimeout(() => onSearchRef.current(input.trim()), 250);
    return () => clearTimeout(t);
  }, [input]);

  return (
    <Box sx={{ minWidth: 0, flex: '1 1 auto', maxWidth: 400 }}>
      <TextField
        size="small"
        fullWidth
        placeholder={placeholder}
        value={input}
        onChange={e => setInput(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2.5,
            bgcolor: focused ? '#fff' : NEUTRAL[50],
            transition: 'all 0.2s',
            boxShadow: focused ? `0 0 0 3px ${BRAND[100]}` : '0 1px 3px rgba(15,23,42,0.06)',
            '& fieldset': { borderColor: focused ? BRAND[400] : NEUTRAL[200] },
            '&:hover fieldset': { borderColor: BRAND[300] },
          },
          '& input': { fontSize: '0.875rem', py: 1 },
          '& input::placeholder': { color: NEUTRAL[400], opacity: 1 },
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Box sx={{
                  width: '1.625rem', height: '1.625rem', borderRadius: 1.5,
                  bgcolor: focused ? BRAND[100] : NEUTRAL[100],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.2s',
                }}>
                  <SearchIcon sx={{ fontSize: '0.9375rem', color: focused ? BRAND[600] : NEUTRAL[400] }} />
                </Box>
              </InputAdornment>
            ),
            endAdornment: input ? (
              <InputAdornment position="end">
                <Box
                  onClick={() => setInput('')}
                  sx={{
                    width: '1.25rem', height: '1.25rem', borderRadius: '50%',
                    bgcolor: NEUTRAL[200], display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'background 0.15s',
                    '&:hover': { bgcolor: NEUTRAL[300] },
                  }}
                >
                  <CloseIcon sx={{ fontSize: '0.75rem', color: NEUTRAL[600] }} />
                </Box>
              </InputAdornment>
            ) : null,
          },
        }}
      />
    </Box>
  );
};

export default SearchBox;