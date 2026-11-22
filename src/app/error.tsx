'use client';
import { ErrorScreen } from '@/components/public-site/ErrorScreen';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorScreen reset={reset} />;
}
