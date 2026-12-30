import Foundation

// „Unul câte unul” (I-041): pachetul, cardul, ceasul și scrierile. Logica: team/radu/documente/destinatie-unul-cate-unul-v1.md;
// designul: team/ioana/documente/destinatie-unul-cate-unul-v1.md. Aceleași reguli în cli/acum.mjs (`pachet`, `card`, `timp`),
// comparate în cli/teste/unul.test.mjs prin `Destinatie --pachet-cifre` și `--timp-cifre`.

/// Un card din pachet: elementul din ACUM plus ce se arată pe card.
struct CardUnul: Identifiable {
    var e: Element
    var banda: String
    var motive: [String]
    var tip: String                     // decizie | de făcut | de clasificat
    var ceEDeFacut: String?
    var recomandare: String?
    var optiuni: [String]
    var obiective: [(String, String)]?  // O1…O5 → puternică / slabă / deloc (pe profesional; rezerva: ale departamentului, „slabă”)
    var rezerva: String?                // id-ul departamentului din care vin obiectivele de rezervă
    var principal: String?
    var legatura: String?               // puternică | slabă | deloc | nil (neclasificat, sau personal)
    var nuSeMaiLeaga: Bool
    var nuAcum = 0                      // de câte ori a apăsat Alex „Nu acum” (nu_acum); de la 3, cardul întreabă „Îl mai facem?”
    var id: String { e.id }
    var ilMaiFacem: Bool { nuAcum >= 3 }
    var decizie: Bool { tip == "decizie" }
}

/// Comutatorul pachetului (Radu, secțiunea 1).
enum CePachet: String, CaseIterable {
    case profesional, personal, toate
    var categorii: [String] {
        switch self {
        case .profesional: ["profesional"]
        case .personal: ["personal", "administrativ"]
        case .toate: ["profesional", "personal", "administrativ"]
        }
    }
    var eticheta: String { switch self { case .profesional: "Profesional"; case .personal: "Personal"; case .toate: "Toate" } }
}

/// Filtrele din Focus mode, combinate: Azi / Tot × Profesional / Personal / Toate × departament (Alex, 2026-12-20).
struct FiltruUnul: Equatable {
    var ce: CePachet = .profesional
    var departament: String? = nil
    var tot = false
}

/// Un obiectiv pe care se clasifică pașii: cheia din date (N1), eticheta de pe ecran (aceeași cheie: „O1” ar fi intrat în
/// coliziune cu O1 vechi din istoricul timpului),
/// numele scurt de pe card și titlul întreg (tooltip).
struct ObiectivActiv: Equatable { var id: String; var eticheta: String; var scurt: String; var titlu: String }

/// Obiectivele (Alex, 2026-12-22: „reclasifică task-urile după noile obiective”). Lista vine din destinatie.json › obiective_noi
/// (`Store.obiectiveActive`); cele vechi, O1–O5 (docs/obiective.md), rămân doar când lipsește cheia și ca nume pentru istoricul
/// timpului de dinainte („obiective vechi”).
enum Obiective {
    static let vechi = ["O1", "O2", "O3", "O4", "O5"]
    /// Numele scurte vechi (Ioana 3.4, alese de Tudor pe 2026-12-18).
    static let scurtVechi = ["O1": "Coach extraordinar", "O2": "Mai valoros, fără să mă îngrop", "O3": "Sisteme de educație care aduc bani",
                             "O4": "Echipă vie și smart", "O5": "Compound effect"]

    /// Numele scurt al unui obiectiv nou: titlul până la prima explicație („ pentru că”, „, care”, „ care ”, „, ”), cum îl recunoaște
    /// Alex (exemplu inventat): „Un atelier pe lună cu echipa, pentru că așa învățăm” → „Un atelier pe lună cu echipa”.
    static func scurtDin(_ t: String) -> String {
        var s = t
        for sep in [" pentru că", " pentru ca ", ", care", " care ", ", ", ". "] {
            if let r = s.range(of: sep), s.distance(from: s.startIndex, to: r.lowerBound) >= 12 { s = String(s[..<r.lowerBound]) }
        }
        return s.trimmingCharacters(in: CharacterSet(charactersIn: " .,;:"))
    }
}

