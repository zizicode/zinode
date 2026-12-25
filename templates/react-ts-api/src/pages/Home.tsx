import { useHealth } from '../features/health/useHealth';

export function Home() {
  const { data, isPending } = useHealth();
  return (
    <main>
      <h1>{{PROJECT_NAME}}</h1>
      <p>API: {isPending ? 'consultando…' : data?.ok ? 'disponible' : 'sin conexión'}</p>
    </main>
  );
}
