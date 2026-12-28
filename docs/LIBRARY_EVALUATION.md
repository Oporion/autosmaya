# Bibliotheken

| Bedarf | Entscheidung | Grund |
|---|---|---|
| Framework | Next.js 16 | Vercel ist schon der Hoster; Seiten kommen als fertiges HTML; Inhaltsaushandlung und Formulare ohne zweiten Server. Astro wäre schlanker, hätte aber die React-Verwaltung und die Serverteile umständlicher gemacht |
| Gestaltung öffentlich | eigenes CSS | eine Datei, keine Abhängigkeit, kein Vorlagen-Look |
| Bewegung | CSS und View Transitions | die Browser können es selbst; GSAP, Lenis und Motion entfallen öffentlich |
| Galerie | Scroll Snap und `<dialog>` | statt Swiper, Embla oder PhotoSwipe |
| Dialoge, Menü, Filter | Popover-API | statt Radix oder shadcn/ui |
| Suche | eigene Regeln, rund 60 Zeilen | bei weniger als 100 Fahrzeugen sind Meilisearch, Typesense oder Vektorsuche überflüssig |
| Formularprüfung | Zod, nur auf dem Server | ersetzt handgeschriebene Prüfungen; wird nicht an den Browser geschickt |
| Statistik | eigene Tageszähler | Plausible, Umami und Matomo brauchen Server oder Gebühren |
| Verwaltung | Tailwind, framer-motion, react-dropzone bleiben | funktionierender Bestand, getrennt vom öffentlichen CSS |

Entfernt: gsap, react-router, Express-Server samt Paketen, Vite.
