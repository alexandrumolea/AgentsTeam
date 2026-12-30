import Foundation

// Formatul datelor. Fișierele JSON le scriu agenții de mână, deci totul e tolerant:
// câmpurile lipsă au valori implicite, iar stările se citesc și fără diacritice.
// Formatul complet e descris în README.md.

/// destinatie.json: fraza, termenul și cele 8 arii (R1–R4 profesional, P1–P4 personal).
struct DestinatieFile: Codable {
    var fraza: String
    var directie: Directie?         // opțional: datele vechi, fără direcție, merg mai departe
    var termen: String              // AAAA-LL-ZZ
    var actualizat: String?
    var `public`: Bool?
    var arii: [Arie]
    /// Pagina ⌘3 de la zero (Alex, 2026-12-19): viziunea și obiectivele confirmate. Fără cheie, ⌘3 arată ecranul vechi.
    var obiective_noi: ObiectiveNoi?
}

/// `obiective_noi` din destinatie.json. Citire tolerantă: un câmp greșit sau gol înseamnă „nu apare”, nu eroare
/// (altfel tot fișierul n-ar mai putea fi citit). Validarea strictă e în `dest verifica`.
struct ObiectiveNoi: Codable, Equatable {
    struct Obiectiv: Codable, Equatable {
        var id: String?
        var titlu: String
        var cum_il_recunosc: String?
        var termen: String?
    }
    /// O strategie (Alex, 2026-12-26). `luna` (AAAA-LL) = e și direcția lunii aceleia.
    struct Strategie: Codable, Equatable {
        var id: String?
        var titlu: String
        var luna: String?
        /// „Direcția lunii ianuarie”, cu numele lunii din date.
        var directia: String? {
            luna.flatMap(ObiectiveNoi.nrLuna).map { "Direcția lunii \(Zile.luniLungi[$0 - 1])" }
        }
    }
    /// „2027-01” → 1; orice altceva → nil.
    static func nrLuna(_ s: String) -> Int? {
        guard s.wholeMatch(of: /[0-9]{4}-(0[1-9]|1[0-2])/) != nil else { return nil }
        return Int(s.suffix(2))
    }
    var revizuit: String?
    var viziune: [String]
    var obiective: [Obiectiv]
    /// nil când cheia lipsește, e greșită sau nu are nicio strategie cu titlu: pagina rămâne fără banda lor.
    var strategii: [Strategie]?

    private enum K: String, CodingKey { case revizuit, viziune, obiective, strategii }
    init(revizuit: String? = nil, viziune: [String] = [], obiective: [Obiectiv] = [], strategii: [Strategie]? = nil) {
        self.revizuit = revizuit; self.viziune = viziune; self.obiective = obiective; self.strategii = strategii
    }
    init(from decoder: Decoder) throws {
        let c = try? decoder.container(keyedBy: K.self)
        let zi = (try? c?.decodeIfPresent(String.self, forKey: .revizuit)) ?? nil
        revizuit = zi.flatMap { $0.count == 10 ? $0 : nil }
        viziune = ((try? c?.decodeIfPresent([String?].self, forKey: .viziune)) ?? nil)?
            .compactMap { $0?.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty } ?? []
        struct Brut: Decodable {
            var id, titlu, cum_il_recunosc, termen, luna: String?
            init(from decoder: Decoder) throws {
                let c = try? decoder.container(keyedBy: CodingKeys.self)
                func t(_ k: CodingKeys) -> String? {
                    ((try? c?.decodeIfPresent(String.self, forKey: k)) ?? nil)?.trimmingCharacters(in: .whitespacesAndNewlines).nilDacaGol
                }
                id = t(.id); titlu = t(.titlu); cum_il_recunosc = t(.cum_il_recunosc); termen = t(.termen); luna = t(.luna)
            }
            enum CodingKeys: String, CodingKey { case id, titlu, cum_il_recunosc, termen, luna }
        }
        obiective = (((try? c?.decodeIfPresent([Brut].self, forKey: .obiective)) ?? nil) ?? []).compactMap { b in
            guard let t = b.titlu else { return nil }
            return Obiectiv(id: b.id, titlu: t, cum_il_recunosc: b.cum_il_recunosc,
                            termen: b.termen.flatMap { $0.count == 10 && Store.fmt.date(from: $0) != nil ? $0 : nil })
        }
        let st = (((try? c?.decodeIfPresent([Brut].self, forKey: .strategii)) ?? nil) ?? []).compactMap { b in
            b.titlu.map { Strategie(id: b.id, titlu: $0, luna: b.luna.flatMap { ObiectiveNoi.nrLuna($0) != nil ? $0 : nil }) }
        }
        strategii = st.isEmpty ? nil : st
    }
}

