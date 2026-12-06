import Foundation

// Fișa agentului (D-112, specificația Ioanei: team/ioana/documente/destinatie-fisa-agentului-v1.md).
// Se citește din repo, ca organigrama; aplicația nu scrie nimic aici.
// - rolul: team/<slug>/profil.md;
// - lecțiile și memoria: .claude/agent-memory/<slug>/MEMORY.md (+ feedback_*.md) și lecțiile Elenei;
// - acțiunile: pașii din luni/*.json, docs/taskuri.md și team/<slug>/scorecard.md.
// Regulile de clasificare sunt portate din parserul de probă al Ioanei (parse.mjs). Dacă se schimbă
// acolo, se schimbă și aici, cu aceleași cifre de control.

struct ProfilAgent {
    var scop = ""
    var jobs: [String] = []
    var responsabilitati: [String] = []
    var raporteaza = ""

    /// „raportează lui Tudor”, „lucrează direct cu tine” (dacă raportează direct lui Alex).
    var raportText: String {
        let primul = raporteaza.split(whereSeparator: { $0 == " " || $0 == "(" || $0 == "," }).first.map(String.init) ?? ""
        if primul.isEmpty { return "" }
        return primul == "Alex" ? "lucrează direct cu tine" : "raportează lui \(primul)"
    }
}

/// O intrare din memorie: o lecție sau un lucru ținut minte.
struct Intrare: Identifiable {
    var id: String { "\(fisier?.lastPathComponent ?? "")#\(linie)#\(ordine)#\(deLa ?? "")" }
    var data: String?
    var dataImplicita: Bool
    var sectiune: String
    var text: String
    var fisier: URL?
    var legatura: String?           // „feedback_x.md” din linkul intrării
    var linie: Int
    var ordine: Int
    var lectie = false
    var deLa: String?               // „Alex” sau „Elena”
}

enum StareActiune: Int, CaseIterable {
    case laTine = 0, lucru, deFacut
    var eticheta: String {
        switch self { case .laTine: "la tine"; case .lucru: "în lucru"; case .deFacut: "de făcut" }
    }
}

struct Actiune: Identifiable {
    var id: String
    var text: String
    var termen: String?
    var stare: StareActiune
    var cu: String?                 // primul nume din „Pentru”, când agentul nu e primul
    var fisier: URL?
}

struct Facuta: Identifiable {
    var id: Int { ordine }
    var data: String
    var text: String
    var rezultat: String
    var ordine: Int
}

struct FisaAgent {
    var slug: String
    var nume: String
    var privat: Bool
    var profil = ProfilAgent()
    // Pentru agenții din sesiunea separată, listele rămân goale: se păstrează doar cifrele.
    var lectii: [Intrare] = []
    var memorie: [Intrare] = []
    var facute: [Facuta] = []
    var deschise: [Actiune] = []
    var nLectii = 0, nMemorie = 0, nFacute = 0, nDeschise = 0
    var nLaTine = 0
    var ultimaFacuta: String?
    var memorieFisier: URL?
    var scorecardFisier: URL?
}

enum FisaLoader {

    static func fise(echipa: Echipa, luni: [String: LunaFile], folderDate: URL) -> [String: FisaAgent] {
        guard let repo = echipa.repo else { return [:] }
        let elena = (try? String(contentsOf: repo.appendingPathComponent(caleLectiiElena), encoding: .utf8)) ?? ""
        let taskuri = (try? String(contentsOf: repo.appendingPathComponent("docs/taskuri.md"), encoding: .utf8)) ?? ""
        var r: [String: FisaAgent] = [:]
        for a in echipa.toti {
            r[a.id] = fisa(a, repo: repo, luni: luni, folderDate: folderDate, elena: elena, taskuri: taskuri)
        }
        return r
    }

    static let caleLectiiElena = "team/elena/documente/lectii.md"

