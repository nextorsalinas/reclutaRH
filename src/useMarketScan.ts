import { useCallback, useReducer } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { rankMarket } from '../supabase/functions/_shared/rank.ts';
import { INTERNAL_ROLES } from './fixtures/internal-roles';
import { initialScanState, scanReducer, type Vacancy } from './scanState';

async function functionError(error: unknown): Promise<string> {
  const context = (error as { context?: Response }).context;
  try {
    const body = await context?.json();
    if (body?.error) return body.error;
  } catch {
    // Fall through to the generic message.
  }
  return 'No pudimos consultar las vacantes internas. Intenta de nuevo.';
}

function localRank(query: string, location: string): Vacancy[] {
  const picked = rankMarket(query, location, INTERNAL_ROLES, 10);
  const pool = picked.length > 0 ? picked : INTERNAL_ROLES.slice(0, 5);
  return pool.map(({ search_query: _query, occ_id, ...role }, i) => ({
    ...role,
    id: occ_id ?? `int-${i}`,
    scan_id: 'local-scan',
  }));
}

export function useMarketScan(client: SupabaseClient | null) {
  const [state, dispatch] = useReducer(scanReducer, initialScanState);

  const run = useCallback(
    async (query: string, location: string, story: string) => {
      dispatch({ type: 'start', scanId: null });
      try {
        if (!client) {
          const rows = localRank(query, location);
          dispatch({ type: 'start', scanId: 'local-scan' });
          dispatch({ type: 'vacancies', rows });
          dispatch({ type: 'finished' });
          return;
        }

        const { data, error } = await client.functions.invoke('market-scan', {
          body: { query, location, story },
        });
        if (error) throw new Error(await functionError(error));
        const rows = (data?.vacancies ?? []) as Vacancy[];
        dispatch({ type: 'start', scanId: data.scan_id });
        dispatch({ type: 'vacancies', rows });
        dispatch({ type: 'finished' });
      } catch (err) {
        dispatch({ type: 'failed', message: err instanceof Error ? err.message : 'Algo falló.' });
      }
    },
    [client],
  );

  return { state, run };
}
