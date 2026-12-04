import Foundation
import Observation

/// Citește folderul de date, îl urmărește pe disc și scrie cele trei lucruri pe care le are voie
/// să le scrie aplicația: bifa de azi, răspunsul la un semnal și un câștig nou.
@Observable
final class Store {
    private(set) var folder: URL
    private(set) var destinatie: DestinatieFile?
    private(set) var an: AnFile?
    private(set) var luni: [String: LunaFile] = [:]
    private(set) var azi: AziFile?
    private(set) var semnale: [Semnal] = []
    private(set) var castiguri: [Castig] = []
    private(set) var lucruri: [Lucru] = []
    private(set) var erori: [String] = []
    private(set) var echipa = Echipa()
    private(set) var fise: [String: FisaAgent] = [:]
    private(set) var reincarcat = Date()

    @ObservationIgnored private var semnatura = ""
    @ObservationIgnored private var timer: Timer?

    static let cheieFolder = "folderDate"

    init() {
        folder = Store.folderImplicit()
        incarca()
        porneste()
    }

    /// 1. folderul ales din meniu, 2. variabila DESTINATIE_DATE, 3. folderul privat din proiect.
    static func folderImplicit() -> URL {
        if let s = UserDefaults.standard.string(forKey: cheieFolder), !s.isEmpty {
            return URL(fileURLWithPath: s, isDirectory: true)
        }
        if let s = ProcessInfo.processInfo.environment["DESTINATIE_DATE"], !s.isEmpty {
            return URL(fileURLWithPath: (s as NSString).expandingTildeInPath, isDirectory: true)
        }
        return FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("My Website/.claude/agent-memory-local/destinatie", isDirectory: true)
    }

    func schimbaFolder(_ url: URL) {
        UserDefaults.standard.set(url.path, forKey: Store.cheieFolder)
        folder = url
        semnatura = ""
        incarca()
    }

    var areDate: Bool { destinatie != nil }

    // MARK: - Citire și urmărire

    private var fisiere: [URL] {
        var l = ["destinatie.json", "an.json", "azi.json", "semnale.json", "castiguri.json"].map { folder.appendingPathComponent($0) }
        let dirLuni = folder.appendingPathComponent("luni", isDirectory: true)
        let continut = (try? FileManager.default.contentsOfDirectory(at: dirLuni, includingPropertiesForKeys: nil)) ?? []
        l += continut.filter { $0.pathExtension == "json" }.sorted { $0.path < $1.path }
        return l
    }

    /// v3: un lucru = un fișier în taskuri/. Pot fi mii, deci nu le urmărim pe fiecare: `dest` scrie
    /// atomic (fișier nou + rename), iar asta schimbă data folderului. Semnătura = data folderului + câte fișiere.
    private var dirTaskuri: URL { folder.appendingPathComponent("taskuri", isDirectory: true) }
    private var semnaturaTaskuri: String {
        let a = try? FileManager.default.attributesOfItem(atPath: dirTaskuri.path)
        let d = (a?[.modificationDate] as? Date)?.timeIntervalSince1970 ?? 0
        let n = (try? FileManager.default.contentsOfDirectory(atPath: dirTaskuri.path).count) ?? -1
        return "taskuri:\(d):\(n)"
    }

    /// Echipa se citește din repo (ECHIPA.md, scorecard-urile); repo-ul e deasupra folderului de date.
    private var repo: URL? { EchipaLoader.radacina(dinDate: folder) }

    private func semnaturaCurenta() -> String {
        (fisiere + EchipaLoader.fisiere(repo)).map { u in
            let a = try? FileManager.default.attributesOfItem(atPath: u.path)
            let d = (a?[.modificationDate] as? Date)?.timeIntervalSince1970 ?? 0
            let n = (a?[.size] as? NSNumber)?.intValue ?? -1
            return "\(u.lastPathComponent):\(d):\(n)"
        }.joined(separator: "|") + "|" + semnaturaTaskuri
    }

    /// Verifică discul la 1,5 s. E mai simplu și mai sigur decât FSEvents pentru câteva fișiere mici,
    /// și prinde și scrierile atomice (fișier înlocuit), și editările pe loc.
    private func porneste() {
        timer = Timer.scheduledTimer(withTimeInterval: 1.5, repeats: true) { [weak self] _ in
            guard let self else { return }
            if self.semnaturaCurenta() != self.semnatura { self.incarca() }
        }
    }

