import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      // Запросы обслуживает MSW service worker — реальной сети нет,
      // поэтому не даём onlineManager приостанавливать запросы «в оффлайне»
      networkMode: 'always',
    },
    mutations: {
      networkMode: 'always',
    },
  },
});