extension Store {
    /// Obiectivele active (`obiectiveActive` din cli/reguli.mjs): din obiective_noi (doar cele cu id, în ordinea din listă; `noi`
    /// = se leagă toate categoriile, N2 e personal), altfel O1–O5, doar pe profesional.
    var obiectiveActive: (noi: Bool, lista: [ObiectivActiv]) {
        if let o = destinatie?.obiective_noi {
            let l = o.obiective.filter { $0.id != nil }.map { x in
                ObiectivActiv(id: x.id!, eticheta: x.id!, scurt: Obiective.scurtDin(x.titlu), titlu: x.titlu)
            }
            return (true, l)
        }
        return (false, Obiective.vechi.map { ObiectivActiv(id: $0, eticheta: $0, scurt: Obiective.scurtVechi[$0] ?? $0, titlu: echipa.obiective[$0] ?? Obiective.scurtVechi[$0] ?? $0) })
    }
    /// Un obiectiv după cheie: activ, altfel unul vechi (istoricul timpului), cu cheia ca etichetă.
    func obiectiv(_ id: String) -> ObiectivActiv {
        obiectiveActive.lista.first { $0.id == id }
            ?? ObiectivActiv(id: id, eticheta: id, scurt: Obiective.scurtVechi[id] ?? id, titlu: echipa.obiective[id] ?? Obiective.scurtVechi[id] ?? id)
    }
}

extension Store {
    // MARK: - Câmpurile și legătura (`ceCereCanonic`, `legatura` din cli/reguli.mjs)

    static let relevantaLegatura = ["puternică": 2, "slabă": 0, "deloc": -1]

    static func ceCere(_ s: String?) -> String? {
        let n = norm(s ?? "")
        return n == "decizie" ? "decizie" : (n == "de facut" || n == "de-facut") ? "de făcut" : nil
    }
    static func legaturaCanonica(_ s: String) -> String? {
        switch norm(s) { case "puternica": "puternică"; case "slaba": "slabă"; case "deloc": "deloc"; default: nil }
    }
    static func obiectiveCanonice(_ o: [String: String]?) -> [(String, String)]? {
        guard let o else { return nil }
        let l = o.keys.sorted().compactMap { k in legaturaCanonica(o[k]!).map { (k, $0) } }
        return l.isEmpty ? nil : l
    }
    /// Legătura cardului: o puternică → puternică; altfel o slabă → slabă; toate „deloc” → deloc (cu `pastrat` → slabă); fără → nil.
    static func legatura(_ o: [(String, String)]?, pastrat: String?) -> String? {
        guard let v = o?.map(\.1), !v.isEmpty else { return nil }
        if v.contains("puternică") { return "puternică" }
        if v.contains("slabă") { return "slabă" }
        return pastrat != nil ? "slabă" : "deloc"
    }
    static func principal(_ o: [(String, String)]?) -> String? {
        for l in ["puternică", "slabă", "deloc"] { if let k = o?.first(where: { $0.1 == l })?.0 { return k } }
        return nil
    }

    static func campuriUnul(_ e: inout Element, _ p: Pas, intrebare: (String, [String])?) {
        e.ceCereScris = ceCere(p.ce_cere)
        e.ceCere = e.ceCereScris ?? (intrebare != nil ? "decizie" : nil)
        e.urmatorulPas = p.urmatorul_pas
        e.recomandare = p.recomandare
        e.deCe = p.de_ce
        e.obiective = obiectiveCanonice(p.obiective?.v)
        e.pastrat = p.pastrat
        e.decis = p.decis
        e.intrebare = intrebare?.0
        e.optiuni = intrebare?.1 ?? []
    }

    // MARK: - Pachetul (`pachet`, `card` din cli/acum.mjs)

    /// Obiectivele cardului (ca `obiectiveCard` din acum.mjs): ale pasului; fără ele, ale departamentului, ca „slabă” (rezerva).
    func obiectiveCard(_ e: Element) -> (obiective: [(String, String)]?, rezerva: String?) {
        let oa = obiectiveActive
        guard e.categorie == "profesional" || oa.noi else { return (nil, nil) }
        if let o = e.obiective { return (o, nil) }
        // rezerva: ale departamentului (profesional), altfel ale board-ului (externe/<board>.json › obiective, ex. Health → N2)
        let ids = Set(oa.lista.map(\.id))
        let dep = e.categorie == "profesional" ? (departamente?.departamente.first { $0.id == e.departament }?.obiective ?? []).filter(ids.contains) : []
        let (l, sursa) = !dep.isEmpty ? (dep, e.departament) : ((e.obiectiveBoard ?? []).filter(ids.contains), e.sursa)
        return l.isEmpty ? (nil, nil) : (l.sorted().map { ($0, "slabă") }, sursa)
    }