    static func fisa(_ a: AgentEchipa, repo: URL, luni: [String: LunaFile], folderDate: URL, elena: String, taskuri: String) -> FisaAgent {
        var f = FisaAgent(slug: a.id, nume: a.nume, privat: a.privat)
        let profilU = repo.appendingPathComponent("team/\(a.id)/profil.md")
        f.profil = profil((try? String(contentsOf: profilU, encoding: .utf8)) ?? "")

        let dirMem = repo.appendingPathComponent(".claude/agent-memory/\(a.id)", isDirectory: true)
        f.memorieFisier = dirMem.appendingPathComponent("MEMORY.md")
        let toate = intrari(dir: dirMem)
        let elenaU = repo.appendingPathComponent(caleLectiiElena)
        let ord: (Intrare, Intrare) -> Bool = { x, y in
            let dx = x.data ?? "", dy = y.data ?? ""
            return dx != dy ? dx > dy : x.ordine > y.ordine
        }
        let lectii = (toate.filter(\.lectie) + lectiiElena(elena, nume: a.nume, fisier: elenaU)).sorted(by: ord)
        let memorie = toate.filter { !$0.lectie }.sorted(by: ord)

        f.scorecardFisier = repo.appendingPathComponent("team/\(a.id)/scorecard.md")
        let facute = facute((try? String(contentsOf: f.scorecardFisier!, encoding: .utf8)) ?? "")
        let deschise = deFacut(nume: a.nume, luni: luni, folderDate: folderDate, taskuri: taskuri,
                               taskuriU: repo.appendingPathComponent("docs/taskuri.md"))

        f.nLectii = lectii.count
        f.nMemorie = memorie.count
        f.nFacute = facute.count
        f.nDeschise = deschise.count
        f.nLaTine = deschise.filter { $0.stare == .laTine }.count
        f.ultimaFacuta = facute.first?.data
        if !a.privat {
            f.lectii = lectii
            f.memorie = memorie
            f.facute = facute
            f.deschise = deschise
        }
        return f
    }

    // MARK: - Unelte (aceleași ca în parse.mjs)

    private static func re(_ p: String, _ o: NSRegularExpression.Options = []) -> NSRegularExpression {
        try! NSRegularExpression(pattern: p, options: o)
    }
    private static func gaseste(_ r: NSRegularExpression, _ s: String) -> NSTextCheckingResult? {
        r.firstMatch(in: s, range: NSRange(s.startIndex..., in: s))
    }
    private static func grup(_ m: NSTextCheckingResult, _ i: Int, _ s: String) -> String? {
        guard let r = Range(m.range(at: i), in: s) else { return nil }
        return String(s[r])
    }
    static func potriveste(_ r: NSRegularExpression, _ s: String) -> Bool { gaseste(r, s) != nil }

