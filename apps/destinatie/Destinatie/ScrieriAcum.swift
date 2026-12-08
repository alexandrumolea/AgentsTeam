import Foundation

/// Scrierile tab-urilor ACUM și Obiceiuri (D-126; Radu, secțiunile 4 și 7). Toate sub lacătul lui `dest`, pe fișierul recitit
/// de pe disc, atomic. Aplicația scrie doar:
/// - bifa unui lucru al lui Alex: „gata” (formatul de azi: `stare`, `gata_la`; v3: ca `dest inchide <id> gata`);
/// - „am făcut partea mea” la lucrul unui agent care așteaptă după Alex (azi: `stare: în lucru`, `alex_facut`;
///   v3: ca `dest raspunde <id> "Făcut"`);
/// - rândul legat din azi.json (`bifat`, `gata_la`), în oglindă; un rând fără lucru se bifează doar în azi.json;
/// - anularea (starea de dinainte) și „Redeschide” din coș;
/// - bifa zilei unui obicei, în obiceiuri/AAAA-LL.json.
extension Scrieri {
    enum FelBifa: Equatable { case gata, parteaMea, rand }

    /// Ce trebuie ca bifa să se poată anula.
    struct Anulare: Equatable {
        var id: String
        var fel: FelBifa
        var stareDinainte: String
        var rand: Int?
        var text: String
    }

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
            switch a.fel {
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
            }
            try randAzi(f, id: a.fel == .rand ? nil : a.id, index: a.fel == .rand ? a.rand : nil, bifat: false, azi: z)
        }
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