    func card(_ r: RandAcum, banda: String) -> CardUnul {
        let e = r.e
        let prof = e.categorie == "profesional" || obiectiveActive.noi
        let (ob, rezerva) = obiectiveCard(e)
        let dec = e.ceCere == "decizie"
        return CardUnul(e: e, banda: banda, motive: r.motive, tip: e.ceCere ?? "de clasificat",
                        ceEDeFacut: e.urmatorulPas ?? e.intrebare ?? e.undeSuntem ?? e.descriere,
                        recomandare: dec ? e.recomandare : nil, optiuni: dec ? e.optiuni : [],
                        obiective: ob, rezerva: rezerva, principal: Store.principal(ob),
                        legatura: prof ? (e.legatura ?? (rezerva != nil ? "slabă" : nil)) : nil,
                        nuSeMaiLeaga: e.categorie == "profesional" && e.legatura == "deloc", nuAcum: e.nuAcum)
    }

    /// „Nu acum” în ordinea pachetului (`penalizareNuAcum` din cli/reguli.mjs): de câte ori, afară de termenul de azi sau
    /// depășit și de un pas fixat, care nu coboară.
    static func penalizareNuAcum(_ e: Element, azi z: String) -> Int {
        (e.termen.map { $0 <= z } ?? false) || (e.fixat.map { $0 >= z } ?? false) ? 0 : e.nuAcum
    }

    /// Pachetul (`pachet` din acum.mjs): ce are bifă în ACUM, pe comutator; întâi ce nu se mai leagă (profesional, fără `pastrat`),
    /// apoi ordinea din ACUM. Un pas cu „Nu acum” azi (`nu_acum_la`) iese; de mâine coboară în banda lui după cei fără „Nu acum”,
    /// cu atât mai jos cu cât are mai multe. `cuNuAcumAzi`: pagina îi vrea și pe cei de azi, ca să-i numere („Pentru mai târziu”).
    func pachet(_ ce: CePachet, elemente el: [Element]? = nil, cuNuAcumAzi: Bool = false) -> [CardUnul] {
        pachet(FiltruUnul(ce: ce), elemente: el, cuNuAcumAzi: cuNuAcumAzi)
    }

    /// Pachetul cu toate filtrele (`pachet` din acum.mjs, cu `departament` și `tot`). Tot: tot ce e deschis, al oricui (elementele
    /// vin din `elemente(tot: true)`, deci `el` se ignoră), întâi ce e la Alex, apoi după termen (fără termen la final), apoi după bandă.
    func pachet(_ f: FiltruUnul, elemente el: [Element]? = nil, cuNuAcumAzi: Bool = false) -> [CardUnul] {
        let r = acum(Filtru(), elemente: f.tot ? elemente(tot: true) : el)
        let z = aziText
        let toate = r.benzi.enumerated().flatMap { bi, b in b.randuri.map { (b.id, bi, $0) } }
            .filter { (f.tot || $0.2.e.areCasuta) && f.ce.categorii.contains($0.2.e.categorie) && (cuNuAcumAzi || $0.2.e.nuAcumLa != z)
                && (f.departament == nil || $0.2.e.departament == f.departament) }
        if f.tot {
            return toate.enumerated().sorted { a, b in
                let x = a.1.2.e, y = b.1.2.e
                let ka = (x.alMeu ? 0 : 1, x.termen ?? "9999", a.1.1, Store.penalizareNuAcum(x, azi: z), a.0)
                let kb = (y.alMeu ? 0 : 1, y.termen ?? "9999", b.1.1, Store.penalizareNuAcum(y, azi: z), b.0)
                return ka < kb
            }.map { card($0.1.2, banda: $0.1.0) }
        }
        func ordine(_ l: [(String, Int, RandAcum)]) -> [(String, Int, RandAcum)] {
            l.enumerated().sorted { a, b in
                let pa = Store.penalizareNuAcum(a.1.2.e, azi: z), pb = Store.penalizareNuAcum(b.1.2.e, azi: z)
                return (a.1.1, pa, a.0) < (b.1.1, pb, b.0)
            }.map(\.1)
        }
        // întâi doar pașii profesionali care nu se leagă: un pas personal fără legătură (o reînnoire, un control) rămâne de făcut
        let nu = toate.filter { $0.2.e.categorie == "profesional" && $0.2.e.legatura == "deloc" }
        let rest = toate.filter { x in !nu.contains { $0.2.e.id == x.2.e.id } }
        return (ordine(nu) + ordine(rest)).map { card($0.2, banda: $0.0) }
    }

    // MARK: - Filtrul pe departament și „de unde vine” (`numeDepartament`, `departamenteUnul`, `ceCuDepartament`, `deUnde` din acum.mjs)