extension String { var nilDacaGol: String? { isEmpty ? nil : self } }

/// Direcția lui Alex: ce face bine și cine e, pe fiecare fir, plus strategia principală.
/// Textul e al lui Alex: se scrie exact cum l-a spus.
struct Directie: Codable {
    struct Fir: Codable {
        var fac_bine: String?       // „Fac bine prin …”
        var sunt: String?           // „Sunt …”
        var randuri: [String] { [fac_bine, sunt].compactMap { $0 } }
    }
    var profesional: Fir?
    var personal: Fir?
    var strategie: String?
    var actualizat: String?
    var `public`: Bool?

    func fir(_ profesional: Bool) -> Fir? { profesional ? self.profesional : personal }
}

struct Arie: Codable, Identifiable {
    var id: String                  // R1…R4, P1…P4
    var titlu: String
    var scurt: String?              // numele scurt de pe harta lunii („Branding”)
    var termen: String?             // AAAA-LL-ZZ, sau null pentru „continuu”
    var termen_text: String?        // cum apare pe ecran: „31 dec”, „continuu”
    var stare: String?              // pe drum | atenție | deviat | atins | de definit
    var confirmat: Bool?            // false = formularea e încă „de definit cu Alex”
    var gata_inseamna: String?
    var procent: Double?            // doar pentru ariile cu o măsură (0–100); suma NU stă aici
    var `public`: Bool?

    var profesional: Bool { id.hasPrefix("R") }
    var esteConfirmata: Bool { confirmat ?? true }
    var atentie: Bool { norm(stare ?? "") == "atentie" || norm(stare ?? "") == "deviat" }
}

/// an.json: cele 13 luni, câte un rezultat pe fiecare fir.
struct AnFile: Codable {
    var luni: [LunaAn]
}

struct LunaAn: Codable, Identifiable {
    var luna: String                // AAAA-LL
    var profesional: Rezultat?
    var personal: Rezultat?
    var `public`: Bool?
    var id: String { luna }
}

struct Rezultat: Codable {
    var arie: String?               // R1…, P1…, „R+P” sau null (niciun rezultat planificat)
    var rezultat: String?
    var termen: Bool?               // true = luna în care expiră termenul unui reper
}

/// luni/AAAA-LL.json: luna în detaliu. Din v3 (D-111) fișierul nu mai are `pasi[]`: pașii sunt lucrurile
/// din `taskuri/` cu `luna` completată, iar Store îi pune aici la citire. Datele vechi (cu `pasi[]`) merg mai departe.
/// Planurile departamentelor nu stau aici, ci în `departamente.json` (un fișier de lună face luna „planificată”).
struct LunaFile: Codable {
    var luna: String
    var actualizat: String?
    var rezultat_final: String?
    var `public`: Bool?
    var saptamani: [Saptamana]
    var pasi: [Pas]

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        luna = try c.decode(String.self, forKey: .luna)
        actualizat = try c.decodeIfPresent(String.self, forKey: .actualizat)
        rezultat_final = try c.decodeIfPresent(String.self, forKey: .rezultat_final)
        `public` = try c.decodeIfPresent(Bool.self, forKey: .public)
        saptamani = try c.decode([Saptamana].self, forKey: .saptamani)
        pasi = try c.decodeIfPresent([Pas].self, forKey: .pasi) ?? []
    }
}

