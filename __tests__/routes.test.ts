import { MAX_ROUTE_POINTS, osmRelationId, osmRelationToLines, parseGpx, routeLengthKm, routeStart, simplifyRoute } from '@/lib/routes';

describe('trail paths', () => {
  it('reads track points from a GPX file, route points when there is no track', () => {
    const gpx = `<?xml version="1.0"?><gpx><trk><trkseg>
      <trkpt lat="43.9" lon="19.5"><ele>1000</ele></trkpt>
      <trkpt lon="19.51" lat="43.91"></trkpt>
      <trkpt lat="bad" lon="19.52"></trkpt>
    </trkseg></trk></gpx>`;
    expect(parseGpx(gpx)).toEqual([[[19.5, 43.9], [19.51, 43.91]]]);
    expect(parseGpx(`<gpx><rte><rtept lat='44' lon='20'/><rtept lat='44.01' lon='20.01'/></rte></gpx>`)).toEqual([[[20, 44], [20.01, 44.01]]]);
    expect(parseGpx('<gpx></gpx>')).toEqual([]);
  });

  it('joins the ways of an OpenStreetMap route, also when one is drawn backwards', () => {
    const data = {
      elements: [
        { type: 'node' as const, id: 1, lat: 43.9, lon: 19.5 },
        { type: 'node' as const, id: 2, lat: 43.91, lon: 19.5 },
        { type: 'node' as const, id: 3, lat: 43.92, lon: 19.5 },
        { type: 'node' as const, id: 4, lat: 44.5, lon: 20 },
        { type: 'node' as const, id: 5, lat: 44.51, lon: 20 },
        { type: 'way' as const, id: 10, nodes: [1, 2] },
        { type: 'way' as const, id: 11, nodes: [3, 2] }, // backwards
        { type: 'way' as const, id: 12, nodes: [4, 5] }, // separate piece
        {
          type: 'relation' as const,
          id: 99,
          members: [
            { type: 'way', ref: 10, role: '' },
            { type: 'way', ref: 11, role: '' },
            { type: 'node', ref: 1, role: 'start' },
            { type: 'way', ref: 12, role: '' },
          ],
        },
      ],
    };
    expect(osmRelationToLines(data, 99)).toEqual([
      [[19.5, 43.9], [19.5, 43.91], [19.5, 43.92]],
      [[20, 44.5], [20, 44.51]],
    ]);
    expect(osmRelationToLines(data, 12345)).toEqual([]);
  });

  it('measures the length and keeps it when thinning out points', () => {
    // 1/100 of a degree of latitude ≈ 1.11 km, 100 steps north
    const line = Array.from({ length: 101 }, (_, i) => [19.5, 43 + i / 100] as [number, number]);
    expect(routeLengthKm([line])).toBeCloseTo(111.2, 0);
    const thin = simplifyRoute([line], 11);
    expect(thin[0]).toHaveLength(11);
    expect(thin[0][0]).toEqual(line[0]);
    expect(thin[0][10]).toEqual(line[100]);
    expect(routeLengthKm(thin)).toBeCloseTo(routeLengthKm([line]), 0);
    expect(simplifyRoute([line])).toEqual([line]); // under MAX_ROUTE_POINTS: unchanged
    expect(MAX_ROUTE_POINTS).toBeGreaterThan(101);
    expect(routeStart([line])).toEqual({ lng: 19.5, lat: 43 });
  });

  it('understands OpenStreetMap links and plain numbers', () => {
    expect(osmRelationId('https://www.openstreetmap.org/relation/11635224#map=14/43.9/19.4')).toBe(11635224);
    expect(osmRelationId(' 11635224 ')).toBe(11635224);
    expect(osmRelationId('r11635224')).toBe(11635224);
    expect(osmRelationId('https://www.wikiloc.com/hiking-trails/x-123')).toBeNull();
  });
});
