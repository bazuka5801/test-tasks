import type { AuctionStatus, AuctionType, BodyType, UserTradingStatus } from '@/shared/api/contracts';

export const AUCTION_TYPE_LABELS: Record<AuctionType, string> = {
  Request: 'Запрос цены',
  Up: 'На повышение',
  Down: 'На понижение',
  FixPrice: 'Фикс. цена',
};

export const AUCTION_TYPE_COLORS: Record<AuctionType, string> = {
  Request: 'grape',
  Up: 'teal',
  Down: 'blue',
  FixPrice: 'orange',
};

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  Pending: 'Ожидает начала',
  Active: 'Активен',
  Completed: 'Завершён',
  Canceled: 'Отменён',
};

export const AUCTION_STATUS_COLORS: Record<AuctionStatus, string> = {
  Pending: 'yellow',
  Active: 'green',
  Completed: 'gray',
  Canceled: 'red',
};

export const TRADING_STATUS_LABELS: Record<UserTradingStatus, string> = {
  NotParticipating: 'Не участвую',
  Leading: 'Лидирую',
  Losing: 'Проигрываю',
  Winner: 'Победитель',
  Loser: 'Проиграл',
};

export const TRADING_STATUS_COLORS: Record<UserTradingStatus, string> = {
  NotParticipating: 'gray',
  Leading: 'green',
  Losing: 'orange',
  Winner: 'teal',
  Loser: 'red',
};

export const BODY_TYPE_LABELS: Record<BodyType, string> = {
  Tent: 'Тент',
  Ref: 'Рефрижератор',
  Izoterm: 'Изотерм',
  Board: 'Бортовой',
  Container: 'Контейнеровоз',
};

export const PAYMENT_TYPE_LABELS: Record<'VAT' | 'NoVAT' | 'Cash', string> = {
  VAT: 'Безнал с НДС',
  NoVAT: 'Безнал без НДС',
  Cash: 'Наличные',
};