/// departamente.json: definiția fiecărui departament și planul lui pe luni, plus `pasi_alex`.
/// Numele, membrii și șeful NU stau aici: vin din ECHIPA.md (Categoria și săgețile). Id-ul = slug(Categorie).
struct DepartamenteFile: Decodable {
    var actualizat: String?
    var `public`: Bool?
    var departamente: [DepartamentPlan]
    /// id departament → id-urile pașilor lui Alex (și ai lui Tudor, Elena) care țin de el. Cheia „nota” e un text, se sare.
    var pasi_alex: [String: [String]]
    /// Modulul Personal (D-118): nu e un departament; ariile P1–P4 și Administrativ, cu obiectivul fiecăreia.
    var personal: PersonalPlan?

    private enum K: String, CodingKey { case actualizat, `public`, departamente, pasi_alex, personal }
    private struct Cheie: CodingKey {
        var stringValue: String; var intValue: Int? { nil }
        init(stringValue s: String) { stringValue = s }
        init?(intValue: Int) { nil }
    }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: K.self)
        actualizat = try c.decodeIfPresent(String.self, forKey: .actualizat)
        `public` = try c.decodeIfPresent(Bool.self, forKey: .public)
        departamente = try c.decodeIfPresent([DepartamentPlan].self, forKey: .departamente) ?? []
        var pa: [String: [String]] = [:]
        if c.contains(.pasi_alex) {
            let p = try c.nestedContainer(keyedBy: Cheie.self, forKey: .pasi_alex)
            for k in p.allKeys { if let v = try? p.decode([String].self, forKey: k) { pa[k.stringValue] = v } }
        }
        pasi_alex = pa
        personal = try? c.decodeIfPresent(PersonalPlan.self, forKey: .personal)
    }
}

struct PersonalPlan: Codable {
    struct ArieP: Codable, Identifiable { var id: String; var titlu: String?; var obiectiv: String?; var acum: String?; var confirmat: Bool? }
    var nume: String?
    var obiectiv: String?
    var confirmat: Bool?
    var ajuta: [String]?            // slug-urile agenților care ajută (Suzy, Vlad, Simona)
    var arii: [ArieP]?
    var obiceiuri: Obiceiuri?
    struct Obiceiuri: Codable { var nota: String?; var lista: [Obicei]? }
}

/// Un obicei zilnic (D-126): `departamente.json → personal.obiceiuri.lista`. Nu e un lucru: nu are termen și nu se închide.
struct Obicei: Codable, Identifiable {
    var id: String
    var titlu: String
    var arie: String?
    var facut_inseamna: String?
    var confirmat: Bool?            // true = Alex a confirmat „făcut înseamnă”; altfel „de confirmat cu tine”
    var zile: String?               // implicit „zilnic” (pentru mai târziu)
    var de_la: String?              // ziua de la care se numără
}

/// obiceiuri/AAAA-LL.json: bifele zilelor (scrise de aplicație) și pauzele (zilele care nu se numără).
struct ObiceiuriLuna: Codable {
    var luna: String
    var zile: [String: [String]]?
    var pauze: [String]?
}

/// azi.json → obiceiuri: momentul propus azi de ședință (Suzy).
struct MomentObicei: Codable {
    var id: String
    var moment: String?
    var durata_min: Int?
    var nota: String?
}

/// externe/<board>.json: instantaneul unui board Trello citit (WISE, Health), scris de cli/importa-board.mjs.
/// Aplicația doar îl citește; nimic nu se scrie pe board.
struct ExternFile: Codable {
    struct Card: Codable {
        var id: String
        var titlu: String
        var owner: String?          // alex | andreea | alex+andreea
        var lista: String?
        var stare: String           // action plan | mai târziu | în așteptare | închis | decizie
        var lucru: String?          // în lucru | de făcut (doar în action plan)
        var ordine: Int?
        var termen: String?
        var luna: String?           // doar luna, fără zi („Februarie” pe planul de social media)
        var inchis_la: String?
        var inchis_aprox: Bool?
        var ultima_activitate: String?
        var descriere: String?      // descrierea cardului din Trello, fără linkuri (opțional, importa-board.mjs)
        var sensibil: Bool?
        /// „Gata” apăsat în aplicație, încă nemutat pe Done în Trello (ziua). Se citește ca închis (`cardCitit` din reguli.mjs).
        var gata_local: String?

