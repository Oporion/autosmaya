for (let i = 0; i < 50; i++) { try { await fetch(`${process.argv[2]}/__state`); process.exit(0); } catch { await new Promise((r) => setTimeout(r, 200)); } }
process.exit(1);
