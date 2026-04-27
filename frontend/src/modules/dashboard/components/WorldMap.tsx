import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { Box, Typography, Paper } from '@mui/material';
import { BRAND, NEUTRAL } from '../../../theme/theme';

interface Props {
  data: { country: string; count: number }[];
}

// Map display names → ISO country names used in world-atlas
const COUNTRY_NAME_MAP: Record<string, string> = {
  'USA':          'United States of America',
  'UK':           'United Kingdom',
  'South Korea':  'South Korea',
  'Netherlands':  'Netherlands',
  'Germany':      'Germany',
  'France':       'France',
  'Canada':       'Canada',
  'Australia':    'Australia',
  'Japan':        'Japan',
  'Brazil':       'Brazil',
  'India':        'India',
};

const WorldMap = ({ data }: Props) => {
  const svgRef  = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; country: string; count: number } | null>(null);

  useEffect(() => {
    if (!svgRef.current || !wrapRef.current) return;

    const width  = wrapRef.current.clientWidth || 800;
    const height = Math.round(width * 0.48);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    // Build lookup: resolved name → count
    const countMap = new Map<string, number>();
    data.forEach(({ country, count }) => {
      const resolved = COUNTRY_NAME_MAP[country] ?? country;
      countMap.set(resolved, count);
    });

    const maxCount = Math.max(...data.map(d => d.count), 1);
    const colorScale = d3.scaleSequential()
      .domain([0, maxCount])
      .interpolator(d3.interpolate(BRAND[100], BRAND[700]));

    const projection = d3.geoNaturalEarth1()
      .scale(width / 6.5)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Fetch world topology
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(r => r.json())
      .then((world: any) => {
        const countries = topojson.feature(world, world.objects.countries) as any;
        const names     = topojson.feature(world, world.objects.countries) as any;

        // Build id → name map from a separate names source
        fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
          .then(() => {
            // Use built-in country name lookup via d3 or fallback
          });

        // Draw graticule
        svg.append('path')
          .datum(d3.geoGraticule()())
          .attr('d', path as any)
          .attr('fill', 'none')
          .attr('stroke', NEUTRAL[200])
          .attr('stroke-width', 0.3);

        // Draw sphere background
        svg.append('path')
          .datum({ type: 'Sphere' } as any)
          .attr('d', path as any)
          .attr('fill', '#f0f4ff');

        // We need country names — use a name lookup from restcountries or embed minimal map
        // Use numeric ISO codes from world-atlas + a minimal embedded lookup
        const ISO_NAMES: Record<string, string> = {
          '840': 'United States of America',
          '826': 'United Kingdom',
          '410': 'South Korea',
          '528': 'Netherlands',
          '276': 'Germany',
          '250': 'France',
          '124': 'Canada',
          '036': 'Australia',
          '392': 'Japan',
          '076': 'Brazil',
          '356': 'India',
          '156': 'China',
          '643': 'Russia',
          '380': 'Italy',
          '724': 'Spain',
          '076': 'Brazil',
        };

        svg.selectAll('.country')
          .data(countries.features)
          .join('path')
          .attr('class', 'country')
          .attr('d', path as any)
          .attr('fill', (d: any) => {
            const name  = ISO_NAMES[String(d.id)] ?? '';
            const count = countMap.get(name) ?? 0;
            return count > 0 ? colorScale(count) : NEUTRAL[100];
          })
          .attr('stroke', '#fff')
          .attr('stroke-width', 0.5)
          .style('cursor', (d: any) => {
            const name  = ISO_NAMES[String(d.id)] ?? '';
            return countMap.get(name) ? 'pointer' : 'default';
          })
          .on('mousemove', function(event: MouseEvent, d: any) {
            const name  = ISO_NAMES[String(d.id)] ?? '';
            const count = countMap.get(name) ?? 0;
            if (!name) return;
            const rect = wrapRef.current!.getBoundingClientRect();
            setTooltip({
              x: event.clientX - rect.left + 12,
              y: event.clientY - rect.top - 36,
              country: name,
              count,
            });
          })
          .on('mouseleave', () => setTooltip(null));

        // Draw site dots for countries with data
        data.forEach(({ country, count }) => {
          const resolved = COUNTRY_NAME_MAP[country] ?? country;
          // Find centroid of matching feature
          const feature = countries.features.find((f: any) => ISO_NAMES[String(f.id)] === resolved);
          if (!feature) return;
          const centroid = path.centroid(feature);
          if (!centroid || isNaN(centroid[0])) return;
          const r = Math.max(4, Math.min(14, 4 + count * 1.5));
          svg.append('circle')
            .attr('cx', centroid[0])
            .attr('cy', centroid[1])
            .attr('r', r)
            .attr('fill', BRAND[500])
            .attr('fill-opacity', 0.85)
            .attr('stroke', '#fff')
            .attr('stroke-width', 1.5)
            .style('pointer-events', 'none');
          svg.append('text')
            .attr('x', centroid[0])
            .attr('y', centroid[1] + 4)
            .attr('text-anchor', 'middle')
            .attr('font-size', r > 8 ? 9 : 7)
            .attr('font-weight', '700')
            .attr('fill', '#fff')
            .style('pointer-events', 'none')
            .text(count);
        });
      });
  }, [data]);

  return (
    <Box ref={wrapRef} sx={{ position: 'relative', width: '100%' }}>
      <svg ref={svgRef} style={{ width: '100%', display: 'block' }} />
      {tooltip && (
        <Paper elevation={3} sx={{
          position: 'absolute',
          left: tooltip.x, top: tooltip.y,
          px: 1.5, py: 1, borderRadius: 1.5,
          pointerEvents: 'none', zIndex: 10,
          bgcolor: 'rgba(15,23,42,0.92)',
          border: `1px solid ${BRAND[400]}`,
          minWidth: 120,
        }}>
          <Typography variant="caption" fontWeight={700} color="#fff" display="block">
            {tooltip.country}
          </Typography>
          <Typography variant="caption" color={BRAND[200]}>
            {tooltip.count} site{tooltip.count !== 1 ? 's' : ''}
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default WorldMap;
