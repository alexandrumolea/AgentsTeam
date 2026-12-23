import Foundation

// Tab-urile ACUM și Obiceiuri (D-126): regulile. Aceleași ca în cli/acum.mjs (testate una față de alta în cli/teste/acum.test.mjs,
// prin `Destinatie --acum-cifre`, `--facute-cifre`, `--obiceiuri-cifre`). Specificația: team/radu/documente/destinatie-acum-v1.md.
// Merge pe ambele formate: v3 (taskuri/) și cel de azi (luni/*.json → pasi[]).

let ASTEAPTA = "așteaptă după Alex"

/// Starea scrisă de mână, în forma canonică (ca `stareDin` din acum.mjs).
func stareCanonica(_ s: String?) -> String {
    let n = norm(s ?? "")
    if n.hasPrefix("gata") || n == "atins" || n == "facut" || n == "inchis" { return "gata" }
    if n.contains("lucru") { return "în lucru" }
    if n.contains("asteapta") || n == "alex" { return ASTEAPTA }
    return "de făcut"
}

/// Un rând al listei ACUM sau o intrare din coș: un pas (formatul de azi), un lucru (v3), un rând din azi.json fără lucru
/// sau un card de pe board.
struct Element: Identifiable, Equatable {
    struct Inchis: Equatable { var data: String?; var aprox: Bool; var peZi: Bool }
    var id: String
    var text: String
    var owner: String?              // slug: alex, ana, alex+andreea; nil = de clasificat
    var ownerNume: String?
    var arie: String?
    var stare: String               // de făcut | în lucru | așteaptă după Alex | gata
    var termen: String?
    var saptamana: String?
    var luna: String?
    var data: String?               // termenul, altfel începutul săptămânii planificate
    var departament = "fara"        // id-ul departamentului, „personal” sau „fara”
    var categorie = "profesional"   // profesional | personal | administrativ
    var sursa = "destinatie"        // destinatie | wise | health
    var ordine = 0
    var fixat: String?
    var alexFacut: String?
    var sedinta: Int?               // rândul din azi.json (0…)
    var deblocheaza = false
    var blocat: String?
    var inchis: Inchis?
    var sensibil = false
    var relevanta = 0
    var undeSuntem: String?
    var descriere: String? = nil         // doar pe cardurile de board: descrierea din Trello (Focus mode, „Ce e de făcut”)
    var ultimaActivitate: String? = nil  // doar pe cardurile de board: ultima mișcare în Trello (AAAA-LL-ZZ)
    var obiectiveBoard: [String]? = nil  // doar pe cardurile de board: `obiective` din externe/<board>.json (rezerva, ex. Health → N2)
    var randAzi: Int?               // doar pe rândurile din azi.json fără lucru
    var deUnde: String? = nil       // Focus mode › Tot: luna, „Azi”, „Backlog” sau board-ul și lista (`deUnde` din acum.mjs)
    var amanat: Int? = nil          // de câte ori a fost amânat cu „+1 săpt” (fișa pasului)
    var nuAcum = 0                  // „Nu acum” din Unul câte unul: de câte ori (nu_acum) și ultima zi (nu_acum_la)
    var nuAcumLa: String? = nil
    // „Unul câte unul” (I-041): ce cere pasul și legătura cu obiectivele (Unul.swift)
    var ceCere: String? = nil       // decizie | de făcut (scris; sau o întrebare v3 deschisă = decizie); nil = de clasificat
    var ceCereScris: String? = nil  // doar ce a scris Tudor (cheia c2 din ordine)
    var urmatorulPas: String? = nil
    var recomandare: String? = nil
    var deCe: String? = nil
    var obiective: [(String, String)]? = nil   // O1…O5 → puternică / slabă / deloc, în ordine
    var pastrat: String? = nil
    var decis: String? = nil
    var intrebare: String? = nil    // v3: întrebarea deschisă
    var optiuni: [String] = []
    var legatura: String? = nil     // calculată, doar pe profesional

    static func == (a: Element, b: Element) -> Bool {
        a.id == b.id && a.text == b.text && a.stare == b.stare && a.termen == b.termen && a.sedinta == b.sedinta && a.inchis == b.inchis
            && a.owner == b.owner && a.alexFacut == b.alexFacut && a.fixat == b.fixat && a.ceCere == b.ceCere && a.legatura == b.legatura
            && a.urmatorulPas == b.urmatorulPas && a.pastrat == b.pastrat && a.decis == b.decis && a.relevanta == b.relevanta
            && a.categorie == b.categorie && a.undeSuntem == b.undeSuntem && a.deCe == b.deCe && a.recomandare == b.recomandare
            && a.nuAcum == b.nuAcum && a.nuAcumLa == b.nuAcumLa
            && a.descriere == b.descriere && a.ultimaActivitate == b.ultimaActivitate
    }

