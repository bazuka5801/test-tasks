import {
  Button,
  Group,
  MultiSelect,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  TextInput,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useDebouncedCallback } from '@mantine/hooks';
import { useEffect, useRef, useState } from 'react';
import {
  AUCTION_STATUS_LABELS,
  AUCTION_TYPE_LABELS,
} from '@/entities/auction/model/auction.labels';
import {
  hasActiveFilters,
  type AuctionsSearch,
} from '@/entities/auction/model/auctions-search.schema';
import type { AuctionStatus, AuctionType } from '@/shared/api/contracts';
import { CITIES } from '@/shared/config/cities';
import { dayjs } from '@/shared/lib/dates';
import { parseNumberInputValue } from '@/shared/lib/number-input';

const STATUS_OPTIONS = (Object.keys(AUCTION_STATUS_LABELS) as AuctionStatus[]).map(
  (value) => ({ value, label: AUCTION_STATUS_LABELS[value] }),
);
const TYPE_OPTIONS = (Object.keys(AUCTION_TYPE_LABELS) as AuctionType[]).map((value) => ({
  value,
  label: AUCTION_TYPE_LABELS[value],
}));
const CITY_OPTIONS = CITIES.map((city) => ({ value: String(city.id), label: city.name }));

const toIsoDate = (value: unknown): string | undefined =>
  value ? dayjs(value as string | Date).format('YYYY-MM-DD') : undefined;

export interface AuctionFiltersFormProps {
  value: AuctionsSearch;
  onChange: (patch: Partial<AuctionsSearch>, opts?: { replace?: boolean }) => void;
  onReset: () => void;
}

export function AuctionFiltersForm({ value, onChange, onReset }: AuctionFiltersFormProps) {
  // Текстовые/числовые поля — локальный черновик + debounce, чтобы не спамить историю
  const [cargoNum, setCargoNum] = useState(value.cargo_num ?? '');
  const [priceFrom, setPriceFrom] = useState<number | string>(value.price_from ?? '');
  const [priceTo, setPriceTo] = useState<number | string>(value.price_to ?? '');

  // Пока поле в фокусе, черновик НЕ синхронизируется из URL: отложенная
  // debounce-навигация иначе перетирала бы то, что пользователь продолжает
  // набирать (ввод «скакал»). Коммит актуального значения происходит на blur.
  const focusedField = useRef<'cargo_num' | 'price_from' | 'price_to' | null>(null);

  useEffect(() => {
    if (focusedField.current !== 'cargo_num') setCargoNum(value.cargo_num ?? '');
  }, [value.cargo_num]);
  useEffect(() => {
    if (focusedField.current !== 'price_from') setPriceFrom(value.price_from ?? '');
  }, [value.price_from]);
  useEffect(() => {
    if (focusedField.current !== 'price_to') setPriceTo(value.price_to ?? '');
  }, [value.price_to]);

  const debouncedCargoNum = useDebouncedCallback((next: string) => {
    onChange({ cargo_num: next.trim() || undefined }, { replace: true });
  }, 400);

  const debouncedPrice = useDebouncedCallback(
    (patch: Partial<Pick<AuctionsSearch, 'price_from' | 'price_to'>>) => {
      onChange(patch, { replace: true });
    },
    500,
  );

  const numberOrUndefined = parseNumberInputValue;

  return (
    <Stack gap="sm">
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="sm">
        <TextInput
          label="Номер заявки"
          placeholder="З-26-…"
          value={cargoNum}
          onFocus={() => {
            focusedField.current = 'cargo_num';
          }}
          onBlur={() => {
            focusedField.current = null;
            onChange({ cargo_num: cargoNum.trim() || undefined }, { replace: true });
          }}
          onChange={(e) => {
            setCargoNum(e.currentTarget.value);
            debouncedCargoNum(e.currentTarget.value);
          }}
        />
        <MultiSelect
          label="Статусы"
          placeholder="Все"
          data={STATUS_OPTIONS}
          value={value.statuses ?? []}
          onChange={(v) =>
            onChange({ statuses: v.length > 0 ? (v as AuctionStatus[]) : undefined })
          }
          clearable
        />
        <MultiSelect
          label="Тип аукциона"
          placeholder="Все"
          data={TYPE_OPTIONS}
          value={value.auc_type ?? []}
          onChange={(v) =>
            onChange({ auc_type: v.length > 0 ? (v as AuctionType[]) : undefined })
          }
          clearable
        />
        <DatePickerInput
          type="range"
          label="Дата погрузки"
          placeholder="От — до"
          valueFormat="D MMM YYYY"
          value={[value.load_date_from ?? null, value.load_date_to ?? null]}
          onChange={(range) => {
            const [from, to] = range ?? [null, null];
            onChange({ load_date_from: toIsoDate(from), load_date_to: toIsoDate(to) });
          }}
          clearable
        />
        <Select
          label="Город погрузки"
          placeholder="Любой"
          data={CITY_OPTIONS}
          value={value.load_city_id !== undefined ? String(value.load_city_id) : null}
          onChange={(v) => onChange({ load_city_id: v ? Number(v) : undefined })}
          searchable
          clearable
        />
        <Select
          label="Город выгрузки"
          placeholder="Любой"
          data={CITY_OPTIONS}
          value={value.unload_city_id !== undefined ? String(value.unload_city_id) : null}
          onChange={(v) => onChange({ unload_city_id: v ? Number(v) : undefined })}
          searchable
          clearable
        />
        <NumberInput
          label="Цена от, ₽"
          placeholder="0"
          min={0}
          step={1000}
          thousandSeparator=" "
          value={priceFrom}
          onFocus={() => {
            focusedField.current = 'price_from';
          }}
          onBlur={() => {
            focusedField.current = null;
            onChange({ price_from: numberOrUndefined(priceFrom) }, { replace: true });
          }}
          onChange={(v) => {
            setPriceFrom(v);
            debouncedPrice({ price_from: numberOrUndefined(v) });
          }}
        />
        <NumberInput
          label="Цена до, ₽"
          placeholder="1 000 000"
          min={0}
          step={1000}
          thousandSeparator=" "
          value={priceTo}
          onFocus={() => {
            focusedField.current = 'price_to';
          }}
          onBlur={() => {
            focusedField.current = null;
            onChange({ price_to: numberOrUndefined(priceTo) }, { replace: true });
          }}
          onChange={(v) => {
            setPriceTo(v);
            debouncedPrice({ price_to: numberOrUndefined(v) });
          }}
        />
      </SimpleGrid>

      <Group justify="space-between" wrap="wrap">
        <Group gap="lg">
          <Switch
            label="Доступные для ставки"
            checked={value.is_available === true}
            onChange={(e) =>
              onChange({ is_available: e.currentTarget.checked ? true : undefined })
            }
          />
          <Switch
            label="Я участвую"
            checked={value.is_bidder === true}
            onChange={(e) =>
              onChange({ is_bidder: e.currentTarget.checked ? true : undefined })
            }
          />
        </Group>
        <Button
          variant="subtle"
          color="gray"
          onClick={onReset}
          disabled={!hasActiveFilters(value)}
        >
          Сбросить фильтры
        </Button>
      </Group>
    </Stack>
  );
}
