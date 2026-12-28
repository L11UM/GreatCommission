/** Holds the site build until the test database and its accounts are ready. */
for (let attempt = 0; attempt < 240; attempt++) {
  try {
    if ((await fetch("http://127.0.0.1:54330/sent")).ok) process.exit(0);
  } catch {}
  await new Promise((resolve) => setTimeout(resolve, 500));
}
process.exit(1);