    var esteSintetic: Bool { id.hasPrefix("azi-") }
    var alMeu: Bool { owner == "alex" || owner == "alex+andreea" || (stare == ASTEAPTA && alexFacut == nil) }
    var areCasuta: Bool { sursa == "destinatie" && stare != "gata" && (owner == "alex" || stare == ASTEAPTA) && alexFacut == nil }
    /// Bifa = „gata” (al lui Alex) sau „am făcut partea mea” (un agent așteaptă după el).
    var parteaMea: Bool { owner != "alex" && stare == ASTEAPTA }
    var owneri: [String] { owner.map { $0.components(separatedBy: "+") } ?? ["de-clasificat"] }
}

/// Ziua de azi și săptămânile din jurul ei (`zileAcum` din acum.mjs).
struct ZileAcum {
    var azi: String
    var maine: String
    var luna: String
    var saptamani: [Saptamana]
    var sapt: (de_la: String, pana_la: String)
    var urmatoare: (de_la: String, pana_la: String)
    var curenta: String?
    var aria: Set<String> = []
    var atentie: Set<String> = []

    static func plus(_ s: String, _ n: Int) -> String {
        guard let d = Store.fmt.date(from: s), let x = Calendar(identifier: .gregorian).date(byAdding: .day, value: n, to: d) else { return s }
        return Store.fmt.string(from: x)
    }
    static func lunea(_ s: String) -> String {
        guard let d = Store.fmt.date(from: s) else { return s }
        let w = (Calendar(identifier: .gregorian).component(.weekday, from: d) + 5) % 7   // 0 = luni
        return plus(s, -w)
    }
    static func zileIntre(_ a: String, _ b: String) -> Int {
        guard let x = Store.fmt.date(from: a), let y = Store.fmt.date(from: b) else { return 0 }
        return Int((y.timeIntervalSince(x) / 86400).rounded())
    }
}

/// Filtrul (un singur predicat, pentru listă, contoare și coș). Între dimensiuni „și”, într-o dimensiune „sau”.
struct Filtru: Codable, Equatable {
    var ale_mele = false
    var azi = false
    var owner: [String] = []
    var departament: [String] = []
    var perioada: String? = nil     // azi | maine | saptamana | saptamana-viitoare | luna | urma | interval
    var de_la: String? = nil
    var pana_la: String? = nil
    var categorie: [String] = []
    var arie: [String] = []
    var stare: [String] = []
    var sursa: [String] = []

    init() {}
    init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        ale_mele = try c.decodeIfPresent(Bool.self, forKey: .ale_mele) ?? false
        azi = try c.decodeIfPresent(Bool.self, forKey: .azi) ?? false
        owner = try c.decodeIfPresent([String].self, forKey: .owner) ?? []
        departament = try c.decodeIfPresent([String].self, forKey: .departament) ?? []
        perioada = try c.decodeIfPresent(String.self, forKey: .perioada)
        de_la = try c.decodeIfPresent(String.self, forKey: .de_la)
        pana_la = try c.decodeIfPresent(String.self, forKey: .pana_la)
        categorie = try c.decodeIfPresent([String].self, forKey: .categorie) ?? []
        arie = try c.decodeIfPresent([String].self, forKey: .arie) ?? []
        stare = try c.decodeIfPresent([String].self, forKey: .stare) ?? []
        sursa = try c.decodeIfPresent([String].self, forKey: .sursa) ?? []
    }
    var gol: Bool { self == Filtru() }
    /// Doar meniurile (fără filtrele rapide): pentru „Resetează”.
    var areMeniuri: Bool { !owner.isEmpty || !departament.isEmpty || perioada != nil || !categorie.isEmpty || !arie.isEmpty || !stare.isEmpty || !sursa.isEmpty }
}

struct RandAcum: Identifiable {
    var e: Element
    var numar: Int
    var motive: [String]
    var id: String { e.id }
}

struct BandaAcum: Identifiable {
    var id: String                  // azi | urma | maine | saptamana | sapt:S3 | fara-data | mai-tarziu | board
    var randuri: [RandAcum]
    var toate: Int                  // câte are banda fără filtru
}

struct RezultatAcum {
    var benzi: [BandaAcum]
    var deschise = 0, toate = 0, teAsteapta = 0, urma = 0, aleMele = 0, azi = 0
    var ascunseAzi = 0
    var urmaToate = 0
}

struct Facute {
    var elemente: [Element]
    var profesional = 0, personal = 0, administrativ = 0
    var tu = 0, echipa = 0, deblocate = 0
    /// Ce a făcut Alex: pașii lui închiși în perioadă și cei la care și-a făcut partea (`alexFacut`), fiecare o dată;
    /// fără pașii închiși de agenți. Contorul „gata azi” din Unul câte unul (`ale_tale` din acum.mjs).
    var aleTale = 0
    var total: Int { elemente.count }
}

extension Store {
    // MARK: - Zilele

