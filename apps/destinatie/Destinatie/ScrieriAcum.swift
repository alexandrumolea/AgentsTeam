import Foundation

/// Scrierile tab-urilor ACUM și Obiceiuri (D-126; Radu, secțiunile 4 și 7). Toate sub lacătul lui `dest`, pe fișierul recitit
/// de pe disc, atomic. Aplicația scrie doar:
/// - bifa unui lucru al lui Alex: „gata” (formatul de azi: `stare`, `gata_la`; v3: ca `dest inchide <id> gata`);
/// - „am făcut partea mea” la lucrul unui agent care așteaptă după Alex (azi: `stare: în lucru`, `alex_facut`;
///   v3: ca `dest raspunde <id> "Făcut"`);
/// - rândul legat din azi.json (`bifat`, `gata_la`), în oglindă; un rând fără lucru se bifează doar în azi.json;
/// - anularea (starea de dinainte) și „Redeschide” din coș;
/// - bifa zilei unui obicei, în obiceiuri/AAAA-LL.json;
/// - Drop (`lasa`, ca `dest renunta`) și „+1 săpt” (`amana`, ca `dest amana`), cu rândul legat din azi.json marcat
///   `lasat` / `amanat`, și anularea lor.
extension Scrieri {
    /// incep, pastrat, nuAcum: pagina „Unul câte unul” (I-041). nuAcum scrie `nu_acum` / `nu_acum_la` (Scrieri.nuAcum);
    /// pe un card de pe board, doar preferința aplicației (fără `inainte`).
    enum FelBifa: Equatable { case gata, parteaMea, rand, drop, amana, incep, pastrat, nuAcum }

    /// Ce trebuie ca bifa (sau Drop, „+1 săpt”) să se poată anula.
    struct Anulare: Equatable {
        var id: String
        var fel: FelBifa
        var stareDinainte: String
        var rand: Int?
        var text: String
        /// Drop și „+1 săpt”: pasul (formatul de azi) sau lucrul (v3) cum era înainte.
        var inainte: JV? = nil
        var v3 = false
        /// Unul câte unul: sesiunea pornită de „Încep” (start), dacă bifa a scris și `decis`, dacă „Încep” a pus „în lucru”.
        var sesiune: String? = nil
        var decis = false
        var inLucru = false
        /// Gata pe un card de board: s-a scris doar `gata_local` în externe/<board>.json.
        var board = false

        /// Bifele (nu Drop / „+1 săpt”): ce anulează linia „făcut azi”.
        var eBifa: Bool { fel == .gata || fel == .parteaMea || fel == .rand }
    }

    static let notaDrop = "Alex: drop din ACUM"
    static let notaRenunt = "Alex: renunț din Unul câte unul"

    /// Bifează un element din ACUM. Întoarce ce trebuie pentru „Anulează”.
    static func bifaAcum(folder f: URL, id: String, fel: FelBifa, rand: Int?, text: String, azi z: String) throws -> Anulare {
        try cuLacat(f) {
            var inainte = "de făcut"
            switch fel {
            case .rand:
                break
            case .gata:
                inainte = stareActuala(f, id) ?? "de făcut"
                try bifaLucru(f, id: id, gata: true, azi: z)
            case .parteaMea:
                inainte = stareActuala(f, id) ?? ASTEAPTA
                try parteaMea(f, id: id, azi: z)
            case .drop, .amana, .incep, .pastrat, .nuAcum:
                break
            }
            try randAzi(f, id: fel == .rand ? nil : id, index: fel == .rand ? rand : nil, bifat: true, azi: z)
            return Anulare(id: id, fel: fel, stareDinainte: inainte, rand: rand, text: text)
        }
    }

