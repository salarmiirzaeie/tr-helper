import { useLocalSearchParams } from 'expo-router';

import { TradeScreen } from '@/features/journal';

export default function EditTradeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TradeScreen id={id} />;
}