    var zileAcum: ZileAcum {
        let z = aziText
        let luna = String(z.prefix(7))
        let sapt = luni[luna]?.saptamani ?? []
        let ci = sapt.firstIndex { $0.de_la <= z && z <= $0.pana_la }
        let s0 = ci.map { (sapt[$0].de_la, sapt[$0].pana_la) } ?? (ZileAcum.lunea(z), ZileAcum.plus(ZileAcum.lunea(z), 6))
        let s1 = ci.flatMap { $0 + 1 < sapt.count ? (sapt[$0 + 1].de_la, sapt[$0 + 1].pana_la) : nil }
            ?? (ZileAcum.plus(s0.1, 1), ZileAcum.plus(s0.1, 7))
        var Z = ZileAcum(azi: z, maine: ZileAcum.plus(z, 1), luna: luna, saptamani: sapt, sapt: s0, urmatoare: s1, curenta: ci.map { sapt[$0].id })
        let l = an?.luni.first { $0.luna == luna }
        Z.aria = Set([l?.profesional?.arie, l?.personal?.arie].compactMap { $0 })
        Z.atentie = Set(arii.filter(\.atentie).map(\.id))
        return Z
    }

    private func relevanta(_ arie: String?, _ Z: ZileAcum) -> Int {
        guard let a = arie else { return -1 }
        return (Z.aria.contains(a) ? 1 : 0) + (Z.atentie.contains(a) ? 1 : 0)
    }

    /// Departamentul (filtrul) și categoria unui pas: aceleași reguli ca Personal (`ariePersonal`) și Departamente.
    private func depSiCategorie(_ p: Pas) -> (String, String) {
        let dep = p.extern != nil ? p.departament : departament(p)
        let ap = ariePersonal(p)
        let cat = ap == nil ? "profesional" : ap == "ADMIN" ? "administrativ" : "personal"
        return (dep ?? (ap != nil ? "personal" : "fara"), cat)
    }

    // MARK: - Blocat (v3.5, `motiveBlocare` din reguli.mjs), doar motivele (c) și (b)

    private func motiveBlocare(_ l: Lucru, _ dupaId: [String: Lucru], _ vizitate: inout Set<String>) -> [(tip: String, text: String)] {
        guard l.deschis, !vizitate.contains(l.id) else { return [] }
        vizitate.insert(l.id)
        defer { vizitate.remove(l.id) }
        let z = aziText
        var m: [(String, String)] = []
        func laAlex(_ x: Lucru) -> Bool { x.owner == "alex" || x.stare == ASTEAPTA }
        for id in l.depinde_de ?? [] {
            guard let d = dupaId[id] else { continue }
            var b = false
            if !d.deschis { b = d.inchis?.motiv == "renunțat" || d.inchis?.motiv == "înlocuit" }
            else {
                let inceputa: Bool = {
                    guard let lu = l.luna, let s = l.saptamana, let x = luni[lu]?.saptamani.first(where: { $0.id == s }) else { return false }
                    return x.de_la <= z
                }()
                b = d.stare == ASTEAPTA || !motiveBlocare(d, dupaId, &vizitate).isEmpty
                    || (d.termen != nil && l.termen != nil && d.termen! > l.termen!) || inceputa
            }
            if b { m.append(("c", "stă după \(d.titlu ?? d.id)" + (d.deschis && laAlex(d) ? ", pasul e al tău" : ""))) }
        }
        if let din = l.raspuns_extern?.din, ZileAcum.zileIntre(din, z) >= 5 {
            m.append(("b", "niciun răspuns din \(Zile.scurt(din)) (\(ZileAcum.zileIntre(din, z)) zile)"))
        }
        if let t = l.termen, t < z { m.append(("a", "termen trecut din \(Zile.scurt(t))" + (laAlex(l) ? ", pasul e al tău" : ""))) }
        return m
    }

    // MARK: - Elementele (`elemente` din acum.mjs)

