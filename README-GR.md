# GKARAS ROBOTICS – Render + JSONBin

## Περιεχόμενα
- `index.html`: Η τροποποιημένη εφαρμογή.
- `server.js`: Backend που κρατά το Master Key κρυφό και επικοινωνεί με JSONBin.
- `package.json`: Εξαρτήσεις Node.js.
- `render.yaml`: Ρύθμιση ανάπτυξης στο Render.

## Σημαντικό
Η εφαρμογή περιμένει το Render service URL:
`https://gkaras-robotics-api.onrender.com`

Κατά τη δημιουργία του Render Web Service χρησιμοποίησε ακριβώς το όνομα:
`gkaras-robotics-api`

## Ρύθμιση JSONBin
1. Δημιούργησε ένα νέο Private Bin στο JSONBin με αρχικό περιεχόμενο `{}`.
2. Αντέγραψε το Bin ID.
3. Στο Render → Environment πρόσθεσε:
   - `JSONBIN_MASTER_KEY`: το Master Key σου
   - `JSONBIN_BIN_ID`: το Bin ID
   - `ALLOWED_ORIGIN`: το πλήρες GitHub Pages origin, π.χ. `https://USERNAME.github.io`
4. Μην βάλεις ποτέ το Master Key στο `index.html` ή σε δημόσιο GitHub repository.

## GitHub Pages
Αντικατάστησε το υπάρχον HTML της εφαρμογής με το `index.html` από αυτό το πακέτο.
