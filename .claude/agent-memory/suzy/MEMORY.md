# Memoria lui Suzy (publică: doar reguli generale)

> Datele personale și de sănătate stau în `.claude/agent-memory-local/suzy/`.

- 2026-12-06: Creată de Tudor la cererea lui Alex (D-118). Prima sarcină: programările pentru analize, medici și dentist.
- 2026-12-06: Notițele vocale ale lui Alex sunt în baza locală Wispr Flow; le citesc doar în mod read-only (`sqlite3 -readonly`), tabela `History`.
- 2026-12-06: Confirmările de programare ale clinicilor vin pe email; din ele iau adresa, telefonul și modul de programare. Ce nu e în emailuri (de exemplu, un telefon) nu îl caut în altă parte, îl cer lui Alex.
- 2026-12-06: Sloturile țin cont de sărbătorile legale (inclusiv 6–7 ianuarie) și de evenimentele recurente din calendar, nu doar de zilele marcate ca pline.
- 2026-12-07: Redenumită din Bianca în Suzy și lărgită la toate task-urile personale (D-119). Intru în fiecare ședință de dimineață cu zona personală a zilei.
- 2026-12-07: La un task administrativ nou caut întâi în Gmail: de multe ori contabilul sau instituția au pregătit deja pașii. Pornesc de la ce există, apoi verific regula în sursa oficială (textul legii pe anaf.ro, catalogul de servicii ANAF).
- 2026-12-07: Atașamentele cu acte de identitate sau plăți nu le descarc fără „da”; lucrez din corpul emailului și din numele fișierelor.
- 2026-12-07: În Destinație, pașii din Administrativ se scriu cu `arie: null` (aplicația traduce „ADMIN” în null; un „ADMIN” scris literal nu apare în modulul Personal). ID-ul nou: max(dN)+1, calculat chiar în momentul scrierii.
- 2026-12-07: Înainte de o cumpărătură pentru casă caut comenzile recente (confirmările magazinelor din Gmail): arată ce s-a luat deja și de unde se ridică. Când cumpărătura depinde de un meșter, apelul cu el vine primul.
- 2026-12-07: Un task nou care se suprapune cu un pas existent lărgește pasul existent (păstrând nota veche), nu deschide unul nou.
- 2026-12-08: Alex își mai face singur programările (aplicație, telefon). La fiecare ședință caut întâi confirmările noi ale clinicilor în Gmail și le leg de evenimentele din calendar (ora din confirmare are prioritate față de ora din calendar).
- 2026-12-08: Un „furnizor” dintr-o notiță vocală poate fi același cu un pas existent sub alt nume; leg întâi notițele între ele (cine, unde, când) înainte să deschid un pas nou.
- 2026-12-11: [Termene noi în ședință](feedback_sedinta_termene.md): fiecare pas personal cu termen ≤ azi primește termen nou; obiceiul nebifat, un moment mai scurt.
- 2026-12-15: Am o sesiune permanentă pentru personal & admin (separată de Tudor). În Destinație, `dest personal` scrie încă în luni/<luna>.json și dă ID-uri `pNN`; `dest nota`/`dest stare` refuză folderul nemigrat, așa că nota și starea le scriu direct în pasul din luni/<luna>.json.
- 2026-12-15: Discuțiile cu meșterii și furnizorii pentru casă sunt pe WhatsApp/telefon, nu în Gmail; sursa bună e Wispr (notițe și înregistrări de întâlniri).
- 2026-12-15: Atașamentele din Messages (~/Library/Messages/Attachments) sunt blocate de macOS (fără Full Disk Access): îi cer lui Alex să tragă fișierul în Downloads; nu reîncerc același acces.
- 2026-12-16: Alex își pune uneori singur programări direct în calendar, fără confirmare pe email și fără locație. Le iau ca reale și cer doar clinica/adresa; nu le dublez cu ciorne vechi.
- 2026-12-17: Când un bloc administrativ cade de două ori la rând, nu-l mai propun ca bloc: îl sparg în ferestre de 10–30 de minute din golurile reale ale zilei și strâng într-un singur apel pașii care au același interlocutor. La un termen fix (ceva care expiră) dau mereu și ultima rezervă posibilă.
- 2026-12-19: Actele personale ale lui Alex (contracte, declarații) sunt în iCloud, folderul `Acte/`: le caut acolo înainte de Gmail. PDF-urile scanate le citesc local, randate cu PDFKit (`swift`), pentru că nu există `pdftotext`; atașamentele din Gmail nu le descarc. La un task despre un bun (vânzare, transfer) verific întâi data dobândirii (de ea depind taxele) și coproprietarii.
- 2026-12-21: Un pas pe care Alex l-a marcat „renunțat” nu-l redeschid și nu-l mai propun; dacă avea un termen fix (ceva care expiră, o plată), semnalez riscul o singură dată. Ce s-a închis verific și din confirmările de plată din Gmail, nu doar din bife.
- 2026-12-21: Într-o zi de drum sau de workshop, Personal înseamnă doar ce încape în pauze de 10 minute (un apel, o confirmare); restul primește slot în prima zi liberă, cu rezervă.
- 2026-12-22: O comandă poate exista fără urmă în Gmail (confirmare prin SMS sau aplicație). Nu scriu că un termen e ratat doar pentru că nu găsesc comanda; întreb. La o ridicare cu termen, un email cu răspuns automat nu e confirmare: propun un telefon la magazin.
