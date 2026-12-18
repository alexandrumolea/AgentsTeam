import Foundation

/// JSON cu ordinea cheilor păstrată, scris exact ca `JSON.stringify(v, null, 2)` din Node.
/// Așa aplicația și comanda `dest` scriu aceleași fișiere, octet cu octet (testul din cli/teste le compară).
indirect enum JV: Equatable {
    case obj([(String, JV)])
    case arr([JV])
    case str(String)
    case num(String)        // tokenul din fișier, neschimbat
    case bool(Bool)
    case null

    static func == (a: JV, b: JV) -> Bool { a.js() == b.js() }

    subscript(_ k: String) -> JV? {
        get { if case .obj(let p) = self { return p.first { $0.0 == k }?.1 }; return nil }
        set {
            guard case .obj(var p) = self else { return }
            if let i = p.firstIndex(where: { $0.0 == k }) {
                if let v = newValue { p[i].1 = v } else { p.remove(at: i) }
            } else if let v = newValue { p.append((k, v)) }
            self = .obj(p)
        }
    }
    var text: String? { if case .str(let s) = self { return s }; return nil }
    var lista: [JV]? { if case .arr(let a) = self { return a }; return nil }
    var numar: Int? { if case .num(let n) = self { return Int(n) }; return nil }

    // MARK: Scriere (ca JSON.stringify(v, null, 2))

    func js(_ ind: String = "") -> String {
        switch self {
        case .null: return "null"
        case .bool(let b): return b ? "true" : "false"
        case .num(let n): return n
        case .str(let s): return JV.sir(s)
        case .arr(let a):
            if a.isEmpty { return "[]" }
            let i2 = ind + "  "
            return "[\n" + a.map { i2 + $0.js(i2) }.joined(separator: ",\n") + "\n" + ind + "]"
        case .obj(let p):
            if p.isEmpty { return "{}" }
            let i2 = ind + "  "
            return "{\n" + p.map { i2 + JV.sir($0.0) + ": " + $0.1.js(i2) }.joined(separator: ",\n") + "\n" + ind + "}"
        }
    }

    static func sir(_ s: String) -> String {
        var o = "\""
        for u in s.unicodeScalars {
            switch u {
            case "\"": o += "\\\""
            case "\\": o += "\\\\"
            case "\n": o += "\\n"
            case "\r": o += "\\r"
            case "\t": o += "\\t"
            case "\u{08}": o += "\\b"
            case "\u{0C}": o += "\\f"
            default:
                if u.value < 0x20 { o += String(format: "\\u%04x", u.value) } else { o.unicodeScalars.append(u) }
            }
        }
        return o + "\""
    }

    // MARK: Citire

    static func parse(_ d: Data) throws -> JV {
        var p = Parser(b: Array(d))
        p.spatiu()
        let v = try p.valoare()
        p.spatiu()
        guard p.i == p.b.count else { throw Scrieri.Eroare("JSON: text în plus după valoare") }
        return v
    }

    private struct Parser {
        var b: [UInt8]
        var i = 0
        mutating func spatiu() { while i < b.count, [0x20, 0x0A, 0x0D, 0x09].contains(b[i]) { i += 1 } }
        mutating func valoare() throws -> JV {
            guard i < b.count else { throw Scrieri.Eroare("JSON incomplet") }
            switch b[i] {
            case UInt8(ascii: "{"):
                i += 1; spatiu()
                var p: [(String, JV)] = []
                if b[i] == UInt8(ascii: "}") { i += 1; return .obj(p) }
                while true {
                    spatiu()
                    guard case .str(let k) = try valoare() else { throw Scrieri.Eroare("JSON: cheie invalidă") }
                    spatiu(); guard b[i] == UInt8(ascii: ":") else { throw Scrieri.Eroare("JSON: lipsește „:”") }
                    i += 1; spatiu()
                    p.append((k, try valoare())); spatiu()
                    if b[i] == UInt8(ascii: ",") { i += 1; continue }
                    guard b[i] == UInt8(ascii: "}") else { throw Scrieri.Eroare("JSON: lipsește „}”") }
                    i += 1; return .obj(p)
                }
            case UInt8(ascii: "["):
                i += 1; spatiu()
                var a: [JV] = []
                if b[i] == UInt8(ascii: "]") { i += 1; return .arr(a) }
                while true {
                    spatiu(); a.append(try valoare()); spatiu()
                    if b[i] == UInt8(ascii: ",") { i += 1; continue }
                    guard b[i] == UInt8(ascii: "]") else { throw Scrieri.Eroare("JSON: lipsește „]”") }
                    i += 1; return .arr(a)
                }
            case UInt8(ascii: "\""):
                i += 1
                var u16: [UInt16] = []
                var bytes: [UInt8] = []
                func golesteBytes() { if !bytes.isEmpty { u16 += Array(String(decoding: bytes, as: UTF8.self).utf16); bytes = [] } }
                while b[i] != UInt8(ascii: "\"") {
                    if b[i] == UInt8(ascii: "\\") {
                        golesteBytes()
                        i += 1
                        switch b[i] {
                        case UInt8(ascii: "n"): u16.append(0x0A)
                        case UInt8(ascii: "r"): u16.append(0x0D)
                        case UInt8(ascii: "t"): u16.append(0x09)
                        case UInt8(ascii: "b"): u16.append(0x08)
                        case UInt8(ascii: "f"): u16.append(0x0C)
                        case UInt8(ascii: "u"):
                            let h = String(decoding: b[(i + 1)...(i + 4)], as: UTF8.self)
                            guard let v = UInt16(h, radix: 16) else { throw Scrieri.Eroare("JSON: \\u invalid") }
                            u16.append(v); i += 4
                        default: u16.append(UInt16(b[i]))
                        }
                        i += 1
                    } else { bytes.append(b[i]); i += 1 }
                }
                golesteBytes()
                i += 1
                return .str(String(decoding: u16, as: UTF16.self))
            case UInt8(ascii: "t"): i += 4; return .bool(true)
            case UInt8(ascii: "f"): i += 5; return .bool(false)
            case UInt8(ascii: "n"): i += 4; return .null
            default:
                let s = i
                while i < b.count, "+-0123456789.eE".utf8.contains(b[i]) { i += 1 }
                guard i > s else { throw Scrieri.Eroare("JSON: caracter neașteptat") }
                return .num(String(decoding: b[s..<i], as: UTF8.self))
            }
        }
    }
}