    /// De unde vine un element (Focus mode › Tot): rândul din ședință „Azi”; un pas, luna lui (cu anul dacă nu e cel de azi);
    /// un lucru v3 fără lună „Backlog”; un card de pe board, board-ul și lista.
    static func deUnde(_ e: Element, _ p: Pas, azi z: String) -> String {
        if let x = p.extern {
            if let l = x.lista, l != x.board { return "\(x.board) › \(l)" }
            return x.board
        }
        if e.id.hasPrefix("azi-") { return "Azi" }
        guard let l = e.luna, l.count >= 7 else { return "Backlog" }
        let i = (Int(l.dropFirst(5).prefix(2)) ?? 1) - 1
        let n = Zile.luniLungi.indices.contains(i) ? Zile.luniLungi[i].prefix(1).uppercased() + Zile.luniLungi[i].dropFirst() : l
        return l.prefix(4) == z.prefix(4) ? n : "\(n) \(l.prefix(4))"
    }

    /// Numele în filtrul din Focus mode: departamente.json, apoi Categoria din ECHIPA.md, apoi id-ul scris frumos.
    func numeDepartamentUnul(_ id: String) -> String {
        if id == "personal" { return "Personal" }
        if id == "fara" { return "Coordonare" }
        if let n = departamente?.departamente.first(where: { $0.id == id })?.nume, !n.isEmpty { return n }
        if let n = echipa.departament(id)?.nume { return n }
        return id.split(separator: "-").map { $0.prefix(1).uppercased() + $0.dropFirst() }.joined(separator: " ")
    }

    struct DepartamentUnul: Equatable, Identifiable { var id: String; var nume: String; var n: Int }

    /// Departamentele cu cel puțin un card în pachet (cel primit: pagina dă pachetul categoriei alese), cu numărul lor: întâi departamentele, apoi business-urile, în ordinea din
    /// departamente.json, apoi alte id-uri, apoi Coordonare și Personal. `pachet`: pachetul deja calculat pe „toate” (pagina îl are).
    func departamenteUnul(_ pachet: [CardUnul]) -> [DepartamentUnul] {
        var n: [String: Int] = [:]
        for c in pachet { n[c.e.departament, default: 0] += 1 }
        let ordine = departamenteInOrdine.map(\.id)
        func rang(_ id: String) -> Int { id == "fara" ? 1_000_000 : id == "personal" ? 1_000_001 : ordine.firstIndex(of: id) ?? 100_000 }
        return n.keys.sorted { (rang($0), $0) < (rang($1), $1) }.map { DepartamentUnul(id: $0, nume: numeDepartamentUnul($0), n: n[$0]!) }
    }

    /// Categoria cu care se arată un departament: dacă are carduri din afara categoriei alese, comutatorul trece pe „toate”.
    func ceCuDepartament(_ f: FiltruUnul) -> CePachet {
        guard let d = f.departament else { return f.ce }
        let l = pachet(FiltruUnul(ce: .toate, departament: d, tot: f.tot))
        return l.contains { !f.ce.categorii.contains($0.e.categorie) } ? .toate : f.ce
    }

    // MARK: - Ceasul (timp/AAAA-LL.json)

    var sesiuneDeschisa: SesiuneTimp? { timp.first { $0.stop == nil } }

    /// Ceasul uitat (peste 3 h, sau pornit într-o zi trecută): minutele propuse pentru „Cât ai lucrat de fapt?” (cel mult 180);
    /// nil = ceasul nu e uitat. Aceeași regulă pentru pagină și pentru bara de meniu.
    var minuteCeasUitat: Int? {
        guard let s = sesiuneDeschisa, let a = Timp.data(s.start) else { return nil }
        let d = Timp.acum().timeIntervalSince(a)
        return d > Timp.uitat || !s.start.hasPrefix(aziText) ? min(180, Int(d / 60)) : nil
    }

    /// Minutele lucrate pe un pas: suma sesiunilor închise, fiecare rotunjită la minut.
    func minuteLucrate(_ id: String) -> Int { timp.filter { $0.id == id && $0.stop != nil }.reduce(0) { $0 + ($1.minute ?? 0) } }

    /// Secundele de pe ceas pentru un pas, azi: sesiunile închise de azi plus cea deschisă (până `acum`).
    func secundeAzi(_ id: String, acum: Date) -> Double {
        timp.filter { $0.id == id && ($0.stop == nil || $0.start.hasPrefix(aziText)) }.reduce(0.0) { s, x in
            guard let a = Timp.data(x.start) else { return s }
            let b = x.stop.flatMap(Timp.data) ?? acum
            return s + max(0, b.timeIntervalSince(a))
        }
    }

