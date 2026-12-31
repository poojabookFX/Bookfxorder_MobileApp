import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { orderActivity, type Activity } from '@/lib/activity';
import { loadOrders, updateOrders, type AppOrder } from '@/lib/orders';
import { lookupLoan } from '@/lib/services-api';

// Loans have a live status API; refresh the stored status of each loan placed from the app.
async function refreshLoans(orders: AppOrder[]) {
  const loans = orders.filter((o) => o.kind === 'loan' && o.reference && o.email).slice(0, 10);
  if (!loans.length) return orders;
  const results = await Promise.all(
    loans.map((o) =>
      lookupLoan(o.reference!, o.email!).then(
        (r) => ({ id: o.id, status: r.currentStatus, stages: r.stages }),
        () => null,
      ),
    ),
  );
  const updates = new Map(results.filter((r) => r !== null).map((r) => [r.id, r]));
  if (!updates.size) return orders;
  return updateOrders((all) =>
    all.map((o) => {
      const u = updates.get(o.id);
      return u ? { ...o, loanStatus: u.status, loanStages: u.stages } : o;
    }),
  );
}

// Everything the user has ordered, newest first.
// Reloads whenever the screen regains focus, so a new order shows up straight away.
export function useActivity() {
  // null until the first load finishes.
  const [items, setItems] = useState<Activity[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const orders = await loadOrders();

    const toItems = (list: AppOrder[]) =>
      list.map(orderActivity).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setItems(toItems(orders));

    // Show stored data first, then update with live loan statuses.
    const refreshed = await refreshLoans(orders).catch(() => orders);
    if (refreshed !== orders) setItems(toItems(refreshed));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return { items, refreshing, refresh };
}
