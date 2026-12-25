import { cn } from '@/lib/cn';

export default function Home() {
  return (
    <main className={cn('mx-auto max-w-2xl p-8')}>
      <h1 className="text-3xl font-bold">{{PROJECT_NAME}}</h1>
    </main>
  );
}