    struct TimpCifre: Encodable {
        var de_la: String?; var pana_la: String?
        var total: Int; var sesiuni: Int
        var pe_pas: [String: Int]; var pe_zi: [String: Int]
        var pe_categorie: [String: Int] = ["profesional": 0, "personal": 0, "administrativ": 0]
        var pe_obiectiv: [String: Int]
        var fara_obiectiv = 0; var nu_se_mai_leaga = 0; var fara_pas = 0
        var deschisa: SesiuneTimp?
    }
    /// Ponderea legăturii la împărțirea pe obiective (`PONDERE` din acum.mjs): puternică 2, slabă 1, deloc 0.
    static let pondere = ["puternică": 2.0, "slabă": 1.0]

    /// `timp` din cli/acum.mjs (`dest timp`, vederea „Timp”): sesiunile închise din perioadă (după ziua începutului, inclusiv),
    /// pe pas, pe zi, pe categorie și pe obiective, cu minutele unei sesiuni împărțite după `pondere` și rotunjite la final.
    func timpCifre(deLa: String?, panaLa: String? = nil, elemente el0: [Element]? = nil) -> TimpCifre {
        let s = timp.filter { x in
            let z = String(x.start.prefix(10))
            return x.stop != nil && (deLa.map { z >= $0 } ?? true) && (panaLa.map { z <= $0 } ?? true)
        }
        let el = Dictionary((el0 ?? elemente()).map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        var r = TimpCifre(de_la: deLa, pana_la: panaLa, total: 0, sesiuni: s.count, pe_pas: [:], pe_zi: [:], pe_obiectiv: [:], deschisa: sesiuneDeschisa)
        var ob: [String: Double] = [:]
        let noi = obiectiveActive.noi   // cu obiective_noi se împart pe obiective toate categoriile
        for x in s {
            let m = x.minute ?? 0
            r.total += m
            r.pe_pas[x.id, default: 0] += m
            r.pe_zi[String(x.start.prefix(10)), default: 0] += m
            guard let e = el[x.id] else { r.fara_pas += m; r.pe_categorie["profesional", default: 0] += m; continue }  // lăsat: la profesional
            r.pe_categorie[e.categorie, default: 0] += m
            guard e.categorie == "profesional" || noi else { continue }
            if e.legatura == "deloc" { r.nu_se_mai_leaga += m; continue }
            let l = (obiectiveCard(e).obiective ?? []).filter { Store.pondere[$0.1] != nil }
            let w = l.reduce(0.0) { $0 + Store.pondere[$1.1]! }
            if w == 0 { r.fara_obiectiv += m; continue }
            for (k, v) in l { ob[k, default: 0] += Double(m) * Store.pondere[v]! / w }
        }
        r.pe_obiectiv = ob.mapValues { Int(($0 + 0.5).rounded(.down)) }
        return r
    }

    /// Perioada vederii „Timp” (`perioadaTimp` din acum.mjs): săptămâna (luni–duminică) sau luna, cu `inapoi` perioade în urmă.
    static func perioadaTimp(_ z: String, luna: Bool, inapoi: Int) -> (de_la: String, pana_la: String) {
        if luna {
            let p = z.split(separator: "-").compactMap { Int($0) }
            var a = p[0], l = p[1] - inapoi
            while l < 1 { l += 12; a -= 1 }
            let zile = Calendar(identifier: .gregorian).range(of: .day, in: .month,
                                                             for: Calendar(identifier: .gregorian).date(from: DateComponents(year: a, month: l, day: 1))!)!.count
            return (String(format: "%04d-%02d-01", a, l), String(format: "%04d-%02d-%02d", a, l, zile))
        }
        let d = ZileAcum.plus(ZileAcum.lunea(z), -7 * inapoi)
        return (d, ZileAcum.plus(d, 6))
    }

    /// Sesiunile unui pas, cele mai noi primele (istoricul de la „Tot textul”), cu cea deschisă.
    func sesiuni(_ id: String) -> [SesiuneTimp] { timp.filter { $0.id == id }.sorted { $0.start > $1.start } }

    /// Titlul unui pas care nu mai e în `elemente()` (lăsat între timp), pentru vederea „Timp”: din lucruri (și cele
    /// renunțate), din pașii lăsați cu Drop sau din lunile încărcate. nil dacă nu se găsește; pașii de sănătate rămân ascunși.
    func titluLasat(_ id: String) -> String? {
        if let l = lucruri.first(where: { $0.id == id }) { return l.titlu }
        let p = pasiRenuntati.values.joined().first { $0.id == id } ?? luni.keys.sorted().reversed().lazy.compactMap { self.luni[$0]?.pasi.first { $0.id == id } }.first
        return p.map(\.text)
    }

    // MARK: - Scrierile paginii (Radu, secțiunile 5 și 8)

    /// Încep / Decid acum: o sesiune nouă (închide alta deschisă); pe pasul lui Alex în „de făcut”, `stare: "în lucru"`.
    @discardableResult
    func incep(_ e: Element) throws -> Scrieri.Anulare {
        let a = try Scrieri.incep(folder: folder, e: e, acum: Timp.acum(), azi: aziText)
        incarca()
        return a
    }
    /// Pauză (și orice oprire): închide sesiunea deschisă. `minute` = corectura „Cât ai lucrat de fapt?”.
    func opresteCeasul(pastreazaScurt: Bool = false, minute: Int? = nil) throws {
        try Scrieri.cuLacat(folder) { _ = try Scrieri.opresteSesiune(folder, acum: Timp.acum(), pastreazaScurt: pastreazaScurt, minute: minute) }
        incarca()
    }
    /// Continuă: o sesiune nouă pe același pas.
    func continua(_ id: String) throws {
        try Scrieri.cuLacat(folder) { _ = try Scrieri.pornesteSesiune(folder, id: id, acum: Timp.acum()) }
        incarca()
    }
    /// Gata / Am decis: exact bifa din ACUM, plus `decis` dacă Alex a scris ceva.
    @discardableResult
    func gataUnul(_ e: Element, decis: String?) throws -> Scrieri.Anulare {
        // un card de pe board (WISE, Health, planul de social media): doar local, `gata_local`; ședința îl mută pe Trello
        if e.sursa != "destinatie" {
            try Scrieri.cuLacat(folder) { try Scrieri.gataBoard(folder, id: e.id, azi: aziText) }
            incarca()
            return Scrieri.Anulare(id: e.id, fel: .gata, stareDinainte: "", rand: nil, text: e.text, board: true)
        }
        let inainte = Scrieri.stareActuala(folder, e.id)
        let d = decis?.trimmingCharacters(in: .whitespacesAndNewlines)
        if let d, !d.isEmpty, !e.esteSintetic { try Scrieri.cuLacat(folder) { try Scrieri.scrieDecis(folder, id: e.id, text: d, azi: aziText) } }
        let fel: Scrieri.FelBifa = e.esteSintetic ? .rand : e.parteaMea ? .parteaMea : .gata
        var a = try Scrieri.bifaAcum(folder: folder, id: e.id, fel: fel, rand: e.randAzi, text: e.text, azi: aziText)
        if let d, !d.isEmpty, !e.esteSintetic {
            a.decis = true
            if let inainte { a.stareDinainte = inainte }
        }
        incarca()
        return a
    }
    /// Îl păstrez (pe un card care nu se mai leagă): `pastrat: azi`.
    @discardableResult
    func pastreaza(_ e: Element) throws -> Scrieri.Anulare {
        try Scrieri.cuLacat(folder) { try Scrieri.pastrat(folder, id: e.id, valoare: aziText, azi: aziText) }
        incarca()
        return Scrieri.Anulare(id: e.id, fel: .pastrat, stareDinainte: "", rand: nil, text: e.text)
    }
}

// MARK: - timp/

struct SesiuneTimp: Codable, Equatable {
    var id: String
    var start: String               // 2026-12-18T10:05:00+02:00
    var stop: String?               // null = ceasul merge
    /// (stop − start), rotunjit la minut (ca `minuteSesiune` din acum.mjs: Math.round).
    var minute: Int? {
        guard let s = stop, let a = Timp.data(start), let b = Timp.data(s) else { return nil }
        return Int((b.timeIntervalSince(a) / 60 + 0.5).rounded(.down))
    }
}

struct TimpLuna: Codable {
    var luna: String
    var sesiuni: [SesiuneTimp]
}

enum Timp {
    /// Blocul ceasului (preferință de ecran, nu dată): 15, 25 sau 50 de minute; implicit 25.
    static let blocuri = [15, 25, 50]
    /// Ceasul uitat: peste 3 ore, sau pornit într-o zi trecută, Alex confirmă cât a lucrat (cel mult 180 de minute propuse).
    static let uitat: TimeInterval = 3 * 3600

