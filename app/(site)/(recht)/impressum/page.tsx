import { Legal, legalMeta } from '@/components/site/Legal.tsx';
export const metadata = legalMeta('impressum');
export default function Page() { return <Legal page="impressum" />; }
