import Foundation

// Ecranul Echipa (D-109): organigrama, citită direct din repo, fără copie și fără pas manual.
// - echipa, categoriile și rolurile: tabelul „## Roluri” din ECHIPA.md;
// - cine stă lângă Alex și cine conduce un departament: organigrama mermaid din ECHIPA.md;
// - agenții care lipsesc din tabel: .claude/agents/*.md (frontmatter `name`, `description`);
// - livrările: rândurile din team/<nume>/scorecard.md care încep cu o dată.
// Dacă un fișier lipsește sau nu se poate citi, ecranul arată ce are.

struct AgentEchipa: Identifiable {
    var id: String                  // slug: „mike”
    var nume: String
    var categorie: String
    var rol: String
    var scop: String = ""
    var status: String = ""
    var descriere: String = ""
    var livrari = 0
    var ultima: String?             // AAAA-LL-ZZ
    var ultimaSarcina: String?
    var privat = false              // sesiune separată: arătăm doar cifrele, nu ce a lucrat

    /// „Probă 30 zile” se vede; „Activ (2026-11-17, D-052)” nu.
    var statusVizibil: String? {
        let s = status.trimmingCharacters(in: .whitespaces)
        return s.isEmpty || s.lowercased().hasPrefix("activ") ? nil : s
    }
}

struct Departament: Identifiable {
    var id: String { nume }
    var nume: String
    /// Cheia departamentului = slug(Categorie), ca în cli/reguli.mjs: „Delivery – Learning Studio” → delivery-learning-studio.
    var cheie: String { EchipaLoader.cheie(nume) }
    var sef: AgentEchipa?
    var membri: [AgentEchipa]       // fără șef
    var toti: [AgentEchipa] { (sef.map { [$0] } ?? []) + membri }
    var privat: Bool { !toti.isEmpty && toti.allSatisfy(\.privat) }
}

struct Echipa {
    var repo: URL?
    var tudor: AgentEchipa?
    var langaAlex: [Departament] = []   // legați direct de Alex în organigramă (Elena, sănătatea)
    var sina: [Departament] = []        // departamentele de sub Tudor
    var obiective: [String: String] = [:] // O1 → titlul, din docs/obiective.md (pentru tooltip)
    var erori: [String] = []

    var toti: [AgentEchipa] { (tudor.map { [$0] } ?? []) + (langaAlex + sina).flatMap(\.toti) }
    /// agent → cheia departamentului lui (slug(Categorie)).
    var departamentDe: [String: String] {
        Dictionary((langaAlex + sina).flatMap { d in d.toti.map { ($0.id, d.cheie) } }, uniquingKeysWith: { a, _ in a })
    }
    func departament(_ cheie: String) -> Departament? { (langaAlex + sina).first { $0.cheie == cheie } }
    /// Ordinea din fișă (‹ ›): Tudor, departamentele de pe șină de la stânga la dreapta, apoi grupurile de lângă Alex.
    var ordineFisa: [AgentEchipa] { (tudor.map { [$0] } ?? []) + (sina + langaAlex).flatMap(\.toti) }
    var esteGoala: Bool { toti.isEmpty }
}

enum EchipaLoader {
    /// Rădăcina repo-ului: DESTINATIE_REPO, altfel primul folder de deasupra folderului de date
    /// care are ECHIPA.md (datele reale stau în <repo>/.claude/agent-memory-local/destinatie/,
    /// iar cele de exemplu în <repo>/apps/destinatie/date-exemplu/).
    static func radacina(dinDate folder: URL) -> URL? {
        let fm = FileManager.default
        if let s = ProcessInfo.processInfo.environment["DESTINATIE_REPO"], !s.isEmpty {
            return URL(fileURLWithPath: (s as NSString).expandingTildeInPath, isDirectory: true)
        }
        var u = folder.standardizedFileURL
        for _ in 0..<10 {
            if fm.fileExists(atPath: u.appendingPathComponent("ECHIPA.md").path) { return u }
            let p = u.deletingLastPathComponent()
            if p.path == u.path { break }
            u = p
        }
        return nil
    }