    /// `tot` (Focus mode › Tot): și cardurile deschise de pe board-uri care nu sunt în action plan; restul aplicației nu le vede.
    func elemente(tot: Bool = false) -> [Element] {
        let Z = zileAcum, z = Z.azi
        let randuri = (azi?.data == z ? azi?.randuri : nil) ?? []
        // un rând lăsat (Drop) sau amânat (+1 săpt) nu mai e „din ședință”
        func rand(_ id: String) -> Int? { randuri.firstIndex { $0.lucru == id && $0.activ } }
        func deLa(_ luna: String?, _ s: String?) -> String? {
            guard let luna, let s else { return nil }
            return luni[luna]?.saptamani.first { $0.id == s }?.de_la
        }
        let dupaId = Dictionary(lucruri.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        let depinde = Set(lucruri.filter(\.deschis).flatMap { $0.depinde_de ?? [] })
        var out: [Element] = []
        var intrebari: [String: (String, [String])] = [:]
        let noi = obiectiveActive.noi
        func adauga(_ e0: Element, _ p: Pas) {
            var e = e0
            (e.departament, e.categorie) = depSiCategorie(p)
            let i = rand(e.id)
            if let i, randuri[i].bifat, e.stare != "gata", e.alexFacut == nil {
                e.inchis = .init(data: randuri[i].gata_la ?? z, aprox: false, peZi: true)
            }
            if e.inchis != nil { e.stare = "gata" }
            e.sedinta = i
            e.data = e.termen ?? deLa(e.luna, e.saptamana)
            e.deUnde = Store.deUnde(e, p, azi: z)
            e.amanat = p.amanat
            e.nuAcum = p.nu_acum ?? 0
            e.nuAcumLa = p.nu_acum_la
            Store.campuriUnul(&e, p, intrebare: intrebari[e.id])
            e.legatura = e.categorie == "profesional" || noi ? Store.legatura(e.obiective, pastrat: e.pastrat) : nil
            e.relevanta = e.legatura.map { Store.relevantaLegatura[$0] ?? 0 } ?? relevanta(e.arie, Z)
            out.append(e)
        }
        var vazute = Set<String>()
        // v3
        for l in lucruri where ["task", "postare", "oportunitate"].contains(l.tip ?? "task") {
            vazute.insert(l.id)     // și cele renunțate / înlocuite: rândul lor din azi.json nu devine un rând fără lucru
            guard l.deschis || norm(l.inchis?.motiv ?? "gata") == "gata" else { continue }
            var viz = Set<String>()
            let mb = motiveBlocare(l, dupaId, &viz).filter { $0.tip != "a" }
            let st = l.deschis ? stareCanonica(l.stare) : "gata"
            let facut = st != ASTEAPTA ? l.jurnal?.last(where: { $0.cine == "alex" && $0.text == "Făcut" })?.data : nil
            let p = l.caPas(saptamani: l.luna.flatMap { luni[$0]?.saptamani } ?? [])
            let q = l.intrebare.flatMap { $0.text != nil && $0.raspuns == nil ? $0 : nil }
            intrebari[l.id] = q.map { ($0.text!, $0.optiuni ?? []) }
            adauga(Element(id: l.id, text: l.titlu ?? l.id, owner: l.owner, ownerNume: l.owner.map { $0.prefix(1).uppercased() + $0.dropFirst() },
                           arie: l.arie, stare: st, termen: l.termen, saptamana: l.saptamana, luna: l.luna, fixat: l.fixat, alexFacut: facut,
                           deblocheaza: l.deschis && ((l.stare == ASTEAPTA && l.owner != "alex") || depinde.contains(l.id)),
                           blocat: mb.first?.text,
                           inchis: l.deschis ? nil : .init(data: l.inchis?.data, aprox: false, peZi: true),
                           sensibil: l.sensibil == true || l.arie == "P1", undeSuntem: l.jurnal?.last?.text), p)
        }
        // formatul de azi (pașii lăsați cu Drop nu sunt în `luni`; doar le ținem id-ul)
        for p in pasiRenuntati.values.joined() { vazute.insert(p.id) }
        for k in luni.keys.sorted() {
            for p in luni[k]!.pasi where !vazute.contains(p.id) {
                vazute.insert(p.id)
                let st = stareCanonica(p.stare)
                let owner = p.owner.isEmpty ? nil : EchipaLoader.cheie(p.owner)
                adauga(Element(id: p.id, text: p.text, owner: owner, ownerNume: p.owner.isEmpty ? nil : p.owner, arie: p.arie, stare: st,
                               termen: p.termen, saptamana: p.saptamana.isEmpty ? nil : p.saptamana, luna: k, fixat: p.fixat, alexFacut: p.alex_facut,
                               deblocheaza: st == ASTEAPTA && owner != "alex",
                               inchis: st == "gata" ? (p.gata_la.map { .init(data: $0, aprox: false, peZi: true) } ?? .init(data: p.termen, aprox: true, peZi: false)) : nil,
                               sensibil: p.sensibil == true || p.arie == "P1", undeSuntem: p.unde_suntem), p)
            }
        }
        // rândurile din azi.json fără lucru
        for (i, r) in randuri.enumerated() {
            if let id = r.lucru, vazute.contains(id) { continue }
            if !r.activ { continue }
            let p = Pas(id: "azi-\(i + 1)", arie: r.arie, saptamana: "", text: r.text, owner: "Alex", termen: r.termen, stare: "de făcut", public: false,
                        nu_acum: r.nu_acum, nu_acum_la: r.nu_acum_la)
            adauga(Element(id: p.id, text: r.text, owner: "alex", ownerNume: "Alex", arie: r.arie, stare: r.bifat ? "gata" : "de făcut",
                           termen: r.termen, luna: Z.luna,
                           inchis: r.bifat ? .init(data: r.gata_la ?? z, aprox: false, peZi: true) : nil,
                           sensibil: r.arie == "P1", randAzi: i), p)
            out[out.count - 1].sedinta = i
        }
        // board-urile: action plan și Done (cu `tot`, toate cele deschise)
        for f in externe {
            let b = EchipaLoader.cheie(f.board)
            for c in f.carduri where c.stare == "action plan" || c.stare == "închis" || tot {
                let inchis = c.stare == "închis"
                // luna, ca `lucruriExterne`: doar pe action plan (pe celelalte liste nu are lună)
                let luna: String? = inchis || c.stare != "action plan" ? nil : (c.termen ?? c.luna).map { max(String($0.prefix(7)), Z.luna) } ?? Z.luna
                let p = Pas(id: "\(b)-\(c.id)", arie: f.arie, saptamana: "", text: c.titlu, owner: c.owner ?? "", termen: c.termen,
                            stare: "de făcut", public: false, departament: f.departament,
                            extern: PasExtern(board: f.board, lista: c.lista, stare: c.stare, ordine: c.ordine ?? 0,
                                              aproximativ: c.inchis_aprox ?? false, importat: f.importat, modul: f.modul))
                adauga(Element(id: p.id, text: c.titlu, owner: c.owner, ownerNume: c.owner, arie: f.arie,
                               stare: inchis ? "gata" : stareCanonica(c.lucru ?? "de făcut"), termen: c.termen, luna: luna,
                               sursa: b, ordine: c.ordine ?? 0,
                               inchis: inchis ? .init(data: c.inchis_la ?? String((c.ultima_activitate ?? z).prefix(10)), aprox: c.inchis_aprox ?? false, peZi: true) : nil,
                               sensibil: (f.sensibil ?? false) || (c.sensibil ?? false) || f.arie == "P1",
                               descriere: c.descriere, ultimaActivitate: c.ultima_activitate,
                               obiectiveBoard: (f.obiective ?? []).isEmpty ? nil : f.obiective), p)
            }
        }
        return out
    }

    // MARK: - Benzile, ordinea, motivele

    static func banda(_ e: Element, _ Z: ZileAcum) -> String {
        if e.sedinta != nil { return "azi" }
        if e.sursa != "destinatie" { return "board" }
        let fix = (e.fixat ?? "") >= Z.azi && e.fixat != nil
        var b: String
        if let t = e.termen {
            if t == Z.azi { b = "azi" }
            else if t < Z.azi { b = "urma" }
            else if t == Z.maine { b = "maine" }
            else if t <= Z.sapt.pana_la { b = "saptamana" }
            else if t.prefix(7) == Z.luna { b = Z.saptamani.first { $0.de_la <= t && t <= $0.pana_la }.map { "sapt:\($0.id)" } ?? "fara-data" }
            else { b = "mai-tarziu" }
        } else if e.luna == nil || e.luna! > Z.luna { b = "mai-tarziu" }
        else if e.luna! < Z.luna { b = "urma" }
        else if let s = e.saptamana {
            let x = Z.saptamani.first { $0.id == s }
            b = x == nil || x!.de_la <= Z.sapt.pana_la ? "saptamana" : "sapt:\(s)"
        } else { b = "fara-data" }
        if fix && (b.hasPrefix("sapt:") || b == "fara-data" || b == "mai-tarziu") { b = "saptamana" }
        return b
    }

    /// Textul toast-ului de după „+1 săpt”: „Mutat în săptămâna 14–18 dec”, „Mutat pe mâine”, „Mutat în Mai târziu”.
    static func mutatIn(_ banda: String?, _ Z: ZileAcum) -> String {
        switch banda {
        case nil: return "Mutat"
        case "azi": return "Mutat pe azi"
        case "maine": return "Mutat pe mâine"
        case "saptamana": return "Mutat în săptămâna asta"
        case "urma": return "Mutat în Rămase din urmă"
        case "fara-data": return "Mutat în Fără dată"
        case "mai-tarziu": return "Mutat în Mai târziu"
        default:
            let s = Z.saptamani.first { "sapt:\($0.id)" == banda }
            return "Mutat în săptămâna \(s?.titlu ?? String(banda!.dropFirst(5)))"
        }
    }

    static func inainte(_ a: Element, _ b: Element, _ Z: ZileAcum, _ banda: String) -> Bool {
        if banda == "board" { return a.ordine != b.ordine ? a.ordine < b.ordine : a.id < b.id }
        if banda == "mai-tarziu" {
            let ta = a.termen ?? "9999", tb = b.termen ?? "9999"
            return ta != tb ? ta < tb : a.id < b.id
        }
        let chei: [(Int, Int)] = [
            (a.sedinta ?? 999, b.sedinta ?? 999),
            ((a.fixat ?? "") >= Z.azi && a.fixat != nil ? 0 : 1, (b.fixat ?? "") >= Z.azi && b.fixat != nil ? 0 : 1),
            (a.blocat != nil ? 1 : 0, b.blocat != nil ? 1 : 0),
            (a.deblocheaza ? 0 : 1, b.deblocheaza ? 0 : 1),
            (a.ceCereScris == "decizie" ? 0 : 1, b.ceCereScris == "decizie" ? 0 : 1),     // c2 (Unul câte unul)
            (a.owner == "alex" ? 0 : 1, b.owner == "alex" ? 0 : 1),
            (-a.relevanta, -b.relevanta),
        ]
        for (x, y) in chei where x != y { return x < y }
        let ta = a.termen ?? "9999", tb = b.termen ?? "9999"
        if ta != tb { return ta < tb }
        let la = a.stare == "în lucru" ? 0 : 1, lb = b.stare == "în lucru" ? 0 : 1
        if la != lb { return la < lb }
        return a.id < b.id
    }

    static func motive(_ e: Element, _ Z: ZileAcum) -> [String] {
        var m: [String] = []
        if e.sedinta != nil { m.append("din ședință") }
        if e.alexFacut != nil && e.stare != "gata" { m.append("ai făcut partea ta") }
        else if e.stare == ASTEAPTA && e.owner != "alex" && e.sursa == "destinatie" { m.append("\(e.ownerNume ?? "?") te așteaptă") }
        if let b = e.blocat { m.append(b) }
        if e.termen == Z.azi && e.sedinta == nil { m.append("termen azi") }
        else if let t = e.termen, t < Z.azi { m.append("din \(Zile.scurt(t))") }
        if let f = e.fixat, f >= Z.azi { m.append("fixat de Tudor") }
        if let a = e.arie, Z.aria.contains(a) { m.append("aria lunii") }
        else if let a = e.arie, Z.atentie.contains(a) { m.append("aria în atenție") }
        if e.stare == "în lucru" && e.alexFacut == nil { m.append("în lucru") }
        return Array(m.prefix(2))
    }

    // MARK: - Filtrul (`filtreaza` din acum.mjs)

    static func trece(_ e: Element, _ f: Filtru, _ Z: ZileAcum, cos: Bool = false) -> Bool {
        let data = cos ? (e.inchis?.peZi == true ? e.inchis?.data : nil) : e.data
        if f.ale_mele && !(cos ? (e.owner == "alex" || e.owner == "alex+andreea") : e.alMeu) { return false }
        if f.azi && !(cos ? data == Z.azi : (e.sedinta != nil || e.termen == Z.azi)) { return false }
        if !f.owner.isEmpty && !e.owneri.contains(where: f.owner.contains) { return false }
        if !f.departament.isEmpty && !f.departament.contains(e.departament) { return false }
        if !f.categorie.isEmpty && !f.categorie.contains(e.categorie) { return false }
        if !f.arie.isEmpty && !f.arie.contains(e.arie ?? "fara") { return false }
        if !f.sursa.isEmpty && !f.sursa.contains(e.sursa) { return false }
        if !cos && !f.stare.isEmpty {
            var s = [e.stare]
            if let t = e.termen, t < Z.azi { s.append("întârziat") }
            if e.blocat != nil { s.append("blocat") }
            if !s.contains(where: f.stare.contains) { return false }
        }
        if let p = f.perioada {
            let luna: String? = cos ? (e.inchis?.peZi == true ? data.map { String($0.prefix(7)) } : e.luna) : (data.map { String($0.prefix(7)) } ?? e.luna)
            let ok: Bool
            switch p {
            case "azi": ok = data == Z.azi
            case "maine": ok = data == Z.maine
            case "saptamana": ok = data.map { $0 >= Z.sapt.de_la && $0 <= Z.sapt.pana_la } ?? false
            case "saptamana-viitoare": ok = data.map { $0 >= Z.urmatoare.de_la && $0 <= Z.urmatoare.pana_la } ?? false
            case "luna": ok = luna == Z.luna
            case "urma": ok = !cos && (e.termen.map { $0 < Z.azi } ?? false)
            case "interval": ok = data.map { d in (f.de_la.map { d >= $0 } ?? true) && (f.pana_la.map { d <= $0 } ?? true) } ?? false
            default: ok = true
            }
            if !ok { return false }
        }
        return true
    }

    // MARK: - ACUM (`acum` din acum.mjs)

    func acum(_ filtru: Filtru, elemente el: [Element]? = nil) -> RezultatAcum {
        let Z = zileAcum
        let toate = (el ?? elemente()).filter { $0.stare != "gata" }
        var pe: [String: [Element]] = [:]
        for e in toate { pe[Store.banda(e, Z), default: []].append(e) }
        let ordine = ["azi", "urma", "maine", "saptamana"] + Z.saptamani.map { "sapt:\($0.id)" } + ["fara-data", "mai-tarziu", "board"]
        var r = RezultatAcum(benzi: [])
        var numar = 0
        for b in ordine {
            let l = (pe[b] ?? []).sorted { Store.inainte($0, $1, Z, b) }
            let vazute = l.filter { Store.trece($0, filtru, Z) }
            if b != "mai-tarziu" && b != "board" {
                for e in l {
                    r.toate += 1
                    if e.alMeu { r.aleMele += 1 }
                    if e.sedinta != nil || e.termen == Z.azi { r.azi += 1 }
                }
                for e in vazute {
                    r.deschise += 1
                    if e.stare == ASTEAPTA { r.teAsteapta += 1 }
                    if b == "urma" { r.urma += 1 }
                }
            }
            guard !vazute.isEmpty else { continue }
            r.benzi.append(BandaAcum(id: b, randuri: vazute.map { e in numar += 1; return RandAcum(e: e, numar: numar, motive: Store.motive(e, Z)) }, toate: l.count))
        }
        r.ascunseAzi = (pe["azi"] ?? []).filter { $0.sedinta != nil && !Store.trece($0, filtru, Z) }.count
        r.urmaToate = (pe["urma"] ?? []).count
        return r
    }

    // MARK: - Coșul (`facute` din acum.mjs)

    func facute(_ filtru: Filtru, perioada: String = "luna", deLa: String? = nil, elemente el: [Element]? = nil) -> Facute {
        let Z = zileAcum
        let toate = el ?? elemente()
        func inPerioada(_ e: Element) -> Bool {
            let d = e.inchis?.peZi == true ? e.inchis?.data : nil
            if let deLa { return d.map { $0 >= deLa } ?? false }
            switch perioada {
            case "azi": return d == Z.azi
            case "saptamana": return d.map { $0 >= Z.sapt.de_la && $0 <= Z.sapt.pana_la } ?? false
            case "luna": return (d.map { String($0.prefix(7)) } ?? e.luna) == Z.luna
            default: return true
            }
        }
        let l = toate.filter { e in
            e.stare == "gata" && e.inchis != nil && (e.sursa == "destinatie" || e.owner == "alex" || e.owner == "alex+andreea")
                && inPerioada(e) && Store.trece(e, filtru, Z, cos: true)
        }.sorted { a, b in
            let da = a.inchis?.data ?? "", db = b.inchis?.data ?? ""
            return da != db ? da > db : a.id < b.id
        }
        var r = Facute(elemente: l)
        for e in l {
            switch e.categorie { case "personal": r.personal += 1; case "administrativ": r.administrativ += 1; default: r.profesional += 1 }
            if e.owner == "alex" || e.owner == "alex+andreea" { r.tu += 1 }
        }
        r.echipa = l.count - r.tu
        var f2 = filtru; f2.azi = false; f2.perioada = nil
        let deb = toate.filter { e in
            guard let a = e.alexFacut else { return false }
            let ok: Bool
            if let deLa { ok = a >= deLa }
            else {
                switch perioada {
                case "azi": ok = a == Z.azi
                case "saptamana": ok = a >= Z.sapt.de_la && a <= Z.sapt.pana_la
                case "luna": ok = a.hasPrefix(Z.luna)
                default: ok = true
                }
            }
            return ok && Store.trece(e, f2, Z, cos: true)
        }
        r.deblocate = deb.count
        r.aleTale = Set(l.filter { $0.owner == "alex" || $0.owner == "alex+andreea" }.map(\.id) + deb.map(\.id)).count
        return r
    }

    // MARK: - Obiceiurile (`ritm` din acum.mjs)

    struct RitmObicei {
        var id: String
        var azi: Bool
        var din: Int
        var zile: Int
        var serie: Int
        var total: Int
        var ultimele7: [(zi: String, facut: Bool, pauza: Bool)]
    }

    var listaObiceiuri: [Obicei] { departamente?.personal?.obiceiuri?.lista ?? [] }

    func bifeObicei(_ id: String) -> (zile: Set<String>, pauze: Set<String>) {
        var z = Set<String>(), p = Set<String>()
        for o in obiceiuri.values {
            for (k, l) in o.zile ?? [:] where l.contains(id) { z.insert(k) }
            for x in o.pauze ?? [] { p.insert(x) }
        }
        return (z, p)
    }

    func ritm(_ ob: Obicei) -> RitmObicei {
        let z = aziText
        let (zile, pauze) = bifeObicei(ob.id)
        let prima = ob.de_la ?? obiceiuri.keys.sorted().first.map { $0 + "-01" }
        func conteaza(_ d: String) -> Bool { !pauze.contains(d) && (prima.map { d >= $0 } ?? true) }
        let azi = zile.contains(z)
        let sf = azi ? z : ZileAcum.plus(z, -1)
        var n = 0, m = 0
        for i in 0..<7 {
            let d = ZileAcum.plus(sf, -i)
            guard conteaza(d) else { continue }
            m += 1
            if zile.contains(d) { n += 1 }
        }
        var serie = 0
        var ratate: [String] = []
        if let prima {
            var d = sf
            while d >= prima {
                defer { d = ZileAcum.plus(d, -1) }
                if pauze.contains(d) { continue }
                if zile.contains(d) { serie += 1; continue }
                if ratate.contains(where: { ZileAcum.zileIntre(d, $0) < 7 }) { break }
                ratate.append(d)
            }
        }
        let u7 = (0..<7).reversed().map { i -> (String, Bool, Bool) in
            let d = ZileAcum.plus(z, -i); return (d, zile.contains(d), pauze.contains(d))
        }
        return RitmObicei(id: ob.id, azi: azi, din: n, zile: m, serie: serie, total: zile.filter { $0 <= z }.count,
                          ultimele7: u7.map { (zi: $0.0, facut: $0.1, pauza: $0.2) })
    }

    func bifeLuna(_ luna: String) -> Int { (obiceiuri[luna]?.zile ?? [:]).values.reduce(0) { $0 + $1.count } }

    /// Momentul propus azi de ședință (azi.json → obiceiuri).
    func moment(_ id: String) -> MomentObicei? { azi?.data == aziText ? azi?.obiceiuri?.first { $0.id == id } : nil }
}

// MARK: - Ședința de dimineață (sedinte/AAAA-LL-ZZ-HHMM.md)

/// Agenda unei rulări, citită cu un parser mic: front matter (`data`, `ora`, `tip`), secțiunile `##`, sub-secțiunile `###`,
/// paragrafe, liste `-` și `1.`, **bold**, *italic*, linkuri, `{id}` (legătura cu un lucru sau un obicei) și `{sensibil}` (citit și scos din text; nu mai acoperă nimic, Alex 2026-12-18).
struct Sedinta: Identifiable, Equatable {
    struct Rand: Equatable, Identifiable {
        enum Fel: Equatable { case paragraf, punct, numar(String), subtitlu }
        var id: Int
        var fel: Fel
        var text: String            // Markdown inline, fără jetoane
        var leg: String?            // {d37}, {T-111}, {o1}
        var sensibil: Bool
    }
    struct Sectiune: Equatable, Identifiable {
        var id: Int
        var titlu: String
        var sensibil: Bool
        var randuri: [Rand]
    }
    var id: String                  // numele fișierului, fără .md
    var data: String
    var ora: String
    var tip: String
    var sectiuni: [Sectiune]