    /// `dest raspunde <id> "Făcut"` (v3) sau, în formatul de azi, `stare: în lucru` + `alex_facut`.
    static func parteaMea(_ f: URL, id: String, azi z: String) throws {
        if eV3(f) {
            try modificaLucru(f, id) { l in
                if case .obj = l["intrebare"] ?? .null {
                    var q = l["intrebare"]!
                    q["raspuns"] = .str("Făcut"); q["data_raspuns"] = .str(z)
                    l["intrebare"] = q
                }
                l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("Făcut"))])])
                if l["stare"]?.text != "închis" && l["tip"]?.text != "idee" {
                    l["stare"] = .str("în lucru"); l["stare_din"] = .str(z)
                    if l["luna"]?.text == nil { l["luna"] = .str(String(z.prefix(7))) }
                }
                return true
            }
            return
        }
        try modificaPasV2(f, id) { p in
            p["stare"] = .str("în lucru")
            p["alex_facut"] = .str(z)
        }
    }

    /// `dest stare <id> "<stare>"` (v3), scris de Alex.
    static func stareV3(_ f: URL, id: String, stare: String, nota: String?, azi z: String) throws {
        try modificaLucru(f, id) { l in
            let vechi = l["stare"]?.text ?? ""
            guard vechi != stare, vechi != "închis" else { return false }
            l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")),
                                                                    ("text", .str("stare: \(vechi) → \(stare)" + (nota.map { ". \($0)" } ?? "")))])])
            l["stare"] = .str(stare); l["stare_din"] = .str(z)
            return true
        }
    }

    /// „Anulează” (⌘Z): starea de dinainte, fără `gata_la` / `alex_facut`; rândul din azi.json se debifează.
    /// v3: `dest redeschide <id> --nota "bifat din greșeală"`, apoi `dest stare <id> "<starea de dinainte>"`.
    static func anuleaza(folder f: URL, _ a: Anulare, azi z: String) throws {
        try cuLacat(f) {
            if a.decis { try stergeDecis(f, id: a.id, azi: z) }
            if a.board { try gataBoard(f, id: a.id, azi: z, anuleaza: true); return }
            switch a.fel {
            case .incep: try anuleazaIncep(f, a, azi: z); return
            case .pastrat: try pastrat(f, id: a.id, valoare: nil, azi: z); return
            case .nuAcum: try anuleazaNuAcum(f, a); return
            case .rand: break
            case .gata:
                if eV3(f) {
                    try bifaLucru(f, id: a.id, gata: false, azi: z, nota: "bifat din greșeală")
                    try stareV3(f, id: a.id, stare: a.stareDinainte, nota: nil, azi: z)
                } else {
                    try modificaPasV2(f, a.id) { p in p["stare"] = .str(a.stareDinainte); p["gata_la"] = nil }
                }
            case .parteaMea:
                if eV3(f) { try stareV3(f, id: a.id, stare: a.stareDinainte, nota: "bifat din greșeală", azi: z) }
                else { try modificaPasV2(f, a.id) { p in p["stare"] = .str(a.stareDinainte); p["alex_facut"] = nil } }
            case .drop, .amana:
                try anuleazaMutarea(f, a, azi: z)
                return
            }
            try randAzi(f, id: a.fel == .rand ? nil : a.id, index: a.fel == .rand ? a.rand : nil, bifat: false, azi: z)
        }
    }

    /// Gata pe un card de board (Focus mode › Tot): `gata_local: "<azi>"` pe cardul din externe/<board>.json (id-ul elementului e
    /// `<board>-<card>`); nimic pe Trello. `anuleaza` scoate cheia. Importul o păstrează până vine cardul din Done.
    static func gataBoard(_ f: URL, id: String, azi z: String, anuleaza: Bool = false) throws {
        let d = f.appendingPathComponent("externe")
        let fis = ((try? FileManager.default.contentsOfDirectory(atPath: d.path)) ?? []).filter { $0.hasSuffix(".json") }.sorted()
        for n in fis {
            let u = d.appendingPathComponent(n)
            var x = try citeste(u)
            let b = EchipaLoader.cheie(x["board"]?.text ?? "")
            guard var c = x["carduri"]?.lista, let i = c.firstIndex(where: { "\(b)-\($0["id"]?.text ?? "")" == id }) else { continue }
            c[i]["gata_local"] = anuleaza ? nil : .str(z)
            x["carduri"] = .arr(c)
            try scrie(x, u)
            return
        }
        throw Eroare("Nu găsesc \(id) în externe/.")
    }

    // MARK: Drop și „+1 săpt” (D-126)

    /// Drop: v3 ca `dest renunta <id>` (= `dest inchide <id> renunțat --nota "Alex: drop din ACUM"`); formatul de azi
    /// `stare: "renunțat"` + `renuntat_la`; rândul legat din azi.json `lasat: true`. Un rând fără lucru (`rand`) se marchează doar acolo.
    static func lasa(folder f: URL, id: String, rand: Int?, text: String, azi z: String, nota notaDrop: String = Scrieri.notaDrop) throws -> Anulare {
        try cuLacat(f) {
            if let rand {
                try marcheazaRand(f, id: nil, index: rand, cheie: "lasat", valoare: true)
                return Anulare(id: id, fel: .drop, stareDinainte: "", rand: rand, text: text)
            }
            if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
                let inainte = stareActuala(f, id) ?? "de făcut"
                try modificaLucru(f, id) { l in
                    guard l["stare"]?.text != "închis" else { throw Eroare("\(id) e deja închis.") }
                    l["inchis"] = .obj([("data", .str(z)), ("motiv", .str("renunțat")), ("nota", .str(notaDrop)), ("inlocuit_de", .null)])
                    l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("închis: renunțat. \(notaDrop)"))])])
                    l["stare"] = .str("închis"); l["stare_din"] = .str(z)
                    return true
                }
                try marcheazaRand(f, id: id, index: nil, cheie: "lasat", valoare: true)
                return Anulare(id: id, fel: .drop, stareDinainte: inainte, rand: nil, text: text, v3: true)
            }
            var snap: JV?
            try modificaPasV2(f, id) { p, _ in
                if norm(p["stare"]?.text ?? "").hasPrefix("renunt") { throw Eroare("\(id) e deja renunțat.") }
                snap = p
                p["stare"] = .str("renunțat"); p["renuntat_la"] = .str(z)
            }
            try marcheazaRand(f, id: id, index: nil, cheie: "lasat", valoare: true)
            return Anulare(id: id, fel: .drop, stareDinainte: snap?["stare"]?.text ?? "de făcut", rand: nil, text: text, inainte: snap)
        }
    }

    /// „+1 săpt”: ca `dest amana <id> [--zile n]` (regula: `amanare`). Șterge `fixat`, `amanat` + 1, `amanat_la`;
    /// v3 adaugă rândul de jurnal. Rândul legat din azi.json: `amanat: true`.
    static func amana(folder f: URL, id: String, text: String, zile n: Int = 7, azi z: String) throws -> Anulare {
        try cuLacat(f) {
            let ln = luni(f)
            func aplica(_ p: inout JV, _ sapt: [JV]) -> (termen: String?, saptamana: String?) {
                let r = amanare(termen: p["termen"]?.text, saptamana: p["saptamana"]?.text, sapt, azi: z, zile: n)
                if let t = r.termen { p["termen"] = .str(t) }
                if let s = r.saptamana, s != p["saptamana"]?.text { p["saptamana"] = .str(s) }
                p["fixat"] = nil
                p["amanat"] = .num(String((p["amanat"]?.numar ?? 0) + 1))
                p["amanat_la"] = .str(z)
                return r
            }
            if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
                var snap: JV?
                try modificaLucru(f, id) { l in
                    guard l["stare"]?.text != "închis" else { throw Eroare("\(id) e închis.") }
                    snap = l
                    let r = aplica(&l, l["luna"]?.text.flatMap { ln[$0]?.1["saptamani"]?.lista } ?? [])
                    l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str(textAmanare(n, r)))])])
                    return true
                }
                try marcheazaRand(f, id: id, index: nil, cheie: "amanat", valoare: true)
                return Anulare(id: id, fel: .amana, stareDinainte: snap?["stare"]?.text ?? "", rand: nil, text: text, inainte: snap, v3: true)
            }
            var snap: JV?
            try modificaPasV2(f, id) { p, fis in
                let st = norm(p["stare"]?.text ?? "")
                if st.hasPrefix("renunt") || st.hasPrefix("gata") { throw Eroare("\(id) e închis.") }
                snap = p
                _ = aplica(&p, fis["saptamani"]?.lista ?? [])
            }
            try marcheazaRand(f, id: id, index: nil, cheie: "amanat", valoare: true)
            return Anulare(id: id, fel: .amana, stareDinainte: snap?["stare"]?.text ?? "", rand: nil, text: text, inainte: snap)
        }
    }

    // MARK: „Nu acum” din Unul câte unul (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”)

    /// `textNuAcum` din cli/reguli.mjs.
    static func textNuAcum(_ n: Int) -> String { n == 1 ? "„Nu acum” din Unul câte unul" : "„Nu acum” din Unul câte unul (a \(n)-a oară)" }

    /// Ca `dest nu-acum <id>`: `nu_acum` + 1 și `nu_acum_la` = azi, pe pas (formatul de azi), pe lucru (v3, cu rândul de jurnal)
    /// sau pe rândul din azi.json fără lucru (`rand`). Anularea pune la loc ce era (pasul întreg, câmpurile lucrului, rândul).
    static func nuAcum(folder f: URL, id: String, rand: Int?, text: String, azi z: String) throws -> Anulare {
        try cuLacat(f) {
            func aplica(_ p: inout JV) -> Int {
                let n = (p["nu_acum"]?.numar ?? 0) + 1
                p["nu_acum"] = .num(String(n)); p["nu_acum_la"] = .str(z)
                return n
            }
            if let rand {
                let u = f.appendingPathComponent("azi.json")
                var a = try citeste(u)
                guard var r = a["randuri"]?.lista, rand < r.count, r[rand]["lasat"] != .bool(true), r[rand]["bifat"] != .bool(true) else {
                    throw Eroare("Nu există rândul \(id) în azi.json (sau e lăsat / bifat).")
                }
                let snap = r[rand]
                _ = aplica(&r[rand])
                a["randuri"] = .arr(r)
                try scrie(a, u)
                return Anulare(id: id, fel: .nuAcum, stareDinainte: "", rand: rand, text: text, inainte: snap)
            }
            if FileManager.default.fileExists(atPath: dirTaskuri(f).appendingPathComponent("\(id).json").path) {
                var snap: JV?
                try modificaLucru(f, id) { l in
                    guard l["stare"]?.text != "închis" else { throw Eroare("\(id) e închis.") }
                    snap = l
                    let n = aplica(&l)
                    l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str(textNuAcum(n)))])])
                    return true
                }
                return Anulare(id: id, fel: .nuAcum, stareDinainte: snap?["stare"]?.text ?? "", rand: nil, text: text, inainte: snap, v3: true)
            }
            var snap: JV?
            try modificaPasV2(f, id) { p, _ in
                let st = norm(p["stare"]?.text ?? "")
                if st.hasPrefix("renunt") || st.hasPrefix("gata") { throw Eroare("\(id) e închis.") }
                snap = p
                _ = aplica(&p)
            }
            return Anulare(id: id, fel: .nuAcum, stareDinainte: snap?["stare"]?.text ?? "", rand: nil, text: text, inainte: snap)
        }
    }

    /// Anularea lui „Nu acum” (⌘Z): contorul și ziua de dinainte (v3: și jurnalul, fără rândul adăugat).
    static func anuleazaNuAcum(_ f: URL, _ a: Anulare) throws {
        guard let s = a.inainte else { return }
        if let i = a.rand {
            let u = f.appendingPathComponent("azi.json")
            var x = try citeste(u)
            guard var r = x["randuri"]?.lista, i < r.count else { return }
            r[i] = s
            x["randuri"] = .arr(r)
            try scrie(x, u)
        } else if a.v3 {
            try modificaLucru(f, a.id) { l in
                for k in ["nu_acum", "nu_acum_la", "jurnal"] { l[k] = s[k] }
                return true
            }
        } else {
            try modificaPasV2(f, a.id) { p, _ in p = s }
        }
    }

    /// `amanare` din cli/reguli.mjs (aceeași regulă; testul din cli/teste le compară prin `--amana-acum`).
    static func amanare(termen: String?, saptamana: String?, _ s: [JV], azi z: String, zile: Int) -> (termen: String?, saptamana: String?) {
        let sapt = s.map { (id: $0["id"]?.text ?? "", de_la: $0["de_la"]?.text ?? "", pana_la: $0["pana_la"]?.text ?? "") }
        func cu(_ d: String) -> String? { sapt.first { $0.de_la <= d && d <= $0.pana_la }?.id }
        let n = sapt.count
        let idx = termen == nil ? (saptamana.flatMap { x in sapt.firstIndex { $0.id == x } } ?? -1) : -1
        let cur = sapt.firstIndex { $0.de_la <= z && z <= $0.pana_la } ?? -1
        if idx >= 0 && !(cur < 0 && z > sapt[n - 1].pana_la) {
            let b = max(idx, cur), k = max(1, Int((Double(zile) / 7).rounded()))
            if b + k < n { return (nil, sapt[b + k].id) }
            return (ZileAcum.plus(ZileAcum.lunea(sapt[n - 1].pana_la), 7 * (b + k - (n - 1))), saptamana)
        }
        let t = ZileAcum.plus(termen.map { $0 > z ? $0 : z } ?? z, zile)
        return (t, cu(t) ?? saptamana)
    }

    /// `textAmanare` din cli/reguli.mjs (scris de Alex).
    static func textAmanare(_ zile: Int, _ r: (termen: String?, saptamana: String?)) -> String {
        "amânat +\(zile) zile de Alex: " + (r.termen.map { "termen \($0.suffix(2)).\($0.dropFirst(5).prefix(2))" } ?? "în \(r.saptamana ?? "")")
    }

    /// Anularea unui Drop sau a unui „+1 săpt” (din toast sau ⌘Z). Formatul de azi: pasul pus la loc exact cum era.
    /// v3, Drop: ca `dest redeschide <id> --nota "drop anulat"` (+ `dest stare`, dacă starea de dinainte era alta);
    /// v3, „+1 săpt”: termenul, săptămâna, `fixat` și contorul de dinainte, cu un rând „amânare anulată” în jurnal.
    static func anuleazaMutarea(_ f: URL, _ a: Anulare, azi z: String) throws {
        if a.fel == .drop, let r = a.rand {
            try marcheazaRand(f, id: nil, index: r, cheie: "lasat", valoare: false)
            return
        }
        if a.v3 && a.fel == .drop {
            try bifaLucru(f, id: a.id, gata: false, azi: z, nota: "drop anulat")
            try stareV3(f, id: a.id, stare: a.stareDinainte, nota: nil, azi: z)
        } else if a.v3, let s = a.inainte {
            try modificaLucru(f, a.id) { l in
                for k in ["termen", "saptamana", "fixat", "amanat", "amanat_la"] { l[k] = s[k] }
                l["jurnal"] = .arr((l["jurnal"]?.lista ?? []) + [.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("amânare anulată"))])])
                return true
            }
        } else if let s = a.inainte {
            try modificaPasV2(f, a.id) { p, _ in p = s }
        }
        try marcheazaRand(f, id: a.id, index: nil, cheie: a.fel == .drop ? "lasat" : "amanat", valoare: false)
    }

    /// Rândul din azi.json (după poziție sau primul legat de lucru): `cheie: true`, sau cheia scoasă la anulare.
    static func marcheazaRand(_ f: URL, id: String?, index: Int?, cheie: String, valoare: Bool) throws {
        let u = f.appendingPathComponent("azi.json")
        guard FileManager.default.fileExists(atPath: u.path) else { return }
        var a = try citeste(u)
        guard var r = a["randuri"]?.lista else { return }
        let i: Int? = index.flatMap { $0 < r.count ? $0 : nil }
            ?? id.flatMap { id in r.firstIndex { ($0["pas"]?.text ?? $0["task"]?.text) == id } }
        guard let i else { return }
        if valoare {
            guard r[i][cheie] != .bool(true) else { return }
            r[i][cheie] = .bool(true)
        } else {
            guard r[i][cheie] != nil else { return }
            r[i][cheie] = nil
        }
        a["randuri"] = .arr(r)
        try scrie(a, u)
    }

    /// „Redeschide” din coș: lucrul revine la „de făcut” (v3: `dest redeschide`), iar rândul legat din azi.json se debifează.
    static func redeschide(folder f: URL, id: String, rand: Int?, azi z: String) throws {
        try cuLacat(f) {
            if rand == nil { try bifaLucru(f, id: id, gata: false, azi: z) }
            try randAzi(f, id: rand == nil ? id : nil, index: rand, bifat: false, azi: z)
        }
    }

    /// Rândul din azi.json: după lucrul legat (`pas` / `task`) sau după poziție. Fără rând potrivit, nu scrie nimic.
    static func randAzi(_ f: URL, id: String?, index: Int?, bifat: Bool, azi z: String) throws {
        let u = f.appendingPathComponent("azi.json")
        guard FileManager.default.fileExists(atPath: u.path) else { return }
        var a = try citeste(u)
        guard var r = a["randuri"]?.lista else { return }
        let i: Int? = index.flatMap { $0 < r.count ? $0 : nil }
            ?? id.flatMap { id in r.firstIndex { ($0["pas"]?.text ?? $0["task"]?.text) == id } }
        guard let i else { return }
        if (r[i]["bifat"] == .bool(true)) == bifat { return }
        r[i]["bifat"] = .bool(bifat)
        r[i]["gata_la"] = bifat ? .str(z) : nil
        a["randuri"] = .arr(r)
        try scrie(a, u)
    }

    /// Bifa (sau debifarea) unui obicei pe o zi, în obiceiuri/AAAA-LL.json; fișierul lunii se creează la nevoie.
    static func bifaObicei(folder f: URL, id: String, zi: String, bifat: Bool) throws {
        try cuLacat(f) {
            let d = f.appendingPathComponent("obiceiuri", isDirectory: true)
            try FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
            let luna = String(zi.prefix(7))
            let u = d.appendingPathComponent("\(luna).json")
            var o: JV = FileManager.default.fileExists(atPath: u.path) ? try citeste(u)
                : .obj([("luna", .str(luna)), ("public", .bool(false)), ("zile", .obj([])), ("pauze", .arr([]))])
            var zile = o["zile"] ?? .obj([])
            var l = zile[zi]?.lista ?? []
            let are = l.contains(.str(id))
            guard are != bifat else { return }
            if bifat { l.append(.str(id)) } else { l.removeAll { $0 == .str(id) } }
            zile[zi] = l.isEmpty ? nil : .arr(l)
            o["zile"] = zile
            try scrieCompact(o, u)
        }
    }

    /// Ca `jsonCompact` din cli/date.mjs: listele de valori simple stau pe un rând („["o1", "o2"]”).
    static func scrieCompact(_ v: JV, _ u: URL) throws {
        let tmp = u.deletingLastPathComponent().appendingPathComponent("\(u.lastPathComponent).\(getpid()).\(Int(Date().timeIntervalSince1970 * 1000)).tmp")
        try (compact(v) + "\n").data(using: .utf8)!.write(to: tmp)
        if FileManager.default.fileExists(atPath: u.path) { _ = try FileManager.default.replaceItemAt(u, withItemAt: tmp) }
        else { try FileManager.default.moveItem(at: tmp, to: u) }
    }

    static func compact(_ v: JV, _ ind: String = "") -> String {
        func simplu(_ x: JV) -> Bool { switch x { case .obj, .arr: return false; default: return true } }
        func lista(_ x: JV) -> Bool { if case .arr(let a) = x { return a.allSatisfy(simplu) }; return false }
        if simplu(v) { return v.js() }
        if lista(v), case .arr(let a) = v { return "[" + a.map { $0.js() }.joined(separator: ", ") + "]" }
        let i2 = ind + "  "
        switch v {
        case .arr(let a):
            let r = a.map { x -> String in
                if case .obj(let p) = x, p.allSatisfy({ simplu($0.1) || lista($0.1) }) {
                    return "{ " + p.map { JV.sir($0.0) + ": " + compact($0.1) }.joined(separator: ", ") + " }"
                }
                return compact(x, i2)
            }
            return "[\n" + r.map { i2 + $0 }.joined(separator: ",\n") + "\n" + ind + "]"
        case .obj(let p):
            if p.isEmpty { return "{}" }
            return "{\n" + p.map { i2 + JV.sir($0.0) + ": " + compact($0.1, i2) }.joined(separator: ",\n") + "\n" + ind + "}"
        default: return v.js()
        }
    }
}