        /// Cardul cum îl citește aplicația: cu `gata_local`, închis în ziua aceea (aceeași regulă ca `cardCitit`).
        var citit: Card {
            guard let g = gata_local, stare != "închis" else { return self }
            var c = self
            c.stare = "închis"; c.inchis_la = g; c.inchis_aprox = false
            return c
        }
    }
    var board: String
    var importat: String?           // momentul importului, cu fusul orar
    var obiective: [String]?        // obiectivele board-ului (scrise de mână; Health → ["N2"]): rezerva cardurilor fără obiective
    var departament: String?
    var modul: String?              // „personal”
    var arie: String?
    var sensibil: Bool?
    var carduri: [Card]
}

/// De unde vine un pas citit de pe un board (pe pașii din Destinație e nil).
struct PasExtern: Codable, Equatable {
    var board: String
    var lista: String?
    var stare: String               // starea de board (ExternFile.Card.stare)
    var ordine: Int
    var aproximativ: Bool
    var importat: String?
    var modul: String?              // „personal” pentru Health
}

/// `tip` din departamente.json: doar „business” schimbă ceva; orice altă valoare, de orice tip, înseamnă departament.
enum TipDepartament: Decodable {
    case departament, business
    init(from d: Decoder) throws { self = (try? d.singleValueContainer().decode(String.self)) == "business" ? .business : .departament }
}

struct DepartamentPlan: Decodable, Identifiable {
    struct Luna: Codable { var luna: String; var rezultat: String?; var arii: [String]? }
    var id: String                  // slug(Categorie din ECHIPA.md): social-media, product…
    var tip: TipDepartament?        // business (The Wise): a doua grupă din coloană, în afara șinei din Echipa
    var nume: String?               // doar de rezervă; numele afișat vine din ECHIPA.md
    var oameni: String?             // fără agenți în ECHIPA.md (The Wise): „Alex și Andreea”
    var oameni_rol: String?         // „co-fondatori”
    var ajuta: [String]?            // slug-urile agenților care ajută
    var arii: [String]?
    var obiective: [String]?        // O1…, din docs/obiective.md
    var obiectiv: String?
    var gata_inseamna: String?
    var termen: String?             // AAAA-LL-ZZ pentru „gata înseamnă”; implicit, sfârșitul ultimei luni din plan
    var confirmat: Bool?
    var plan: [Luna]?
    var principii: Principii?       // ce știm deja că funcționează (Departamente.swift); citit tolerant, nu intră în export
    var `public`: Bool?

    var eBusiness: Bool { tip == .business }
}

/// taskuri/<id>.json: un lucru (task, idee, oportunitate, postare), deschis sau închis (v3.2).
/// Fișierele le scrie doar comanda `dest` (apps/destinatie/cli/dest.mjs); aici totul e tolerant.
struct Lucru: Codable, Identifiable {
    struct RandJurnal: Codable { var data: String?; var cine: String?; var text: String? }
    struct Inchis: Codable { var data: String?; var motiv: String?; var nota: String?; var inlocuit_de: String? }
    struct Intrebare: Codable { var text: String?; var optiuni: [String]?; var raspuns: String?; var data_raspuns: String? }
    struct Sursa: Codable { var canal: String?; var data: String?; var nota: String? }

    var id: String
    var tip: String?
    var titlu: String?
    var owner: String?
    var arie: String?
    var stare: String?
    var stare_din: String?
    var luna: String?
    var saptamana: String?
    var termen: String?
    var descriere: String?
    var intrebare: Intrebare?
    var depinde_de: [String]?
    var sursa: Sursa?
    var jurnal: [RandJurnal]?
    var legaturi: [String]?
    var departament: String?        // explicit; altfel se deduce (Store.departament)
    var inchis: Inchis?
    var sensibil: Bool?
    var `public`: Bool?
    var fixat: String?              // D-126: ziua până la care Tudor ține lucrul primul în banda lui
    var amanat: Int?                // D-126: de câte ori a apăsat Alex „+1 săpt” (ședința vede amânările repetate)
    var amanat_la: String?
    struct RaspunsExtern: Codable { var de_la: String?; var din: String? }
    var raspuns_extern: RaspunsExtern?
    // „Unul câte unul” (I-041): aceleași câmpuri ca pe Pas
    var ce_cere: String?
    var urmatorul_pas: String?
    var recomandare: String?
    var obiective: Legaturi?
    var de_ce: String?
    var pastrat: String?
    var decis: String?
    var nu_acum: Int?               // „Nu acum” din Unul câte unul: de câte ori (Alex, 2026-12-18)
    var nu_acum_la: String?

