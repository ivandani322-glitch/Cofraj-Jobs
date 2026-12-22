# Cofraj Jobs: stare proiect
## Arhitectură
Site static (GitHub Pages) + Supabase (autentificare e-mail + parolă, Postgres cu RLS, stocare privată). Înlocuiește versiunea Python.
Fișiere: index.html, app.js, config.js, supabase.sql.
## Implementat
Login cu e-mail și parolă, profil, un CV PDF privat (încărcare/înlocuire/descărcare/ștergere), firme (adăugare, modificare, ștergere, căutare, duplicate).
## Configurare (o singură dată)
1. Creează un proiect pe supabase.com și rulează tot supabase.sql în SQL Editor.
2. Authentication > Users > Add user (Auto Confirm), apoi dezactivează "Allow new users to sign up".
3. Pune în config.js URL-ul proiectului și cheia anon/publishable (publice). Niciodată service_role.
4. Urcă fișierele în depozit; Settings > Pages > Deploy from a branch.
## Limite plan gratuit (verificate 22.12.2026)
500 MB bază de date, 1 GB fișiere, pauză după o săptămână de inactivitate.
## Variabile de mediu
Niciuna.
## Testat
Vezi raportul etapei. Netestat cu un proiect Supabase real, cu autentificare reală sau pe telefon.
## Rămas
Teste reale; statusuri și filtre; căutare automată; e-mailuri + Gmail cu aprobare; răspunsuri; proiecte non-UE; export/ștergere date, grafice.