    func incarca() {
        semnatura = semnaturaCurenta()
        var err: [String] = []
        func citeste<T: Decodable>(_ nume: String, _ t: T.Type, optional: Bool = false) -> T? {
            let u = folder.appendingPathComponent(nume)
            guard let d = try? Data(contentsOf: u) else {
                if !optional { err.append("Lipsește \(nume)") }
                return nil
            }
            do { return try JSONDecoder().decode(T.self, from: d) }
            catch { err.append("\(nume): \(Store.descrie(error))"); return nil }
        }
        destinatie = citeste("destinatie.json", DestinatieFile.self)
        an = citeste("an.json", AnFile.self, optional: true)
        azi = citeste("azi.json", AziFile.self, optional: true)
        semnale = citeste("semnale.json", [Semnal].self, optional: true) ?? []
        castiguri = citeste("castiguri.json", [Castig].self, optional: true) ?? []
        var l: [String: LunaFile] = [:]
        for u in fisiere where u.deletingLastPathComponent().lastPathComponent == "luni" {
            if let f = citeste("luni/" + u.lastPathComponent, LunaFile.self) { l[f.luna] = f }
        }
        // v3: pașii fiecărei luni vin din taskuri/ (lucrurile cu `luna`), dacă folderul există.
        var lc: [Lucru] = []
        if let nume = try? FileManager.default.contentsOfDirectory(atPath: dirTaskuri.path) {
            for n in nume.sorted() where n.hasSuffix(".json") {
                guard let d = try? Data(contentsOf: dirTaskuri.appendingPathComponent(n)) else { continue }
                do { lc.append(try JSONDecoder().decode(Lucru.self, from: d)) }
                catch { err.append("taskuri/\(n): \(Store.descrie(error))") }
            }
            for (k, f) in l {
                let ps = lc.filter { $0.luna == k && $0.estePas }.map { $0.caPas(saptamani: f.saptamani) }
                if !ps.isEmpty || f.pasi.isEmpty { l[k]?.pasi = f.pasi + ps }
            }
        }
        lucruri = lc
        luni = l
        echipa = EchipaLoader.citeste(repo: repo)
        fise = FisaLoader.fise(echipa: echipa, luni: l, folderDate: folder)
        erori = err
        reincarcat = Date()
    }

    static func descrie(_ e: Error) -> String {
        if case let DecodingError.keyNotFound(k, c) = e { return "lipsește câmpul „\(k.stringValue)” (\(cale(c)))" }
        if case let DecodingError.typeMismatch(_, c) = e { return "tip greșit la \(cale(c))" }
        if case let DecodingError.valueNotFound(_, c) = e { return "valoare lipsă la \(cale(c))" }
        if case let DecodingError.dataCorrupted(c) = e { return "JSON invalid \(c.debugDescription)" }
        return e.localizedDescription
    }
    private static func cale(_ c: DecodingError.Context) -> String {
        c.codingPath.map { $0.intValue.map(String.init) ?? $0.stringValue }.joined(separator: ".")
    }

    // MARK: - Zile

