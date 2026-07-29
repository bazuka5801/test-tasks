import { Alert, Button, NumberInput, Stack, Text, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { AuctionDetail } from '@/shared/api/contracts';
import { ApiError } from '@/shared/api/http-client';
import { formatRub } from '@/shared/lib/money';
import { parseNumberInputValue } from '@/shared/lib/number-input';
import { usePlaceBet } from '../api/use-place-bet.mutation';
import {
  betRulesFromDetail,
  makePlaceBetSchema,
  type PlaceBetFormValues,
} from '../model/place-bet-form.schema';

interface PlaceBetFormProps {
  detail: AuctionDetail;
  onSuccess: () => void;
}

export function PlaceBetForm({ detail, onSuccess }: PlaceBetFormProps) {
  const rules = useMemo(() => betRulesFromDetail(detail), [detail]);
  const schema = useMemo(() => makePlaceBetSchema(rules), [rules]);
  const mutation = usePlaceBet(detail.uuid);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PlaceBetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      price: detail.trading.available_price ?? undefined,
      comment: '',
    },
  });

  const hints: string[] = [];
  if (detail.trading.available_price !== null) {
    hints.push(`доступная цена ${formatRub(detail.trading.available_price)}`);
  }
  hints.push(`шаг ставки ${formatRub(detail.trading.bet_step)}`);
  if (detail.trading.price_min !== null) {
    hints.push(`мин. ${formatRub(detail.trading.price_min)}`);
  }
  if (detail.trading.price_max !== null) {
    hints.push(`макс. ${formatRub(detail.trading.price_max)}`);
  }

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(
      { price: values.price, comment: values.comment?.trim() || undefined },
      {
        onSuccess,
        onError: (error) => {
          // 422 от «сервера»: раскладываем по полям формы
          if (error instanceof ApiError && error.status === 422 && error.validation) {
            for (const [field, messages] of Object.entries(error.validation.errors)) {
              if (field === 'price' || field === 'comment') {
                setError(field, { type: 'server', message: messages.join(' ') });
              }
            }
            notifications.show({
              color: 'red',
              title: 'Ставка не принята',
              message: error.validation.message,
            });
            return;
          }
          notifications.show({
            color: 'red',
            title: 'Ошибка',
            message: error instanceof Error ? error.message : 'Не удалось отправить ставку',
          });
        },
      },
    );
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)}>
      <Stack gap="sm">
        {detail.restrictions.no_view_cargo_price && (
          <Alert color="yellow" variant="light">
            Текущая цена скрыта организатором — укажите свою цену перевозки
          </Alert>
        )}

        <Controller
          name="price"
          control={control}
          render={({ field }) => (
            <NumberInput
              label="Цена ставки, ₽ (без НДС)"
              placeholder="Например, 120 000"
              min={0}
              step={detail.trading.bet_step}
              thousandSeparator=" "
              value={field.value ?? ''}
              onChange={(v) => field.onChange(parseNumberInputValue(v))}
              onBlur={field.onBlur}
              error={errors.price?.message}
              data-autofocus
            />
          )}
        />

        <Text size="xs" c="dimmed">
          Подсказка: {hints.join(' · ')}
        </Text>

        <Textarea
          label="Комментарий (необязательно)"
          placeholder="Например: готовы забрать груз раньше"
          minRows={2}
          {...register('comment')}
          error={errors.comment?.message}
        />

        <Button type="submit" loading={mutation.isPending} fullWidth>
          {detail.trading.has_my_bet ? 'Изменить ставку' : 'Сделать ставку'}
        </Button>
      </Stack>
    </form>
  );
}