    var deschis: Bool { inchis == nil && norm(stare ?? "") != "inchis" }
    /// Pe ecranul lunii intră task-urile și postările; cele închise cu renunțat sau înlocuit ies din numărătoare (v3.5).
    var estePas: Bool {
        let t = tip ?? "task"
        guard t == "task" || t == "postare" else { return false }
        return deschis || norm(inchis?.motiv ?? "gata") == "gata"
    }

    /// Lucrul văzut ca pas v2, ca ecranele de azi să meargă neschimbate.
    func caPas(saptamani: [Saptamana]) -> Pas {
        let sapt = saptamana ?? termen.flatMap { t in saptamani.first { $0.de_la <= t && t <= $0.pana_la }?.id } ?? ""
        let o = owner.map { $0.prefix(1).uppercased() + $0.dropFirst() } ?? "?"
        return Pas(id: id, arie: arie, saptamana: sapt, text: titlu ?? id, owner: o, termen: termen,
                   stare: deschis ? (stare ?? "de făcut") : "gata",
                   unde_suntem: jurnal?.last?.text, public: `public`,
                   gata_la: deschis ? nil : inchis?.data, departament: departament, sensibil: sensibil,
                   fixat: fixat, alex_facut: alexFacut, amanat: amanat,
                   ce_cere: ce_cere, urmatorul_pas: urmatorul_pas, recomandare: recomandare, obiective: obiective, de_ce: de_ce,
                   pastrat: pastrat, decis: decis, nu_acum: nu_acum, nu_acum_la: nu_acum_la)
    }

    /// „Am făcut partea mea” (`dest raspunde <id> "Făcut"`): ziua ultimului rând „Făcut” al lui Alex, cât lucrul nu așteaptă iar după el.
    var alexFacut: String? {
        stare == "așteaptă după Alex" ? nil : jurnal?.last { $0.cine == "alex" && $0.text == "Făcut" }?.data
    }
}

struct Saptamana: Codable, Identifiable {
    var id: String                  // S1, S2…
    var de_la: String               // AAAA-LL-ZZ
    var pana_la: String
    var titlu: String               // „2–4 dec”
    var tema: String?
}

struct Pas: Codable, Identifiable {
    var id: String
    var arie: String?               // R1…P4 sau null (fără reper)
    var saptamana: String           // id-ul săptămânii
    var text: String
    var owner: String               // Alex sau numele agentului
    var termen: String?             // AAAA-LL-ZZ
    var stare: String               // gata | în lucru | așteaptă după Alex | de făcut | renunțat (Drop din ACUM)
    var unde_suntem: String?
    var `public`: Bool?
    var gata_la: String?            // AAAA-LL-ZZ: ziua în care s-a terminat (în „Făcute” stă în săptămâna ei)
    var departament: String?        // explicit; altfel se deduce (Store.departament)
    var sensibil: Bool? = nil       // D-111: nu iese în exportul „Cum mă organizez”; în aplicație se vede ca restul (Alex, 2026-12-18)
    var extern: PasExtern? = nil    // un card citit de pe un board (externe/); nu se scrie în fișiere
    var fixat: String? = nil        // D-126: ziua până la care Tudor îl ține primul în banda lui (ACUM)
    var alex_facut: String? = nil   // D-126: ziua în care Alex și-a făcut partea (pasul unui agent care aștepta după el)
    var amanat: Int? = nil          // D-126: de câte ori a fost amânat cu „+1 săpt”
    var amanat_la: String? = nil
    var renuntat_la: String? = nil  // D-126: ziua Drop-ului (`stare: "renunțat"`)
    // „Unul câte unul” (I-041, Radu, secțiunea 4): le scrie Tudor la ședință; `pastrat` și `decis` le scrie aplicația.
    var ce_cere: String? = nil      // „decizie” | „de făcut”
    var urmatorul_pas: String? = nil
    var recomandare: String? = nil
    var obiective: Legaturi? = nil  // { "O1": "puternică", "O5": "slabă" }; „deloc” = nu se mai leagă
    var de_ce: String? = nil
    var pastrat: String? = nil      // AAAA-LL-ZZ: Alex a apăsat „Îl păstrez” pe un pas care nu se mai leagă
    var decis: String? = nil        // ce a scris Alex la „Ce ai decis?”
    var nu_acum: Int? = nil         // „Nu acum” din Unul câte unul: de câte ori (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”)
    var nu_acum_la: String? = nil   // ultima zi