    static let fmt: DateFormatter = {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .current
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()

    /// Ziua de azi. DESTINATIE_AZI=AAAA-LL-ZZ o fixează (pentru capturi și teste).
    var aziData: Date {
        if let s = ProcessInfo.processInfo.environment["DESTINATIE_AZI"], let d = Store.fmt.date(from: s) { return d }
        return Calendar.current.startOfDay(for: Date())
    }
    var aziText: String { Store.fmt.string(from: aziData) }
    var lunaCurenta: String { String(aziText.prefix(7)) }

    var zileRamase: Int {
        guard let t = destinatie.flatMap({ Store.fmt.date(from: $0.termen) }) else { return 0 }
        return max(0, Calendar.current.dateComponents([.day], from: aziData, to: t).day ?? 0)
    }
    /// Cât din drum a trecut în calendar, de la prima lună din an.json până la termen.
    var timpTrecut: Double {
        guard let t = destinatie.flatMap({ Store.fmt.date(from: $0.termen) }),
              let start = Store.fmt.date(from: (an?.luni.first?.luna ?? lunaCurenta) + "-01") else { return 0 }
        let tot = t.timeIntervalSince(start), trecut = aziData.timeIntervalSince(start)
        return tot > 0 ? min(1, max(0, trecut / tot)) : 0
    }

    // MARK: - Pași și progres

    private var bifatePas: Set<String> {
        guard let a = azi else { return [] }
        return Set(a.randuri.filter(\.bifat).compactMap(\.lucru))
    }

    /// Starea pe care o arată aplicația: un pas bifat azi contează „gata”, chiar dacă ședința
    /// de dimineață nu l-a trecut încă în fișierul lunii; un pas negata cu termenul trecut e întârziat.
    func stare(_ p: Pas) -> StarePas {
        if bifatePas.contains(p.id) { return .gata }
        let s = StarePas.din(p.stare)
        if s != .gata, let t = p.termen, t < aziText { return .late }
        return s
    }

    var totiPasii: [Pas] { luni.keys.sorted().flatMap { luni[$0]!.pasi } }

    func pasi(arie: String) -> [Pas] { totiPasii.filter { $0.arie == arie } }

    /// (gata, în lucru, total) pe o arie, în toate lunile. Formula lui Radu: pași gata / pași planificați.
    func progres(_ arie: String) -> (gata: Double, lucru: Double, total: Int) {
        let ps = pasi(arie: arie)
        guard !ps.isEmpty else { return (0, 0, 0) }
        let n = Double(ps.count)
        return (Double(ps.filter { stare($0) == .gata }.count) / n,
                Double(ps.filter { stare($0) == .lucru }.count) / n, ps.count)
    }

    /// Valoarea barei unei arii. Dacă aria are `procent` (o măsură), bara arată procentul.
    func valoare(_ a: Arie) -> (gata: Double, lucru: Double) {
        if let p = a.procent { return (min(1, max(0, p / 100)), 0) }
        let p = progres(a.id)
        return (p.gata, p.lucru)
    }

    func eticheta(_ a: Arie) -> String {
        if let p = a.procent { return "\(Int(p.rounded())) %" }
        let p = progres(a.id)
        if p.total == 0 { return "de definit" }
        return "\(Int((p.gata * Double(p.total)).rounded())) din \(p.total)"
    }

    var arii: [Arie] { destinatie?.arii ?? [] }
    func arii(profesional: Bool) -> [Arie] { arii.filter { $0.profesional == profesional } }
    func arie(_ id: String?) -> Arie? { arii.first { $0.id == id } }

    /// Inelul unui fir = media celor 4 bare ale lui.
    func medie(profesional: Bool) -> Double {
        let l = arii(profesional: profesional)
        guard !l.isEmpty else { return 0 }
        return l.map { valoare($0).gata }.reduce(0, +) / Double(l.count)
    }
    func firConfirmat(profesional: Bool) -> Bool { arii(profesional: profesional).contains { $0.esteConfirmata } }

    /// Contorul „pași făcuți până acum”: toți pașii gata, din toate lunile. Doar crește.
    var pasiFacuti: Int { totiPasii.filter { stare($0) == .gata }.count }

    func asteaptaDupaAlex(luna: String) -> Int {
        (luni[luna]?.pasi ?? []).filter { stare($0) == .alex }.count
    }

    var semnalDeschis: Semnal? {
        semnale.filter { norm($0.stare) == "deschis" }.sorted { $0.data > $1.data }.first
    }
    func textSemnal(_ s: Semnal) -> String {
        let n = asteaptaDupaAlex(luna: lunaCurenta)
        return s.text.replacingOccurrences(of: "{asteapta}", with: n == 1 ? "1 lucru" : "\(n) lucruri")
    }

    func lunaIncheiata(_ luna: String) -> Bool { luna < lunaCurenta }

    // MARK: - Scrieri (doar trei)

    /// Cheile ies în ordine alfabetică: JSONEncoder nu păstrează ordinea, iar așa diferențele rămân stabile.
    private func scrie<T: Encodable>(_ v: T, _ nume: String) {
        let e = JSONEncoder()
        e.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        guard let d = try? e.encode(v) else { return }
        try? d.write(to: folder.appendingPathComponent(nume), options: .atomic)
        incarca()
    }

    /// Recitește de pe disc înainte să scrie: un agent poate fi scris fișierul între timp.
    func comutaBifa(_ rand: RandAzi) {
        let u = folder.appendingPathComponent("azi.json")
        guard let d = try? Data(contentsOf: u), var f = try? JSONDecoder().decode(AziFile.self, from: d),
              let i = f.randuri.firstIndex(where: { $0.id == rand.id }) else { return }
        f.randuri[i].bifat.toggle()
        scrie(f, "azi.json")
    }

    func raspunde(_ semnal: Semnal, _ raspuns: String) {
        let u = folder.appendingPathComponent("semnale.json")
        guard let d = try? Data(contentsOf: u), var l = try? JSONDecoder().decode([Semnal].self, from: d),
              let i = l.firstIndex(where: { $0.id == semnal.id }) else { return }
        l[i].raspuns_alex = raspuns
        l[i].data_raspuns = aziText
        l[i].stare = "închis"
        scrie(l, "semnale.json")
    }

    func adaugaCastig(ce: String, arie: String?) {
        let u = folder.appendingPathComponent("castiguri.json")
        var l: [Castig] = []
        if let d = try? Data(contentsOf: u) {
            // Dacă fișierul există, dar nu se poate citi, nu-l suprascriem: ar pierde câștigurile.
            guard let vechi = try? JSONDecoder().decode([Castig].self, from: d) else { return }
            l = vechi
        }
        l.append(Castig(data: aziText, arie: arie, ce: ce, cine: "alex", public: false))
        scrie(l, "castiguri.json")
    }
}
