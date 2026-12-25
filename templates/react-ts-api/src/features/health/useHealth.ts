import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { http } from '../../api/http';

const Health = z.object({ ok: z.boolean() });

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async ({ signal }) => Health.parse((await http.get('/health', { signal })).data),
  });