/// Scrierile modulului Personal (D-118). Aceleași reguli ca `adaugaPersonal` din cli/date.mjs și ca `dest inchide`
/// / `dest redeschide`: lacătul `.dest.lock`, fișierul recitit de pe disc, scriere atomică (temporar + rename).
/// - folder v3 (există taskuri/): un fișier nou în taskuri/ cu ID-ul T-NNN următor (taskuri/ și docs/taskuri.md);
/// - folder vechi (luni cu pasi[]): un pas nou în luni/<luna>.json → pasi[], cu ID-ul următor „pNN”.
/// Spre deosebire de `dest`, aplicația nu face commit în repo-ul de date: îl face următoarea comandă `dest`.
enum Scrieri {
    struct Eroare: Error, LocalizedError { var mesaj: String; init(_ m: String) { mesaj = m }; var errorDescription: String? { mesaj } }

    /// Ordinea cheilor unui lucru (ORDINE din cli/reguli.mjs).
    static let ordine = ["id", "tip", "titlu", "owner", "arie", "departament", "stare", "stare_din", "luna", "saptamana", "termen",
        "platforma", "scor", "propusa", "revino", "descriere", "ce_cere", "urmatorul_pas", "recomandare", "obiective", "de_ce",
        "pastrat", "decis", "intrebare", "depinde_de", "raspuns_extern", "sursa",
        "checklist", "jurnal", "legaturi", "inchis", "sensibil", "public", "import", "creat", "actualizat", "versiune"]
    static let pastreaza: Set<String> = ["id", "tip", "titlu", "stare", "creat", "actualizat", "versiune"]