    static func data(_ s: String) -> Date? {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f.date(from: s)
    }
    /// „Acum”: `DESTINATIE_ACUM=<ISO>` îl fixează (teste), altfel ora Mac-ului.
    static func acum() -> Date {
        ProcessInfo.processInfo.environment["DESTINATIE_ACUM"].flatMap(data) ?? Date()
    }
    /// „12:40”, „1:05:12”
    static func ceas(_ s: Double) -> String {
        let t = Int(max(0, s))
        return t >= 3600 ? String(format: "%d:%02d:%02d", t / 3600, t / 60 % 60, t % 60) : String(format: "%d:%02d", t / 60, t % 60)
    }
    /// „32 min”, „1 h 05 min”
    static func durata(_ m: Int) -> String { m >= 60 ? String(format: "%d h %02d min", m / 60, m % 60) : "\(m) min" }
}

extension Scrieri {
    static func dirTimp(_ f: URL) -> URL { f.appendingPathComponent("timp", isDirectory: true) }

    /// Fișierele lunilor din timp/, recitite de pe disc.
    static func fisiereTimp(_ f: URL) -> [(URL, JV)] {
        let d = dirTimp(f)
        let n = ((try? FileManager.default.contentsOfDirectory(atPath: d.path)) ?? []).filter { $0.range(of: #"^\d{4}-\d{2}\.json$"#, options: .regularExpression) != nil }.sorted()
        return n.compactMap { x in let u = d.appendingPathComponent(x); return (try? citeste(u)).map { (u, $0) } }
    }

    /// Închide sesiunea deschisă (fără lacăt: îl ține cel care cheamă). Sub 60 s se șterge (pornire din greșeală), în afară de
    /// `pastreazaScurt` (o decizie terminată cu „Am decis”: rămâne, de 1 minut). `minute` = corectura „Cât ai lucrat de fapt?”.
    /// Întoarce sesiunea închisă (nil = nu era niciuna, sau a fost ștearsă).
    @discardableResult
    static func opresteSesiune(_ f: URL, acum d: Date, pastreazaScurt: Bool = false, minute: Int? = nil) throws -> SesiuneTimp? {
        for (u, v0) in fisiereTimp(f) {
            var v = v0
            guard var s = v["sesiuni"]?.lista, let i = s.firstIndex(where: { $0["stop"] == nil || $0["stop"] == .null }) else { continue }
            let start = s[i]["start"]?.text ?? ""
            let a = Timp.data(start) ?? d
            var stop = d
            if let minute { stop = a.addingTimeInterval(Double(max(0, minute)) * 60) }
            else if d.timeIntervalSince(a) < 60 {
                if !pastreazaScurt { s.remove(at: i); v["sesiuni"] = .arr(s); try scrieCompact(v, u); return nil }
                stop = a.addingTimeInterval(60)
            }
            s[i]["stop"] = .str(acum(stop))
            v["sesiuni"] = .arr(s)
            try scrieCompact(v, u)
            return SesiuneTimp(id: s[i]["id"]?.text ?? "", start: start, stop: acum(stop))
        }
        return nil
    }

    /// O sesiune nouă (închide întâi alta deschisă: un singur ceas). Fișierul lunii se creează la prima sesiune. Întoarce `start`.
    static func pornesteSesiune(_ f: URL, id: String, acum d: Date) throws -> String {
        try opresteSesiune(f, acum: d)
        let start = acum(d)
        let luna = String(start.prefix(7))
        try FileManager.default.createDirectory(at: dirTimp(f), withIntermediateDirectories: true)
        let u = dirTimp(f).appendingPathComponent("\(luna).json")
        var v: JV = FileManager.default.fileExists(atPath: u.path) ? try citeste(u)
            : .obj([("luna", .str(luna)), ("public", .bool(false)), ("sesiuni", .arr([]))])
        v["sesiuni"] = .arr((v["sesiuni"]?.lista ?? []) + [.obj([("id", .str(id)), ("start", .str(start)), ("stop", .null)])])
        try scrieCompact(v, u)
        return start
    }

    /// Încep: sesiunea, plus `stare: "în lucru"` pe pasul lui Alex în „de făcut” (v3: ca `dest stare <id> "în lucru"`).
    static func incep(folder f: URL, e: Element, acum d: Date, azi z: String) throws -> Anulare {
        try cuLacat(f) {
            let start = try pornesteSesiune(f, id: e.id, acum: d)
            var a = Anulare(id: e.id, fel: .incep, stareDinainte: stareActuala(f, e.id) ?? e.stare, rand: nil, text: e.text, sesiune: start)
            if e.owner == "alex", !e.esteSintetic, stareCanonica(e.stare) == "de făcut", e.sursa == "destinatie" {
                if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(e.id).json").path) {
                    try stareV3(f, id: e.id, stare: "în lucru", nota: nil, azi: z)
                    a.v3 = true
                } else {
                    try modificaPasV2(f, e.id) { p in p["stare"] = .str("în lucru") }
                }
                a.inLucru = true
            }
            return a
        }
    }

    /// ⌘Z după Încep: sesiunea se șterge (oricât a mers), starea revine.
    static func anuleazaIncep(_ f: URL, _ a: Anulare, azi z: String) throws {
        for (u, v0) in fisiereTimp(f) {
            var v = v0
            guard var s = v["sesiuni"]?.lista, let i = s.lastIndex(where: { $0["id"]?.text == a.id && $0["start"]?.text == a.sesiune }) else { continue }
            s.remove(at: i)
            v["sesiuni"] = .arr(s)
            try scrieCompact(v, u)
            break
        }
        guard a.inLucru else { return }
        if a.v3 { try stareV3(f, id: a.id, stare: a.stareDinainte, nota: "început anulat", azi: z) }
        else { try modificaPasV2(f, a.id) { p in p["stare"] = .str(a.stareDinainte) } }
    }

    /// „Ce ai decis?”: formatul de azi `decis: "<text>"`; v3 ca `dest raspunde <id> "<text>"`.
    static func scrieDecis(_ f: URL, id: String, text: String, azi z: String) throws {
        if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
            try modificaLucru(f, id) { l in
                if case .obj = l["intrebare"] ?? .null {
                    var q = l["intrebare"]!
                    q["raspuns"] = .str(text); q["data_raspuns"] = .str(z)
                    l["intrebare"] = q
                }
                l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str(text))])])
                if l["stare"]?.text != "închis" && l["tip"]?.text != "idee" {
                    l["stare"] = .str("în lucru"); l["stare_din"] = .str(z)
                    if l["luna"]?.text == nil { l["luna"] = .str(String(z.prefix(7))) }
                }
                return true
            }
            return
        }
        try modificaPasV2(f, id) { p in p["decis"] = .str(text) }
    }
    static func stergeDecis(_ f: URL, id: String, azi z: String) throws {
        if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
            try modificaLucru(f, id) { l in
                if case .obj = l["intrebare"] ?? .null {
                    var q = l["intrebare"]!
                    q["raspuns"] = .null; q["data_raspuns"] = .null
                    l["intrebare"] = q
                }
                l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("decizie anulată"))])])
                return true
            }
            return
        }
        try modificaPasV2(f, id) { p in p["decis"] = nil }
    }

    /// Îl păstrez: `pastrat: "AAAA-LL-ZZ"` (v3: ca `dest clasifica <id> --pastrat`); nil = îl scoate (⌘Z).
    static func pastrat(_ f: URL, id: String, valoare: String?, azi z: String) throws {
        if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
            try modificaLucru(f, id) { l in
                l["pastrat"] = valoare.map { .str($0) }
                l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")),
                                                                        ("text", .str(valoare == nil ? "clasificat: păstrare anulată" : "clasificat: păstrat"))])])
                return true
            }
            return
        }
        try modificaPasV2(f, id) { p in p["pastrat"] = valoare.map { .str($0) } }
    }
}

