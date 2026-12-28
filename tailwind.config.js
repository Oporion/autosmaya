/** Tailwind gilt nur für den Verwaltungsbereich (/admin). Die öffentliche Website nutzt app/(site)/site.css. */
export default {
  content: ['./app/(admin)/**/*.{ts,tsx}', './components/admin/**/*.{ts,tsx}'],
  theme: { extend: { fontFamily: { display: ['var(--font-archivo)', 'sans-serif'], body: ['var(--font-archivo)', 'sans-serif'] } } },
};