    /// Drop din ACUM: pasul iese din ACUM, din Luna și din numărătoare (la încărcare, Store.pasiRenuntati).
    var renuntat: Bool { norm(stare).hasPrefix("renunt") }

    /// Sensibil (aceeași regulă ca `esteSensibil` din cli/reguli.mjs): marcat, din P1 sau de pe board-ul Health.
    var esteSensibil: Bool { sensibil == true || arie == "P1" }
}

/// `obiective` de pe un pas: un obiect O1…O5 → legătura. Citit tolerant: altă formă (o listă, un text) = gol, nu o eroare de fișier.
struct Legaturi: Codable, Equatable {
    var v: [String: String]
    init(_ v: [String: String]) { self.v = v }
    init(from d: Decoder) throws { v = (try? d.singleValueContainer().decode([String: String].self)) ?? [:] }
    func encode(to e: Encoder) throws { var c = e.singleValueContainer(); try c.encode(v) }
}

/// azi.json: ziua, scrisă de ședința de dimineață. Aplicația scrie doar `bifat` și `gata_la`.
struct AziFile: Codable {
    var data: String
    var randuri: [RandAzi]
    var sedinta: String?            // D-126: numele agendei din sedinte/ („2026-12-08-0742”); o valoare nouă = ședință nouă
    var obiceiuri: [MomentObicei]?  // D-126: momentele propuse azi pentru obiceiuri
}

struct RandAzi: Codable, Identifiable {
    var pas: String?                // v2: id-ul pasului din luna curentă, dacă există
    var task: String?               // v3: același lucru, cu numele nou (aplicația le citește pe amândouă)
    var text: String
    var arie: String?
    var termen: String?
    var bifat: Bool
    var gata_la: String?            // scris de aplicație la bifare (ziua de azi), șters la debifare
    var obiectiv: String?           // D-126: O1–O4, ce obiectiv avansează rândul
    var lasat: Bool?                // D-126: Drop din ACUM (rândul nu mai apare)
    var nu_acum: Int?               // „Nu acum” din Unul câte unul, pe un rând fără lucru (Alex, 2026-12-18)
    var nu_acum_la: String?
    var amanat: Bool?               // D-126: „+1 săpt” (rândul iese din „Azi”; pasul stă în banda nouă)
    var id: String { pas ?? task ?? text }
    var lucru: String? { pas ?? task }
    /// Rândul încă e în „Azi”: nu a fost lăsat și nici amânat.
    var activ: Bool { lasat != true && amanat != true }
}

/// semnale.json: semnalele lui Tudor. Aplicația scrie doar `raspuns_alex`, `data_raspuns` și `stare`.
struct Semnal: Codable, Identifiable {
    var id: String
    var data: String
    var arie: String?
    var text: String                // `{asteapta}` devine „1 lucru” / „6 lucruri”: pașii lunii care așteaptă după Alex
    var stare: String               // deschis | închis
    var raspuns_alex: String?
    var data_raspuns: String?
    var `public`: Bool?
}

/// castiguri.json: ce s-a terminat și a mutat o arie.
struct Castig: Codable, Identifiable {
    var data: String
    var arie: String?
    var ce: String
    var cine: String
    var `public`: Bool?
    var id: String { data + ce }
}

// MARK: - Stări

enum StarePas: String, CaseIterable {
    case gata, lucru, alex, todo, late