    /// `ordoneaza` din cli/reguli.mjs: cheile în ordinea fixă, apoi celelalte alfabetic; fără null și liste goale
    /// (în afară de cele obligatorii), fără `sensibil`/`public` false.
    static func ordoneaza(_ l: JV) -> JV {
        guard case .obj(let p) = l else { return l }
        let chei = ordine.filter { k in p.contains { $0.0 == k } } + p.map(\.0).filter { !ordine.contains($0) }.sorted()
        var out: [(String, JV)] = []
        for k in chei {
            guard let v = p.first(where: { $0.0 == k })?.1 else { continue }
            let gol = v == .null || v == .arr([])
            if gol && !pastreaza.contains(k) { continue }
            if (k == "sensibil" || k == "public") && v == .bool(false) { continue }
            out.append((k, v))
        }
        return .obj(out)
    }

    /// `acum()` din cli/reguli.mjs: 2026-12-04T09:41:00+02:00.
    static func acum(_ d: Date = Date()) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: d)
        let o = TimeZone.current.secondsFromGMT(for: d) / 60
        return String(format: "%04d-%02d-%02dT%02d:%02d:%02d%@%02d:%02d", c.year!, c.month!, c.day!, c.hour!, c.minute!, c.second!,
                      o >= 0 ? "+" : "-", abs(o) / 60, abs(o) % 60)
    }

    // MARK: Lacătul și fișierele

    static func cuLacat<T>(_ folder: URL, _ fn: () throws -> T) throws -> T {
        let l = folder.appendingPathComponent(".dest.lock")
        let fm = FileManager.default
        let t0 = Date()
        while true {
            do { try fm.createDirectory(at: l, withIntermediateDirectories: false); break }
            catch {
                if let a = try? fm.attributesOfItem(atPath: l.path), let d = a[.modificationDate] as? Date, Date().timeIntervalSince(d) > 60 {
                    try? fm.removeItem(at: l); continue
                }
                if Date().timeIntervalSince(t0) > 20 { throw Eroare("Folderul de date e blocat de altă scriere de peste 20 s. Încearcă din nou.") }
                usleep(useconds_t(25_000 + Int.random(in: 0..<50_000)))
            }
        }
        defer { try? fm.removeItem(at: l) }
        return try fn()
    }

    static func citeste(_ u: URL) throws -> JV { try JV.parse(try Data(contentsOf: u)) }
    static func scrie(_ v: JV, _ u: URL) throws {
        let tmp = u.deletingLastPathComponent().appendingPathComponent("\(u.lastPathComponent).\(getpid()).\(Int(Date().timeIntervalSince1970 * 1000)).tmp")
        try (v.js() + "\n").data(using: .utf8)!.write(to: tmp)
        _ = try FileManager.default.replaceItemAt(u, withItemAt: tmp)
    }

    static func dirTaskuri(_ f: URL) -> URL { f.appendingPathComponent("taskuri", isDirectory: true) }
    static func eV3(_ f: URL) -> Bool { FileManager.default.fileExists(atPath: dirTaskuri(f).path) }

    static func luni(_ f: URL) -> [String: (URL, JV)] {
        let d = f.appendingPathComponent("luni", isDirectory: true)
        var out: [String: (URL, JV)] = [:]
        for n in (try? FileManager.default.contentsOfDirectory(atPath: d.path)) ?? [] where n.range(of: #"^\d{4}-\d{2}\.json$"#, options: .regularExpression) != nil {
            let u = d.appendingPathComponent(n)
            if let v = try? citeste(u) { out[v["luna"]?.text ?? String(n.prefix(7))] = (u, v) }
        }
        return out
    }

    /// `saptamanaPentru` din cli/reguli.mjs.
    private static func saptamana(_ luna: JV?, _ zi: String) -> String? {
        for s in luna?["saptamani"]?.lista ?? [] {
            if let a = s["de_la"]?.text, let b = s["pana_la"]?.text, a <= zi, zi <= b { return s["id"]?.text }
        }
        return nil
    }

    /// `maxId` din cli/date.mjs, pentru T: în taskuri/ și în panoul docs/taskuri.md din repo.
    private static func maxT(_ f: URL, repo: URL?) -> Int {
        var m = 0
        for n in (try? FileManager.default.contentsOfDirectory(atPath: dirTaskuri(f).path)) ?? [] {
            let x = n.replacingOccurrences(of: ".json", with: "")
            if x.hasPrefix("T-"), let v = Int(x.dropFirst(2)) { m = max(m, v) }
        }
        if let repo, ProcessInfo.processInfo.environment["DEST_FARA_PANOURI"] == nil,
           let t = try? String(contentsOf: repo.appendingPathComponent("docs/taskuri.md"), encoding: .utf8) {
            for l in t.components(separatedBy: "\n") where l.hasPrefix("| T-") {
                let num = l.dropFirst(4).prefix { $0.isNumber }
                if l.dropFirst(4 + num.count).hasPrefix(" |"), let v = Int(num) { m = max(m, v) }
            }
        }
        return m
    }

    // MARK: Adaugă

    /// Un lucru personal nou. `arie`: P1–P4 sau nil (Administrativ). Întoarce id-ul.
    @discardableResult
    static func adaugaPersonal(folder f: URL, repo: URL?, text: String, arie: String?, termen: String?, azi z: String) throws -> String {
        let titlu = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !titlu.isEmpty else { throw Eroare("Lipsește textul.") }
        let arie = arie == "ADMIN" ? nil : arie
        if let a = arie, !["P1", "P2", "P3", "P4"].contains(a) { throw Eroare("Aria „\(a)” nu e personală.") }
        let sensibil = arie == "P1"
        let lunaDin = { (s: String) in String(s.prefix(7)) }
        return try cuLacat(f) {
            let ln = luni(f)
            let opt: (String?) -> JV = { $0.map { .str($0) } ?? .null }
            if eV3(f) {
                let luna = termen.map(lunaDin) ?? lunaDin(z)
                let id = String(format: "T-%03d", maxT(f, repo: repo) + 1)
                let l: JV = .obj([
                    ("id", .str(id)), ("tip", .str("task")), ("titlu", .str(titlu)), ("owner", .str("alex")), ("arie", opt(arie)),
                    ("stare", .str("de făcut")), ("stare_din", .str(z)), ("luna", .str(luna)),
                    ("saptamana", opt(saptamana(ln[luna]?.1, termen ?? z))), ("termen", opt(termen)),
                    ("sursa", .obj([("canal", .str("aplicatie")), ("data", .str(z))])),
                    ("jurnal", .arr([.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("creat (aplicatie)"))])])),
                    ("sensibil", .bool(sensibil)), ("public", .bool(false)), ("creat", .str(z)),
                    ("versiune", .num("1")), ("actualizat", .str(acum())),
                ])
                try scrie(ordoneaza(l), dirTaskuri(f).appendingPathComponent("\(id).json"))
                return id
            }
            let luna = termen.flatMap { ln[lunaDin($0)] != nil ? lunaDin($0) : nil } ?? lunaDin(z)
            guard let e = ln[luna] else { throw Eroare("luni/\(luna).json nu există încă: luna curentă trebuie să aibă fișier.") }
            let u = e.0
            var fis = e.1
            let zs = termen.flatMap { lunaDin($0) == luna ? $0 : nil } ?? z
            let sapt = saptamana(fis, zs) ?? fis["saptamani"]?.lista?.last?["id"]?.text ?? "S1"
            var m = 0
            for (_, (_, x)) in ln { for p in x["pasi"]?.lista ?? [] {
                if let id = p["id"]?.text, id.hasPrefix("p"), let v = Int(id.dropFirst()), id.dropFirst().allSatisfy(\.isNumber) { m = max(m, v) }
            } }
            let id = String(format: "p%02d", m + 1)
            var pas: [(String, JV)] = [("id", .str(id)), ("arie", opt(arie)), ("saptamana", .str(sapt)), ("text", .str(titlu)),
                                       ("owner", .str("Alex")), ("termen", opt(termen)), ("stare", .str("de făcut")), ("public", .bool(false))]
            if sensibil { pas.append(("sensibil", .bool(true))) }
            pas += [("sursa", .str("aplicatie")), ("adaugat", .str(z))]
            fis["pasi"] = .arr((fis["pasi"]?.lista ?? []) + [.obj(pas)])
            try scrie(fis, u)
            return id
        }
    }

    // MARK: Bifa

    /// Închide (gata) sau redeschide un lucru personal. Vechi: `stare` gata + `gata_la` (sau „de făcut”, fără `gata_la`).
    /// v3: ca `dest inchide <id> gata` / `dest redeschide`.
    static func bifaPersonal(folder f: URL, id: String, gata: Bool, azi z: String) throws {
        try cuLacat(f) { try bifaLucru(f, id: id, gata: gata, azi: z) }
    }

    /// Fără lacăt (îl ține cel care cheamă). `nota` = de ce se redeschide (v3, în jurnal).
    static func bifaLucru(_ f: URL, id: String, gata: Bool, azi z: String, nota motivRedeschis: String = "din aplicație") throws {
        if eV3(f) {
            try modificaLucru(f, id) { l in
                var jurnal = l["jurnal"]?.lista ?? []
                if gata {
                    guard l["stare"]?.text != "închis" else { return false }
                    l["inchis"] = .obj([("data", .str(z)), ("motiv", .str("gata")), ("nota", .null), ("inlocuit_de", .null)])
                    jurnal.append(.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("închis: gata"))]))
                    l["stare"] = .str("închis")
                } else {
                    guard l["stare"]?.text == "închis" else { return false }
                    let d = l["inchis"]?["data"]?.text ?? z
                    let scurt = d.count == 10 ? "\(d.suffix(2)).\(d.dropFirst(5).prefix(2))" : d
                    let nota = (l["inchis"]?["nota"]?.text).flatMap { $0.isEmpty ? nil : ": \($0)" } ?? ""
                    jurnal.append(.obj([("data", .str(z)), ("cine", .str("alex")), ("text", .str("închis \(scurt), \(l["inchis"]?["motiv"]?.text ?? "gata")\(nota); redeschis: \(motivRedeschis)"))]))
                    l["inchis"] = .null
                    l["stare"] = .str("de făcut")
                }
                l["jurnal"] = .arr(jurnal)
                l["stare_din"] = .str(z)
                return true
            }
            return
        }
        try modificaPasV2(f, id) { p in
            p["stare"] = .str(gata ? "gata" : "de făcut")
            p["gata_la"] = gata ? .str(z) : nil
        }
    }

    /// Un lucru v3, recitit de pe disc; `fn` întoarce false dacă nu e nimic de schimbat. Versiunea crește, cheile în ordinea fixă.
    static func modificaLucru(_ f: URL, _ id: String, _ fn: (inout JV) throws -> Bool) throws {
        let u = dirTaskuri(f).appendingPathComponent("\(id).json")
        var l = try citeste(u)
        guard try fn(&l) else { return }
        l["versiune"] = .num(String((l["versiune"]?.numar ?? 0) + 1))
        l["actualizat"] = .str(acum())
        try scrie(ordoneaza(l), u)
    }

    /// Un pas din luni/*.json → pasi[] (formatul de azi); restul fișierului rămâne neatins.
    static func modificaPasV2(_ f: URL, _ id: String, _ fn: (inout JV) throws -> Void) throws {
        try modificaPasV2(f, id) { p, _ in try fn(&p) }
    }

    /// La fel, cu fișierul lunii la vedere (săptămânile, pentru „+1 săpt”).
    static func modificaPasV2(_ f: URL, _ id: String, _ fn: (inout JV, JV) throws -> Void) throws {
        for (_, e) in luni(f) {
            let u = e.0
            var fis = e.1
            guard var pasi = fis["pasi"]?.lista, let i = pasi.firstIndex(where: { $0["id"]?.text == id }) else { continue }
            var p = pasi[i]
            try fn(&p, fis)
            pasi[i] = p
            fis["pasi"] = .arr(pasi)
            try scrie(fis, u)
            return
        }
        throw Eroare("Nu găsesc \(id) în luni/.")
    }

    /// Starea unui pas, așa cum e pe disc (pentru „Anulează”).
    static func stareActuala(_ f: URL, _ id: String) -> String? {
        if eV3(f) { return (try? citeste(dirTaskuri(f).appendingPathComponent("\(id).json")))?["stare"]?.text }
        for (_, e) in luni(f) { if let p = e.1["pasi"]?.lista?.first(where: { $0["id"]?.text == id }) { return p["stare"]?.text } }
        return nil
    }
}