    /// Fișierele urmărite pe disc (pentru reîncărcarea automată).
    static func fisiere(_ repo: URL?) -> [URL] {
        guard let repo else { return [] }
        let fm = FileManager.default
        var l = [repo.appendingPathComponent("ECHIPA.md")]
        let team = repo.appendingPathComponent("team", isDirectory: true)
        let foldere = (try? fm.contentsOfDirectory(atPath: team.path)) ?? []
        l += foldere.sorted().map { team.appendingPathComponent($0).appendingPathComponent("scorecard.md") }
        let ag = repo.appendingPathComponent(".claude/agents", isDirectory: true)
        let defs = (try? fm.contentsOfDirectory(atPath: ag.path)) ?? []
        l += defs.filter { $0.hasSuffix(".md") }.sorted().map { ag.appendingPathComponent($0) }
        // Fișa agentului: profilul, memoria (MEMORY.md și feedback_*.md), taskurile, lecțiile Elenei.
        // Folderele se recitesc la fiecare verificare, deci și fișierele noi intră în urmărire.
        l += foldere.sorted().map { team.appendingPathComponent($0).appendingPathComponent("profil.md") }
        let mem = repo.appendingPathComponent(".claude/agent-memory", isDirectory: true)
        for a in ((try? fm.contentsOfDirectory(atPath: mem.path)) ?? []).sorted() {
            let d = mem.appendingPathComponent(a, isDirectory: true)
            l.append(d.appendingPathComponent("MEMORY.md"))
            l += FisaLoader.fisiereFeedback(d).map { d.appendingPathComponent($0) }
        }
        l.append(repo.appendingPathComponent("docs/taskuri.md"))
        l.append(repo.appendingPathComponent("docs/obiective.md"))
        l.append(repo.appendingPathComponent(FisaLoader.caleLectiiElena))
        return l
    }

    static func citeste(repo: URL?) -> Echipa {
        var e = Echipa(repo: repo)
        guard let repo else {
            e.erori.append("Nu găsesc repo-ul (ECHIPA.md) deasupra folderului de date. Pornește aplicația cu DESTINATIE_REPO=<repo>.")
            return e
        }
        let echipaMd = (try? String(contentsOf: repo.appendingPathComponent("ECHIPA.md"), encoding: .utf8)) ?? ""
        if echipaMd.isEmpty { e.erori.append("Nu pot citi ECHIPA.md.") }

        // 1. Tabelul de roluri, în ordinea din fișier.
        var agenti = tabelRoluri(echipaMd)
        if !echipaMd.isEmpty && agenti.isEmpty { e.erori.append("ECHIPA.md: nu găsesc tabelul „## Roluri”.") }

        // 2. Definițiile agenților: descrierea, plus cei care lipsesc din tabel.
        for (slug, nume, descriere) in definitii(repo) {
            if let i = agenti.firstIndex(where: { $0.id == slug }) {
                agenti[i].descriere = descriere
            } else {
                agenti.append(AgentEchipa(id: slug, nume: nume, categorie: "Alții", rol: rolDin(descriere, nume: nume), descriere: descriere))
            }
        }

        // 3. Livrările din scorecard.
        for i in agenti.indices {
            let u = repo.appendingPathComponent("team/\(agenti[i].id)/scorecard.md")
            guard let t = try? String(contentsOf: u, encoding: .utf8) else { continue }
            let (n, ultima, sarcina) = livrari(t)
            agenti[i].livrari = n
            agenti[i].ultima = ultima
            agenti[i].ultimaSarcina = sarcina
        }

        // 4. Organigrama: cine e legat direct de Alex, cine conduce un departament.
        let (directAlex, sageti) = organigrama(echipaMd)

        e.tudor = agenti.first { $0.id == "tudor" }
        var ordine: [String] = []
        var grupe: [String: [AgentEchipa]] = [:]
        for a in agenti where a.id != "tudor" {
            if grupe[a.categorie] == nil { ordine.append(a.categorie) }
            grupe[a.categorie, default: []].append(a)
        }
        for cat in ordine {
            let membri = grupe[cat] ?? []
            let ids = Set(membri.map(\.id))
            // Șeful: cel care are săgeată spre toți ceilalți din departament, cel puțin doi (Andrei → Daria, Matei, Irina).
            // O săgeată între doi colegi (Victor → Maria) nu face pe nimeni șef.
            let sef = membri.count > 2 ? membri.first { m in ids.subtracting([m.id]).isSubset(of: sageti[m.id] ?? []) } : nil
            let d = Departament(nume: cat, sef: sef, membri: membri.filter { $0.id != sef?.id })
            if membri.allSatisfy({ directAlex.contains($0.id) }) { e.langaAlex.append(d) } else { e.sina.append(d) }
        }
        e.obiective = obiective((try? String(contentsOf: repo.appendingPathComponent("docs/obiective.md"), encoding: .utf8)) ?? "")
        return e
    }