extension Store {
    /// Drop din ACUM: pasul iese din listă (renunțat), rândul din azi.json e lăsat. Întoarce ce trebuie pentru „Anulează”.
    @discardableResult
    func lasa(_ e: Element, nota: String = Scrieri.notaDrop) throws -> Scrieri.Anulare {
        let a = try Scrieri.lasa(folder: folder, id: e.id, rand: e.esteSintetic ? e.randAzi : nil, text: e.text, azi: aziText, nota: nota)
        incarca()
        return a
    }

    /// „+1 săpt” din ACUM. Întoarce anularea și banda în care a ajuns pasul (nil dacă nu mai e în listă).
    func amana(_ e: Element, zile: Int = 7) throws -> (Scrieri.Anulare, String?) {
        let a = try Scrieri.amana(folder: folder, id: e.id, text: e.text, zile: zile, azi: aziText)
        incarca()
        let Z = zileAcum
        return (a, elemente().first { $0.id == e.id && $0.stare != "gata" }.map { Store.banda($0, Z) })
    }

    /// Bifa din ACUM (și din „Azi” de pe ecranul lunii): ce înseamnă depinde de al cui e pasul următor (Radu, secțiunea 4).
    @discardableResult
    func bifeaza(_ e: Element) throws -> Scrieri.Anulare {
        let fel: Scrieri.FelBifa = e.esteSintetic ? .rand : e.parteaMea ? .parteaMea : .gata
        let a = try Scrieri.bifaAcum(folder: folder, id: e.id, fel: fel, rand: e.randAzi, text: e.text, azi: aziText)
        incarca()
        return a
    }

    func anuleaza(_ a: Scrieri.Anulare) throws {
        try Scrieri.anuleaza(folder: folder, a, azi: aziText)
        incarca()
    }

    /// „Nu acum” din Unul câte unul, scris în date (`dest nu-acum`); cardurile de pe board-uri nu se scriu (nil).
    func nuAcum(_ e: Element) throws -> Scrieri.Anulare? {
        guard e.sursa == "destinatie" else { return nil }
        let a = try Scrieri.nuAcum(folder: folder, id: e.id, rand: e.esteSintetic ? e.randAzi : nil, text: e.text, azi: aziText)
        incarca()
        return a
    }

    func redeschide(_ e: Element) throws {
        try Scrieri.redeschide(folder: folder, id: e.id, rand: e.randAzi, azi: aziText)
        incarca()
    }

    func comutaObicei(_ id: String, zi: String? = nil) throws {
        let z = zi ?? aziText
        try Scrieri.bifaObicei(folder: folder, id: id, zi: z, bifat: !bifeObicei(id).zile.contains(z))
        incarca()
    }
}