    var eticheta: String {
        switch self {
        case .gata: "Gata"
        case .lucru: "În lucru"
        case .alex: "Așteaptă după tine"
        case .todo: "De făcut"
        case .late: "Întârziat"
        }
    }

    /// Citește starea scrisă de un agent, cu sau fără diacritice.
    static func din(_ s: String) -> StarePas {
        let n = norm(s)
        if n.hasPrefix("gata") || n == "atins" || n == "facut" { return .gata }
        if n.contains("lucru") { return .lucru }
        if n.contains("asteapta") || n == "alex" { return .alex }
        if n.contains("intarziat") || n.contains("blocat") || n.contains("ratat") { return .late }
        return .todo
    }
}

/// Fără diacritice, cu litere mici: „Așteaptă după Alex” → „asteapta dupa alex”.
func norm(_ s: String) -> String {
    s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "ro"))
        .trimmingCharacters(in: .whitespaces)
}

// MARK: - Alimentația (modulul Personal, sesiunea de sănătate: Simona)
// Fișierele le scrie Simona în <folderul de date>/nutritie/; aplicația doar le citește. Nu intră în export.

/// nutritie/zile/AAAA-LL-ZZ.json: o zi. Totalurile nu se scriu: aplicația le calculează (NutritieZi.total…).
struct NutritieZi: Codable, Identifiable {
    struct Tinte: Codable {
        var kcal: Double?               // ținta de calorii pe zi (ex. 2300)
        var saturate: Double?           // ținta de grăsimi saturate, în grame (ex. 16)
    }
    /// Un sport al zilei (2026-12-17, spec 8): kcal-ul lui se adaugă la ținta de calorii. Fără kcal sau ≤ 0 = ignorat.
    struct Sport: Codable {
        var nume: String?               // „alergare”, „sală”
        var kcal: Double?
    }
    struct Aliment: Codable {
        var nume: String
        var cantitate: String?          // „o felie mică”, „~150 g”
        var kcal: Double?
        var saturate: Double?           // grame
    }
    /// Un grup: o masă („Mic dejun”, „Prânz”, „Cină”) sau orice alt grup („Băuturi”).
    /// `alimente: []` = „de completat”, nu o greșeală.
    struct Masa: Codable {
        var nume: String
        var alimente: [Aliment]?
        var lista: [Aliment] { alimente ?? [] }
    }
    var data: String                    // AAAA-LL-ZZ
    var tinte: Tinte?
    var sport: [Sport]?                 // opțional; fișierele vechi nu-l au
    var mese: [Masa]?
    var nota: String?                   // rândul mic de jos; implicit „Estimări, nu sfat medical.”
    var id: String { data }
}

/// nutritie/alimente.json: lista „Ce îmi face bine”, pe rafturi.
struct AlimenteFile: Codable {
    struct Aliment: Codable, Identifiable {
        var id: String
        var nume: String
        var de_ce: String?              // motivul, pe scurt
        var cum: String?                // cum îl mănânci
        var poza: String?               // cale relativă la nutritie/ („img/ovaz.jpg”); lipsă = loc gol colorat
        var sursa_poza: String?         // numele fișierului de pe Wikimedia Commons
        var licenta: String?
    }
    struct Raft: Codable, Identifiable {
        var id: String
        var nume: String
        var culoare: String?            // g (verde) | t (turcoaz) | s (somon) | b (afine) | r (zmeură) | w (grâu) | m (prună, raftul „mese”)
        var nota: String?
        var alimente: [Aliment]?
    }
    var actualizat: String?
    var nota: String?
    var rafturi: [Raft]
}

// MARK: - La sală (modulul Personal, sesiunea de sănătate: Vlad)

/// sala/antrenamente.json: istoricul antrenamentelor (Vlad îl scrie; aplicația doar îl citește, nu intră în export).
/// Ordinea o face aplicația (cel mai nou primul), nu fișierul.
struct SalaFile: Codable {
    struct Antrenament: Codable {
        var data: String                // AAAA-LL-ZZ
        var ce: String?
        var grupe: [String]?
        var intensitate: String?        // „ușor” | „mediu” | „greu”; altceva = nu se arată
        var nota: String?
    }
    var antrenamente: [Antrenament]
}