    private static let reLink = re(#"\[([^\]]*)\]\([^)]*\)"#)
    /// Ca `curata` din parse.mjs: scoate **, ` și [text](link) → text.
    static func curata(_ s: String) -> String {
        let t = s.replacingOccurrences(of: "**", with: "").replacingOccurrences(of: "`", with: "")
        return reLink.stringByReplacingMatches(in: t, range: NSRange(t.startIndex..., in: t), withTemplate: "$1")
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }

    static func celule(_ linie: String) -> [String] {
        var t = linie.trimmingCharacters(in: .whitespaces)
        if t.hasPrefix("|") { t.removeFirst() }
        if t.hasSuffix("|") { t.removeLast() }
        return t.components(separatedBy: "|").map { $0.trimmingCharacters(in: .whitespaces) }
    }

    /// `\bNume\b`, ca în JS.
    static func contineNume(_ nume: String, _ s: String) -> Bool {
        potriveste(re("\\b" + NSRegularExpression.escapedPattern(for: nume) + "\\b"), s)
    }

    // MARK: - 1. Rolul

    private static let reRaport = re(#"^\*\*Raportează către:\*\*\s*(.*)$"#, [.anchorsMatchLines])

    static func profil(_ t: String) -> ProfilAgent {
        // ca `t.split(/^## /m)`: bucățile încep cu titlul secțiunii
        let bucati = t.components(separatedBy: "\n## ").enumerated().map { i, b in
            i == 0 && b.hasPrefix("## ") ? String(b.dropFirst(3)) : b
        }
        func sec(_ h: String) -> String {
            guard let b = bucati.first(where: { $0.hasPrefix(h) }) else { return "" }
            return b.dropFirst(h.count).components(separatedBy: "\n").dropFirst().joined(separator: "\n")
                .trimmingCharacters(in: .whitespacesAndNewlines)
        }
        func bullets(_ s: String) -> [String] {
            s.components(separatedBy: "\n").filter { $0.hasPrefix("- ") }.map { curata(String($0.dropFirst(2))) }
        }
        var p = ProfilAgent()
        let scop = sec("Scop").components(separatedBy: "\n\n").first ?? ""
        p.scop = curata(scop.replacingOccurrences(of: "\n", with: " "))
        p.jobs = bullets(sec("Jobs to be done"))
        p.responsabilitati = bullets(sec("Responsabilități"))
        if let m = gaseste(reRaport, t) { p.raporteaza = curata(grup(m, 1, t) ?? "") }
        return p
    }

    // MARK: - 2–3. Lecțiile și memoria

    private static let reImplicit = re(#"fără dată au fost adăugate pe (\d{4}-\d{2}-\d{2})"#)
    private static let reData = re(#"^(\d{4}-\d{2}-\d{2}):\s*"#)
    private static let reLinkIntrare = re(#"^\[([^\]]+)\]\(([^)]+\.md)\)\s*[—–-]?\s*"#)
    private static let reContinuare = re(#"^\s+\S"#)
    private static let reSectiuniLectii = re("Preferin|Lecți|Regul|Ce a mers", [.caseInsensitive])
    private static let reMarcaj = re("^(LECȚIE|LECȚII|FEEDBACK|REGULĂ|REGULA|CAPCAN|Capcan|Lecți|Regula)")
    private static let reMarcajOriunde = re("LECȚIE|FEEDBACK ALEX|REGULĂ ALEX")
    private static let reDeLaAlex = re(#"FEEDBACK ALEX|REGULĂ ALEX|LECȚIE \(Alex|\(Alex[,:)]|Alex:|Alex a (respins|ales|cerut|corectat|rescris)"#)
    private static let reDescriere = re(#"^description:\s*(.*)$"#, [.anchorsMatchLines])
    private static let reAdaugat = re(#"Adăugat:\s*(\d{4}-\d{2}-\d{2})"#)

    /// Fișierele `feedback_*.md` din folderul de memorie al agentului.
    static func fisiereFeedback(_ dir: URL) -> [String] {
        ((try? FileManager.default.contentsOfDirectory(atPath: dir.path)) ?? [])
            .filter { $0.hasPrefix("feedback_") && $0.hasSuffix(".md") }.sorted()
    }

    static func intrari(dir: URL) -> [Intrare] {
        let memU = dir.appendingPathComponent("MEMORY.md")
        let md = (try? String(contentsOf: memU, encoding: .utf8)) ?? ""
        let implicit = gaseste(reImplicit, md).flatMap { grup($0, 1, md) }
        let linii = md.components(separatedBy: "\n")
        var rez: [Intrare] = []
        var sectiune = ""
        var cur: Intrare?
        var nr = 0
        func inchide() { if let c = cur { rez.append(c); cur = nil } }
        for (i, l) in linii.enumerated() {
            if l.hasPrefix("## ") { inchide(); sectiune = curata(String(l.dropFirst(3))); continue }
            if l.hasPrefix("# ") || l.hasPrefix(">") { inchide(); continue }
            if l.hasPrefix("- ") {
                inchide()
                var text = String(l.dropFirst(2)).trimmingCharacters(in: .whitespaces)
                var data: String?
                var legatura: String?
                if let m = gaseste(reData, text) {
                    data = grup(m, 1, text)
                    text = String(text[Range(m.range, in: text)!.upperBound...])
                }
                if let m = gaseste(reLinkIntrare, text) {
                    legatura = grup(m, 2, text)
                    var rest = String(text[Range(m.range, in: text)!.upperBound...])
                    if let d2 = gaseste(reData, rest) {
                        data = data ?? grup(d2, 1, rest)
                        rest = String(rest[Range(d2.range, in: rest)!.upperBound...])
                    }
                    text = (grup(m, 1, text) ?? "") + (rest.isEmpty ? "" : ": " + rest)
                }
                let fis = legatura.map { dir.appendingPathComponent($0) } ?? memU
                cur = Intrare(data: data ?? implicit, dataImplicita: data == nil, sectiune: sectiune, text: text,
                              fisier: fis, legatura: legatura, linie: i + 1, ordine: nr)
                nr += 1
                continue
            }
            if cur != nil, potriveste(reContinuare, l) { cur!.text += " " + l.trimmingCharacters(in: .whitespaces); continue }
            if l.trimmingCharacters(in: .whitespaces).isEmpty { inchide() }
        }
        inchide()

        // fișierele feedback_*.md care nu apar în index
        let legate = Set(rez.compactMap(\.legatura))
        for f in fisiereFeedback(dir) where !legate.contains(f) {
            let u = dir.appendingPathComponent(f)
            let t = (try? String(contentsOf: u, encoding: .utf8)) ?? ""
            let desc = gaseste(reDescriere, t).flatMap { grup($0, 1, t) } ?? f
            let d = gaseste(reAdaugat, t).flatMap { grup($0, 1, t) }
            rez.append(Intrare(data: d, dataImplicita: d == nil, sectiune: "Fișier", text: desc,
                               fisier: u, legatura: f, linie: 1, ordine: nr))
            nr += 1
        }
        for i in rez.indices {
            rez[i].text = curata(rez[i].text)
            let e = rez[i]
            rez[i].lectie = (e.legatura ?? "").hasPrefix("feedback_") || potriveste(reSectiuniLectii, e.sectiune)
                || potriveste(reMarcaj, e.text) || potriveste(reMarcajOriunde, e.text)
            rez[i].deLa = rez[i].lectie && potriveste(reDeLaAlex, e.text) ? "Alex" : nil
        }
        return rez
    }

    static func lectiiElena(_ t: String, nume: String, fisier: URL) -> [Intrare] {
        t.components(separatedBy: "\n").enumerated().compactMap { i, l in
            guard l.hasPrefix("|") else { return nil }
            let c = celule(l)
            guard c.count >= 3, EchipaLoader.esteData(c[0]), contineNume(nume, c[1] + " " + c[2]) else { return nil }
            return Intrare(data: c[0], dataImplicita: false, sectiune: "Elena", text: curata(c[2]),
                           fisier: fisier, linie: i + 1, ordine: 0, lectie: true, deLa: "Elena")
        }
    }

    // MARK: - 4. Acțiunile

    static func facute(_ t: String) -> [Facuta] {
        var l: [Facuta] = []
        for linie in t.components(separatedBy: "\n") where linie.hasPrefix("|") {
            let c = celule(linie)
            let d = c.first?.replacingOccurrences(of: "*", with: "") ?? ""
            guard c.count >= 2, EchipaLoader.esteData(d) else { continue }
            l.append(Facuta(data: d, text: curata(c[1]), rezultat: curata(c.count > 2 ? c[2] : ""), ordine: l.count))
        }
        return l.sorted { $0.data != $1.data ? $0.data > $1.data : $0.ordine > $1.ordine }
    }

    static func stareTask(_ s: String) -> StareActiune? {
        let x = s.lowercased()
        if x.hasPrefix("gata") || x.hasPrefix("anulat") || x.hasPrefix("înlocuit") { return nil }
        if x.hasPrefix("în lucru") { return .lucru }
        if x.hasPrefix("la alex") || x.hasPrefix("așteaptă") { return .laTine }
        return .deFacut   // nou, de făcut, amânat
    }

    private static let reTask = re(#"T-\d{3}"#)
    private static let reRandTask = re(#"^\| T-\d+"#)
    private static let reTaiere = re(#"[.:;]\s"#)

    static func deFacut(nume: String, luni: [String: LunaFile], folderDate: URL, taskuri: String, taskuriU: URL) -> [Actiune] {
        var out: [Actiune] = []
        var idsInPasi = Set<String>()
        for k in luni.keys.sorted() {
            guard let d = luni[k] else { continue }
            let u = folderDate.appendingPathComponent("luni/\(d.luna).json")
            for p in d.pasi {
                let tot = [p.id, p.arie ?? "", p.saptamana, p.text, p.owner, p.termen ?? "", p.stare, p.unde_suntem ?? ""].joined(separator: " ")
                for m in reTask.matches(in: tot, range: NSRange(tot.startIndex..., in: tot)) {
                    if let r = Range(m.range, in: tot) { idsInPasi.insert(String(tot[r])) }
                }
                guard p.owner == nume, !norm(p.stare).hasPrefix("gata") else { continue }
                let s: StareActiune = switch StarePas.din(p.stare) {
                case .alex: .laTine
                case .lucru: .lucru
                default: .deFacut
                }
                out.append(Actiune(id: p.id, text: textPas(p, arata: false), termen: p.termen, stare: s, fisier: u))
            }
        }
        for l in taskuri.components(separatedBy: "\n") where potriveste(reRandTask, l) {
            let c = celule(l)   // ID, Data, De la, Pentru, Task, De ce, Nivel, Status, Rezultat, Sesiune
            let pentru = c.count > 3 ? c[3] : ""
            guard contineNume(nume, pentru), let s = stareTask(c.count > 7 ? c[7] : ""), !idsInPasi.contains(c[0]) else { continue }
            let primul = pentru.trimmingCharacters(in: .whitespaces)
                .split(omittingEmptySubsequences: false, whereSeparator: { $0.isWhitespace || $0 == "," || $0 == "(" }).first.map(String.init) ?? ""
            let cu = primul == nume ? nil
                : pentru.split(omittingEmptySubsequences: false, whereSeparator: { $0.isWhitespace || ",()".contains($0) }).first.map(String.init)
            var text = curata(c.count > 4 ? c[4] : "")
            if let m = gaseste(reTaiere, text), let r = Range(m.range, in: text) { text = String(text[..<r.lowerBound]) }
            out.append(Actiune(id: c[0], text: text, termen: nil, stare: s, cu: cu, fisier: taskuriU))
        }
        return out.enumerated().sorted { x, y in
            let a = x.element, b = y.element
            if a.stare != b.stare { return a.stare.rawValue < b.stare.rawValue }
            let ta = a.termen ?? "9", tb = b.termen ?? "9"
            return ta != tb ? ta < tb : x.offset < y.offset
        }.map(\.element)
    }

    // MARK: - Afișare

    private static let reMajuscule = re(#"^((?:[A-ZĂÂÎȘȚ]{2,}\s?)+)(?=[\s(:,]|$)"#)

    /// „FEEDBACK ALEX pe v4” → „Feedback Alex pe v4”: majusculele de la început devin propoziție.
    static func textul(_ t: String) -> String {
        guard let m = gaseste(reMajuscule, t), let r = Range(m.range, in: t) else { return t }
        var s = t[r].lowercased(with: Locale(identifier: "ro"))
        s = re(#"\balex\b"#).stringByReplacingMatches(in: s, range: NSRange(s.startIndex..., in: s), withTemplate: "Alex")
        let prima = s.prefix(1).uppercased(with: Locale(identifier: "ro")) + s.dropFirst()
        return prima + t[r.upperBound...]
    }

    /// „Copywriting (din 2026-11-20, D-076): articole…” → „Copywriting”;
    /// „Închide buclele. Tot ce spune Alex…” → „Închide buclele” (prima propoziție).
    static func responsabilitateScurta(_ r: String) -> String {
        var t = re(#"\s*\(.*?\)"#).stringByReplacingMatches(in: r, range: NSRange(r.startIndex..., in: r), withTemplate: "")
        t = t.components(separatedBy: ":").first ?? t
        if let p = t.range(of: ". ") { t = String(t[..<p.lowerBound]) }
        return t.trimmingCharacters(in: .whitespaces)
    }
}