    // MARK: - ECHIPA.md

    static func slug(_ s: String) -> String {
        s.replacingOccurrences(of: "*", with: "").trimmingCharacters(in: .whitespaces)
            .folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "ro")).lowercased()
    }

    /// Ca `slug` din cli/reguli.mjs: fără diacritice, litere mici, orice altceva devine „-”.
    static func cheie(_ s: String) -> String {
        let n = s.replacingOccurrences(of: "*", with: "")
            .folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "ro")).lowercased()
        var out = "", liniuta = false
        for ch in n.unicodeScalars {
            if ("a"..."z").contains(ch) || ("0"..."9").contains(ch) {
                if liniuta && !out.isEmpty { out += "-" }
                out.unicodeScalars.append(ch); liniuta = false
            } else { liniuta = true }
        }
        return out
    }

    private static func celule(_ linie: String) -> [String] {
        var t = linie.trimmingCharacters(in: .whitespaces)
        if t.hasPrefix("|") { t.removeFirst() }
        if t.hasSuffix("|") { t.removeLast() }
        return t.components(separatedBy: "|").map { $0.trimmingCharacters(in: .whitespaces) }
    }

    /// Tabelul de după „## Roluri”: coloanele se caută după nume, nu după poziție.
    static func tabelRoluri(_ md: String) -> [AgentEchipa] {
        let linii = md.components(separatedBy: .newlines)
        guard let start = linii.firstIndex(where: { $0.hasPrefix("## Roluri") }) else { return [] }
        var antet: [String] = []
        var rez: [AgentEchipa] = []
        for l in linii[(start + 1)...] {
            if l.hasPrefix("## ") { break }
            guard l.trimmingCharacters(in: .whitespaces).hasPrefix("|") else { if antet.isEmpty { continue } else { break } }
            let c = celule(l)
            if antet.isEmpty { antet = c.map { $0.lowercased() }; continue }
            if c.allSatisfy({ $0.allSatisfy { "-: ".contains($0) } }) { continue }
            func col(_ prefix: String) -> String {
                guard let i = antet.firstIndex(where: { $0.hasPrefix(prefix) }), i < c.count else { return "" }
                return c[i]
            }
            let nume = col("agent").replacingOccurrences(of: "*", with: "").trimmingCharacters(in: .whitespaces)
            guard !nume.isEmpty else { continue }
            let scop = curata(col("scop"))
            rez.append(AgentEchipa(
                id: slug(nume), nume: nume,
                categorie: col("categorie").isEmpty ? "Echipa" : col("categorie"),
                rol: curata(col("rol")), scop: scop, status: col("status"),
                privat: scop.lowercased().contains("sesiune separată")))
        }
        return rez
    }

    /// Din blocul mermaid: cine e legat direct de Alex (în afară de Tudor) și săgețile pline „A --> B & C”.
    static func organigrama(_ md: String) -> (Set<String>, [String: Set<String>]) {
        guard let a = md.range(of: "```mermaid"),
              let b = md.range(of: "```", range: a.upperBound..<md.endIndex) else { return ([], [:]) }
        var direct = Set<String>()
        var sageti: [String: Set<String>] = [:]
        func noduri(_ s: Substring) -> [String] {
            s.split(separator: "&").map { slug(String($0)) }.filter { !$0.isEmpty && $0.allSatisfy(\.isLetter) }
        }
        for l in md[a.upperBound..<b.lowerBound].split(separator: "\n") {
            let t = l.trimmingCharacters(in: .whitespaces)
            guard t.contains("->") else { continue }
            // Cuvintele scrise cu majuscule sunt noduri; etichetele săgeților sunt cu litere mici.
            let cuvinte = t.split(whereSeparator: { !$0.isLetter }).map(String.init).filter { $0 == $0.uppercased() && $0.count > 1 }
            if cuvinte.contains("ALEX") {
                for c in cuvinte where c != "ALEX" && c != "TUDOR" { direct.insert(slug(c)) }
            }
            if let r = t.range(of: " --> "), !t.contains("<-->") {
                for x in noduri(t[..<r.lowerBound]) { sageti[x, default: []].formUnion(noduri(t[r.upperBound...])) }
            }
        }
        return (direct, sageti)
    }

    /// Rândurile „| **O1** | **Titlul,** …” din docs/obiective.md → [O1: „Titlul”].
    static func obiective(_ md: String) -> [String: String] {
        var r: [String: String] = [:]
        for l in md.components(separatedBy: .newlines) where l.hasPrefix("| **O") {
            let c = celule(l)
            guard c.count >= 2 else { continue }
            let id = c[0].replacingOccurrences(of: "*", with: "")
            var t = c[1]
            if let a = t.range(of: "**"), let b = t.range(of: "**", range: a.upperBound..<t.endIndex) { t = String(t[a.upperBound..<b.lowerBound]) }
            r[id] = t.trimmingCharacters(in: CharacterSet(charactersIn: " ,.")) 
        }
        return r
    }

    // MARK: - .claude/agents

    static func definitii(_ repo: URL) -> [(String, String, String)] {
        let dir = repo.appendingPathComponent(".claude/agents", isDirectory: true)
        let fis = ((try? FileManager.default.contentsOfDirectory(atPath: dir.path)) ?? []).filter { $0.hasSuffix(".md") }.sorted()
        return fis.compactMap { f in
            guard let t = try? String(contentsOf: dir.appendingPathComponent(f), encoding: .utf8) else { return nil }
            let linii = t.components(separatedBy: .newlines)
            guard linii.first == "---" else { return nil }
            var nume = "", desc = ""
            for l in linii.dropFirst() {
                if l == "---" { break }
                if l.hasPrefix("name:") { nume = String(l.dropFirst(5)).trimmingCharacters(in: .whitespaces) }
                if l.hasPrefix("description:") { desc = String(l.dropFirst(12)).trimmingCharacters(in: .whitespaces) }
            }
            guard !nume.isEmpty else { return nil }
            return (slug(nume), nume.prefix(1).uppercased() + nume.dropFirst(), desc)
        }
    }

    /// „Mike, Developer. Folosește-l…” → „Developer”.
    static func rolDin(_ desc: String, nume: String) -> String {
        var s = Substring(desc)
        if let v = s.firstIndex(of: ","), s[..<v].lowercased() == nume.lowercased() { s = s[s.index(after: v)...] }
        if let p = s.firstIndex(of: ".") { s = s[..<p] }
        return s.trimmingCharacters(in: .whitespaces)
    }

    // MARK: - Scorecard

    /// (câte rânduri încep cu o dată, data cea mai recentă, sarcina de pe ultimul rând cu acea dată)
    static func livrari(_ md: String) -> (Int, String?, String?) {
        var n = 0
        var ultima: String?
        var sarcina: String?
        for l in md.components(separatedBy: .newlines) where l.hasPrefix("|") {
            let c = celule(l)
            guard c.count >= 2 else { continue }
            let d = c[0].replacingOccurrences(of: "*", with: "")
            guard esteData(d) else { continue }
            n += 1
            if ultima == nil || d >= ultima! { ultima = d; sarcina = curata(c[1]) }
        }
        return (n, ultima, sarcina)
    }

    static func esteData(_ s: String) -> Bool {
        let p = s.split(separator: "-", omittingEmptySubsequences: false)
        return s.count == 10 && p.count == 3 && p[0].count == 4 && p.allSatisfy { !$0.isEmpty && $0.allSatisfy(\.isNumber) }
    }

    /// Scoate markdown-ul simplu: **, `, [text](link) → text.
    static func curata(_ s: String) -> String {
        var t = s.replacingOccurrences(of: "**", with: "").replacingOccurrences(of: "`", with: "")
        while let a = t.range(of: "["), let m = t.range(of: "](", range: a.upperBound..<t.endIndex),
              let z = t.range(of: ")", range: m.upperBound..<t.endIndex) {
            t.replaceSubrange(a.lowerBound..<z.upperBound, with: t[a.upperBound..<m.lowerBound])
        }
        return t.trimmingCharacters(in: .whitespaces)
    }
}
