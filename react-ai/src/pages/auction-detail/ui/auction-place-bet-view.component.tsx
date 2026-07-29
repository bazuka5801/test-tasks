import { getRouteApi } from '@tanstack/react-router';
import { PlaceBetModal } from '@/features/place-bet/ui/place-bet-modal.component';
import { AuctionInfoTab } from './auction-info-tab.component';

const routeApi = getRouteApi('/auctions/$auctionUuid/place-bet');

/**
 * Роут /auctions/:uuid/place-bet: таб «Информация» + модалка ставки поверх.
 * Прямая ссылка открывает страницу сразу с формой.
 */
export function AuctionPlaceBetView() {
  const { auctionUuid } = routeApi.useParams();

  return (
    <>
      <AuctionInfoTab />
      <PlaceBetModal auctionUuid={auctionUuid} />
    </>
  );
}
