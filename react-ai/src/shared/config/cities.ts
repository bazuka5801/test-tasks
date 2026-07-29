export interface City {
  id: number;
  name: string;
  lat: number;
  lon: number;
}

/** Мок-словарь городов: используется и сидом MSW, и селектами фильтров. */
export const CITIES: City[] = [
  { id: 1, name: 'Москва', lat: 55.75, lon: 37.62 },
  { id: 2, name: 'Санкт-Петербург', lat: 59.94, lon: 30.31 },
  { id: 3, name: 'Казань', lat: 55.79, lon: 49.12 },
  { id: 4, name: 'Нижний Новгород', lat: 56.33, lon: 44.0 },
  { id: 5, name: 'Екатеринбург', lat: 56.84, lon: 60.65 },
  { id: 6, name: 'Новосибирск', lat: 55.03, lon: 82.92 },
  { id: 7, name: 'Самара', lat: 53.2, lon: 50.15 },
  { id: 8, name: 'Ростов-на-Дону', lat: 47.24, lon: 39.71 },
  { id: 9, name: 'Краснодар', lat: 45.04, lon: 38.98 },
  { id: 10, name: 'Воронеж', lat: 51.66, lon: 39.2 },
  { id: 11, name: 'Волгоград', lat: 48.72, lon: 44.5 },
  { id: 12, name: 'Пермь', lat: 58.01, lon: 56.25 },
  { id: 13, name: 'Уфа', lat: 54.74, lon: 55.97 },
  { id: 14, name: 'Челябинск', lat: 55.16, lon: 61.4 },
  { id: 15, name: 'Тюмень', lat: 57.15, lon: 65.53 },
  { id: 16, name: 'Саратов', lat: 51.53, lon: 46.03 },
  { id: 17, name: 'Тула', lat: 54.19, lon: 37.62 },
  { id: 18, name: 'Ярославль', lat: 57.63, lon: 39.87 },
  { id: 19, name: 'Белгород', lat: 50.6, lon: 36.59 },
  { id: 20, name: 'Иркутск', lat: 52.29, lon: 104.28 },
];

export const cityById = (id: number): City | undefined =>
  CITIES.find((city) => city.id === id);

/** Расстояние по прямой (хаверсин) × дорожный коэффициент 1.25, км. */
export function roadDistanceKm(a: City, b: City): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  const straight = 2 * R * Math.asin(Math.sqrt(h));
  return Math.round(straight * 1.25);
}