    static func citeste(_ text: String, nume: String) -> Sedinta {
        var data = String(nume.prefix(10)), ora = "", tip = "sedinta"
        var linii = text.components(separatedBy: "\n")
        if linii.first?.trimmingCharacters(in: .whitespaces) == "---", let sf = linii.dropFirst().firstIndex(where: { $0.trimmingCharacters(in: .whitespaces) == "---" }) {
            for l in linii[1..<sf] {
                let p = l.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
                guard p.count == 2 else { continue }
                let v = p[1].components(separatedBy: "#")[0].trimmingCharacters(in: .whitespaces).trimmingCharacters(in: CharacterSet(charactersIn: "\"'"))
                switch p[0] { case "data": data = v; case "ora": ora = v; case "tip": tip = v; default: break }
            }
            linii = Array(linii[(sf + 1)...])
        }
        if ora.isEmpty, nume.count >= 15 { ora = "\(nume.dropFirst(11).prefix(2)):\(nume.dropFirst(13).prefix(2))" }
        var sec: [Sectiune] = []
        var n = 0
        func jetoane(_ s: String) -> (String, String?, Bool) {
            var t = s.trimmingCharacters(in: .whitespaces), leg: String?, sens = false
            while let r = t.range(of: #"\s*\{([A-Za-z0-9-]+)\}\s*$"#, options: .regularExpression) {
                let tok = t[r].trimmingCharacters(in: CharacterSet(charactersIn: " {}"))
                if tok == "sensibil" { sens = true } else { leg = leg ?? tok }
                t = String(t[..<r.lowerBound])
            }
            return (t, leg, sens)
        }
        var paragraf: [String] = []
        func inchideParagraf() {
            guard !paragraf.isEmpty, !sec.isEmpty else { paragraf = []; return }
            let (t, l, s) = jetoane(paragraf.joined(separator: " "))
            n += 1; sec[sec.count - 1].randuri.append(Rand(id: n, fel: .paragraf, text: t, leg: l, sensibil: s))
            paragraf = []
        }
        for l0 in linii {
            let l = l0.trimmingCharacters(in: .whitespaces)
            if l.hasPrefix("## ") {
                inchideParagraf()
                let (t, _, s) = jetoane(String(l.dropFirst(3)))
                n += 1; sec.append(Sectiune(id: n, titlu: t, sensibil: s, randuri: []))
            } else if l.hasPrefix("### ") {
                inchideParagraf()
                guard !sec.isEmpty else { continue }
                let (t, leg, s) = jetoane(String(l.dropFirst(4)))
                n += 1; sec[sec.count - 1].randuri.append(Rand(id: n, fel: .subtitlu, text: t, leg: leg, sensibil: s))
            } else if l.hasPrefix("- ") || l.hasPrefix("* ") {
                inchideParagraf()
                guard !sec.isEmpty else { continue }
                let (t, leg, s) = jetoane(String(l.dropFirst(2)))
                n += 1; sec[sec.count - 1].randuri.append(Rand(id: n, fel: .punct, text: t, leg: leg, sensibil: s))
            } else if let r = l.range(of: #"^\d+\.\s"#, options: .regularExpression) {
                inchideParagraf()
                guard !sec.isEmpty else { continue }
                let (t, leg, s) = jetoane(String(l[r.upperBound...]))
                n += 1; sec[sec.count - 1].randuri.append(Rand(id: n, fel: .numar(String(l[..<r.upperBound]).trimmingCharacters(in: .whitespaces)), text: t, leg: leg, sensibil: s))
            } else if l.isEmpty {
                inchideParagraf()
            } else {
                paragraf.append(l)
            }
        }
        inchideParagraf()
        return Sedinta(id: nume, data: data, ora: ora, tip: tip, sectiuni: sec)
    }

    /// Markdown inline (bold, italic, linkuri) → AttributedString; dacă nu se poate citi, textul simplu.
    static func inline(_ s: String) -> AttributedString {
        (try? AttributedString(markdown: s, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace))) ?? AttributedString(s)
    }
}
