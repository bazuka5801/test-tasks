export function formatRub(value: number): string {
  return `${value.toLocaleString('ru-RU')} ₽`;
}

export function formatRubPerKm(value: number): string {
  return `${value.toLocaleString('ru-RU')} ₽/км`;
}