/// Fereastra „Ce ai decis?” de pe cardul „Unul câte unul”: starea ei stă în `Nav` (supraviețuiește re-randărilor, ticului
/// ceasului și reîncărcării datelor), iar regulile stau aici, ca proba fără ecran (`--proba-decis`) să le poată verifica.
/// Bugul din 2026-12-18 (Alex: „Scriu decizia și se resetează câmpul și nu mai pot ieși de aici”): ieșirea din fereastră
/// trecea iar prin „Gata”, care la o decizie redeschidea fereastra goală. Acum `amDecis` / `sariPeste` dau direct textul de scris.
struct FereastraDecis: Equatable {
    private(set) var id: String?        // cardul pentru care e deschisă
    var text = ""
    var deschisa: Bool { id != nil }

    /// Gata pe o decizie: deschide fereastra (dacă e deja deschisă pe același card, textul rămâne).
    mutating func deschide(_ id: String) {
        if self.id != id { self.id = id; text = "" }
    }
    /// „Am decis ↩”: închide și dă textul de scris (gol = fără text). nil = fereastra nu era deschisă (o a doua apăsare).
    mutating func amDecis() -> String? {
        guard deschisa else { return nil }
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        id = nil; text = ""
        return t
    }
    /// „Sari peste” (Esc): închide și dă Gata fără text.
    mutating func sariPeste() -> String? {
        guard deschisa else { return nil }
        id = nil; text = ""
        return ""
    }
    /// Clic în afară: închide fără să scrie nimic.
    mutating func anuleaza() { id = nil; text = "" }
    /// Cardul de pe masă s-a schimbat (închis în altă parte, alt card ales): fereastra altui card se închide; pe același card rămâne.
    mutating func cardCurent(_ nou: String?) { if let id, id != nou { anuleaza() } }
}
