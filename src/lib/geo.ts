/**
 * Projection (longitude, latitude) → coordonnées du fond de carte des départements
 * (@svg-maps/france.departments, viewBox 0 0 613 585, projection de Mercator).
 * Calibrée sur les extrémités du territoire (écart mesuré < 2 px, cf. README).
 */
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const LON0 = -4.795;
const LAT_TOP = merc(51.0889);
const KX = 42.74245;
const KY = 2371.287;

export function project(lon: number, lat: number): [number, number] {
  const x = 0.154 + (lon - LON0) * KX;
  const y = 0.3316 + (LAT_TOP - merc(lat)) * KY;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

/** Chemin SVG d’une ligne (fleuve) à partir de points [lon, lat]. */
export function linePath(points: [number, number][]): string {
  return points
    .map(([lon, lat], i) => {
      const [x, y] = project(lon, lat);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
}
