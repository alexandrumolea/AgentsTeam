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
    /// departamente.json (opțional). nil = fișierul lipsește; ecranul departamentelor spune asta.
    private(set) var departamente: DepartamenteFile?
    /// externe/*.json: board-urile citite (WISE, Health), ca pași. Nu intră în luni (Harta lunii, exportul).
    private(set) var externe: [ExternFile] = []
    private(set) var pasiExterne: [Pas] = []
    private(set) var erori: [String] = []
    private(set) var echipa = Echipa()
    private(set) var fise: [String: FisaAgent] = [:]
    private(set) var reincarcat = Date()
    /// obiceiuri/AAAA-LL.json (D-126), după lună.
    private(set) var obiceiuri: [String: ObiceiuriLuna] = [:]
    /// sedinte/*.md (D-126), de la cea mai veche la cea mai nouă.
    private(set) var sedinte: [Sedinta] = []
    /// Formatul de azi: pașii lăsați cu Drop (`stare: "renunțat"`), după lună. Nu stau în `luni`, deci nu intră
    /// în ACUM, în Luna și nici în numărătoare; apar doar la „Închise” (renunțat) în departamente.
    private(set) var pasiRenuntati: [String: [Pas]] = [:]
    /// nutritie/zile/*.json (alimentația, Simona), de la cea mai veche zi la cea mai nouă. Doar citite.
    private(set) var zileNutritie: [NutritieZi] = []
    /// nutritie/alimente.json: „Ce îmi face bine”. nil = fișierul lipsește (secțiunea nu apare).
    private(set) var alimente: AlimenteFile?
    /// sala/antrenamente.json: „La sală” (Vlad). nil = fișierul lipsește sau nu se poate citi (secțiunea nu apare).
    private(set) var sala: SalaFile?
    /// timp/AAAA-LL.json: sesiunile ceasului din „Unul câte unul” (I-041), din toate lunile, în ordinea fișierelor.
    private(set) var timp: [SesiuneTimp] = []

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
        var l = ["destinatie.json", "an.json", "azi.json", "semnale.json", "castiguri.json", "departamente.json"].map { folder.appendingPathComponent($0) }
        let dirLuni = folder.appendingPathComponent("luni", isDirectory: true)
        let continut = (try? FileManager.default.contentsOfDirectory(at: dirLuni, includingPropertiesForKeys: nil)) ?? []
        l += continut.filter { $0.pathExtension == "json" }.sorted { $0.path < $1.path }
        let dirExt = folder.appendingPathComponent("externe", isDirectory: true)
        l += ((try? FileManager.default.contentsOfDirectory(at: dirExt, includingPropertiesForKeys: nil)) ?? [])
            .filter { $0.pathExtension == "json" }.sorted { $0.path < $1.path }
        for (d, ext) in [("obiceiuri", "json"), ("sedinte", "md"), ("nutritie/zile", "json"), ("timp", "json")] {
            l += ((try? FileManager.default.contentsOfDirectory(at: folder.appendingPathComponent(d, isDirectory: true), includingPropertiesForKeys: nil)) ?? [])
                .filter { $0.pathExtension == ext }.sorted { $0.path < $1.path }
        }
        l.append(folder.appendingPathComponent("nutritie/alimente.json"))
        l.append(folder.appendingPathComponent("sala/antrenamente.json"))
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
    var repo: URL? { EchipaLoader.radacina(dinDate: folder) }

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
        departamente = citeste("departamente.json", DepartamenteFile.self, optional: true)
        externe = fisiere.filter { $0.deletingLastPathComponent().lastPathComponent == "externe" }
            .compactMap { citeste("externe/" + $0.lastPathComponent, ExternFile.self) }
            .map { var f = $0; f.carduri = f.carduri.map(\.citit); return f }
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
        var ren: [String: [Pas]] = [:]
        for (k, f) in l where f.pasi.contains(where: \.renuntat) {
            ren[k] = f.pasi.filter(\.renuntat)
            l[k]?.pasi = f.pasi.filter { !$0.renuntat }
        }
        pasiRenuntati = ren
        luni = l
        var ob: [String: ObiceiuriLuna] = [:]
        var sd: [Sedinta] = []
        var nz: [NutritieZi] = []
        var tp: [SesiuneTimp] = []
        for u in fisiere {
            switch u.deletingLastPathComponent().lastPathComponent {
            case "timp": if let t = citeste("timp/" + u.lastPathComponent, TimpLuna.self) { tp += t.sesiuni }
            case "obiceiuri": if let o = citeste("obiceiuri/" + u.lastPathComponent, ObiceiuriLuna.self) { ob[o.luna] = o }
            case "sedinte":
                if let t = try? String(contentsOf: u, encoding: .utf8) { sd.append(Sedinta.citeste(t, nume: u.deletingPathExtension().lastPathComponent)) }
            case "zile" where u.deletingLastPathComponent().deletingLastPathComponent().lastPathComponent == "nutritie":
                if let z = citeste("nutritie/zile/" + u.lastPathComponent, NutritieZi.self) { nz.append(z) }
            default: break
            }
        }
        obiceiuri = ob
        timp = tp
        sedinte = sd.sorted { $0.id < $1.id }
        zileNutritie = nz.sorted { $0.data < $1.data }
        alimente = citeste("nutritie/alimente.json", AlimenteFile.self, optional: true)
        sala = citeste("sala/antrenamente.json", SalaFile.self, optional: true)
        Poze.goleste()
        pasiExterne = Store.pasiDin(externe, luni: l, azi: aziText)
        echipa = EchipaLoader.citeste(repo: repo)
        fise = FisaLoader.fise(echipa: echipa, luni: l, folderDate: folder)
        erori = err
        reincarcat = Date()
        ProbaLive.jurnal("date reîncărcate din \(folder.lastPathComponent)")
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

    /// Ziua în care s-a terminat un pas: `gata_la` din fișierul lunii (v3: `inchis.data`), altfel cea scrisă
    /// la bifă în azi.json. nil pentru pașii vechi, fără dată.
    func gataLa(_ p: Pas) -> String? {
        if let z = p.gata_la { return z }
        return azi?.randuri.first { $0.bifat && $0.lucru == p.id }?.gata_la
    }

    /// Săptămâna din „Făcute”: cea care conține ziua terminării; în afara lunii, prima sau ultima săptămână;
    /// fără dată, săptămâna planificată. `gataLa` o înlocuiește pe cea din date (doar la `--zbor`).
    func saptamanaFacut(_ p: Pas, in s: [Saptamana], gataLa z0: String? = nil) -> String {
        guard let z = z0 ?? gataLa(p), Store.fmt.date(from: z) != nil, z.count == 10,
              let prima = s.first, let ultima = s.last else { return p.saptamana }
        if z < prima.de_la { return prima.id }
        if z > ultima.pana_la { return ultima.id }
        return s.first { $0.de_la <= z && z <= $0.pana_la }?.id ?? p.saptamana
    }

    /// Starea pe care o arată aplicația: un pas bifat azi contează „gata”, chiar dacă ședința
    /// de dimineață nu l-a trecut încă în fișierul lunii; un pas negata cu termenul trecut e întârziat.
    func stare(_ p: Pas) -> StarePas {
        // un rând bifat cu „am făcut partea mea” (alex_facut) nu închide pasul agentului
        if bifatePas.contains(p.id) && p.alex_facut == nil { return .gata }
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

    // MARK: - Departamente

    /// Departamentul unui pas. Regula (aceeași în cli/reguli.mjs, `departamentDe`):
    /// 1. `departament` scris explicit pe pas sau pe lucru;
    /// 2. `pasi_alex` din departamente.json (pașii lui Alex, Tudor și Elena);
    /// 3. pașii personali (P1–P4) și cei fără arie nu intră în niciun departament;
    /// 4. departamentul owner-ului din ECHIPA.md, dacă e unul din departamente.json.
    func departament(_ p: Pas) -> String? {
        if let d = p.departament, !d.isEmpty { return d }
        if let d = departamente?.pasi_alex.first(where: { $0.value.contains(p.id) })?.key { return d }
        guard let a = p.arie, !a.hasPrefix("P") else { return nil }
        guard let d = echipa.departamentDe[EchipaLoader.slug(p.owner)] else { return nil }
        return (departamente?.departamente.contains { $0.id == d } ?? false) ? d : nil
    }

    /// Cardurile de pe board-uri, ca pași (aceeași regulă ca `lucruriExterne` din cli/reguli.mjs): id `<board>-<card>`;
    /// un card deschis din action plan stă în luna termenului, dar nu înainte de luna curentă.
    static func pasiDin(_ ext: [ExternFile], luni: [String: LunaFile], azi: String) -> [Pas] {
        let curenta = String(azi.prefix(7))
        return ext.flatMap { f in
            f.carduri.map { c in
                let inchis = c.stare == "închis"
                let luna = (c.termen ?? c.luna).map { String($0.prefix(7)) }.map { max($0, curenta) } ?? curenta
                let sapt = c.termen.flatMap { t in luni[luna]?.saptamani.first { $0.de_la <= t && t <= $0.pana_la }?.id } ?? ""
                let owner = switch c.owner ?? "" {
                case "alex": "Alex"
                case "andreea": "Andreea"
                case "alex+andreea": "Alex și Andreea"
                default: (c.owner ?? "").capitalized
                }
                return Pas(id: "\(EchipaLoader.cheie(f.board))-\(c.id)", arie: f.arie, saptamana: sapt, text: c.titlu, owner: owner,
                           termen: c.termen, stare: inchis ? "gata" : (c.lucru ?? "de făcut"), unde_suntem: nil, public: false,
                           gata_la: inchis ? c.inchis_la : nil, departament: f.departament,
                           sensibil: (f.sensibil ?? false) || (c.sensibil ?? false) ? true : nil,
                           extern: PasExtern(board: f.board, lista: c.lista, stare: c.stare, ordine: c.ordine ?? 0,
                                             aproximativ: c.inchis_aprox ?? false, importat: f.importat, modul: f.modul))
            }
        }
    }

    /// Ordinea action planului (`ordineActionPlan` din cli/reguli.mjs): termenul (fără termen la final); la egalitate,
    /// întâi pașii din Destinație, după arie, apoi cardurile de pe board, în ordinea de pe board; apoi id-ul.
    static func inainte(_ a: Pas, _ b: Pas) -> Bool {
        let ta = a.termen ?? "9999", tb = b.termen ?? "9999"
        if ta != tb { return ta < tb }
        let ea = a.extern == nil ? 0 : 1, eb = b.extern == nil ? 0 : 1
        if ea != eb { return ea < eb }
        let ra = ordineArii(a.arie), rb = ordineArii(b.arie)
        if ra != rb { return ra < rb }
        let oa = a.extern?.ordine ?? 0, ob = b.extern?.ordine ?? 0
        if oa != ob { return oa < ob }
        return a.id < b.id
    }

    /// Tot ce e deschis, din toate lunile (și lucrurile v3 deschise cu `luna`, chiar dacă luna n-are încă fișier),
    /// plus cardurile din action plan de pe board-uri, care trec de filtru; în ordinea action planului.
    private func deschise(_ filtru: (Pas) -> Bool) -> [(luna: String, pas: Pas, stare: StarePas)] {
        var out: [(luna: String, pas: Pas, stare: StarePas)] = []
        var vazute = Set<String>()
        for k in luni.keys.sorted() { for p in luni[k]!.pasi where vazute.insert(p.id).inserted { out.append((k, p, stare(p))) } }
        for l in lucruri where l.deschis && l.estePas && !vazute.contains(l.id) {
            guard let k = l.luna else { continue }
            vazute.insert(l.id)
            let p = l.caPas(saptamani: luni[k]?.saptamani ?? [])
            out.append((k, p, stare(p)))
        }
        let curenta = lunaCurenta
        for p in pasiExterne where p.extern?.stare == "action plan" {
            out.append((p.termen.map { max(String($0.prefix(7)), curenta) } ?? curenta, p, stare(p)))
        }
        return out.filter { $0.stare != .gata && filtru($0.pas) }.sorted { Store.inainte($0.pas, $1.pas) }
    }

    /// Action planul unui departament: tot ce urmează, în ordinea termenului (fără termen la final), apoi după arie și id.
    /// The Wise primește și cardurile din „Doing” și „(Weekly) Priorities” de pe board-ul WISE.
    func actionPlan(_ dep: String) -> [(luna: String, pas: Pas, stare: StarePas)] { deschise { departament($0) == dep } }

    /// Cardurile de pe board ale unui departament (sau ale modulului „personal”) cu o stare de board
    /// („mai târziu”, „în așteptare”), în ordinea de pe board (`externeLista` din cli/reguli.mjs).
    func externeLista(_ dep: String, stare s: String) -> [Pas] {
        pasiExterne.filter { $0.extern?.stare == s && (dep == "personal" ? $0.extern?.modul == "personal" : $0.departament == dep) }
            .sorted { ($0.extern?.ordine ?? 0, $0.id) < ($1.extern?.ordine ?? 0, $1.id) }
    }

    /// Momentul ultimului import al unui board (externe/), pentru subsol.
    func importat(board: String) -> String? { externe.first { $0.board == board }?.importat }

    /// Un pas închis, pentru lista „Făcute” a unui departament.
    struct PasInchis: Identifiable {
        var pas: Pas
        var motiv: String           // gata | renuntat | inlocuit (fără diacritice)
        var data: String?           // ziua închiderii; dacă `aproximativ`, termenul planificat (sau nil)
        var aproximativ: Bool
        var saptamana: String       // săptămâna din lună în care stă (Store.saptamanaFacut), "" dacă luna n-are fișier
        var cheie: String           // pentru ordine: data, altfel sfârșitul săptămânii planificate
        var nota: String?
        var inlocuitDe: String?
        var id: String { pas.id }
    }

    /// Ce s-a închis într-o lună, pe un departament (aceeași regulă de atribuire ca action planul;
    /// specificația Ioanei, secțiunea 8). v3: lucrurile închise (task-uri și postări, cu orice motiv), cu `inchis.data`.
    /// v2 și bifele de azi: pașii gata, cu `gata_la`; fără el intră în luna fișierului din care vin, cu data
    /// „aproximativă” (termenul). Board-urile: cardurile din Done, cu ziua mutării (sau ultima activitate, cu „≈”).
    /// Ordinea: cronologic. Aceeași regulă: `inchiseDepartament` din cli/reguli.mjs.
    func inchise(_ dep: String, luna: String) -> [PasInchis] { inchise(luna: luna) { departament($0) == dep } }

    /// `dep` = id-ul unui departament sau „personal:P3” (o arie din modulul Personal).
    func inchiseOricare(_ dep: String, luna: String) -> [PasInchis] {
        dep.hasPrefix("personal:") ? inchise(luna: luna) { ariePersonal($0) == String(dep.dropFirst(9)) } : inchise(dep, luna: luna)
    }

    private func inchise(luna: String, _ filtru: (Pas) -> Bool) -> [PasInchis] {
        let sapt = luni[luna]?.saptamani ?? []
        func sf(_ p: Pas) -> String { sapt.first { $0.id == p.saptamana }?.pana_la ?? luna + "-01" }
        var out: [PasInchis] = []
        var vazute = Set<String>()
        for l in lucruri where !l.deschis && ["task", "postare"].contains(l.tip ?? "task") {
            vazute.insert(l.id)
            guard let d = l.inchis?.data ?? l.luna.map({ $0 + "-01" }), d.hasPrefix(luna) else { continue }
            var p = l.caPas(saptamani: sapt)
            p.gata_la = l.inchis?.data
            out.append(PasInchis(pas: p, motiv: norm(l.inchis?.motiv ?? "gata"), data: l.inchis?.data, aproximativ: l.inchis?.data == nil,
                                 saptamana: sapt.isEmpty ? "" : saptamanaFacut(p, in: sapt), cheie: d,
                                 nota: l.inchis?.nota, inlocuitDe: l.inchis?.inlocuit_de))
        }
        for k in luni.keys.sorted() {
            for p in luni[k]!.pasi where !vazute.contains(p.id) && stare(p) == .gata {
                vazute.insert(p.id)
                if let z = gataLa(p) {
                    guard z.hasPrefix(luna) else { continue }
                    out.append(PasInchis(pas: p, motiv: "gata", data: z, aproximativ: false,
                                         saptamana: saptamanaFacut(p, in: sapt), cheie: z))
                } else if k == luna {
                    out.append(PasInchis(pas: p, motiv: "gata", data: p.termen, aproximativ: true,
                                         saptamana: p.saptamana, cheie: p.termen ?? sf(p)))
                }
            }
        }
        for p in pasiRenuntati.values.joined() where !vazute.contains(p.id) {
            guard let z = p.renuntat_la, z.hasPrefix(luna) else { continue }
            out.append(PasInchis(pas: p, motiv: "renuntat", data: z, aproximativ: false,
                                 saptamana: sapt.isEmpty ? "" : saptamanaFacut(p, in: sapt, gataLa: z), cheie: z, nota: "Drop din ACUM"))
        }
        for p in pasiExterne where p.extern?.stare == "închis" {
            guard let z = p.gata_la, z.hasPrefix(luna) else { continue }
            out.append(PasInchis(pas: p, motiv: "gata", data: z, aproximativ: p.extern?.aproximativ ?? false,
                                 saptamana: sapt.isEmpty ? "" : saptamanaFacut(p, in: sapt), cheie: z))
        }
        return out.filter { filtru($0.pas) }
            .sorted { $0.cheie != $1.cheie ? $0.cheie < $1.cheie : $0.pas.id < $1.pas.id }
    }

    // MARK: - Personal (D-118)

    /// Aria personală a unui pas (`ariePersonal` din cli/reguli.mjs): P1–P4, „ADMIN” pentru cei fără arie,
    /// nil dacă ține de un departament sau e profesional. Board-ul Health intră în P1.
    func ariePersonal(_ p: Pas) -> String? {
        if let e = p.extern { return e.modul == "personal" ? (p.arie ?? "ADMIN") : nil }
        if departament(p) != nil { return nil }
        guard let a = p.arie, !a.isEmpty else { return "ADMIN" }
        return ["P1", "P2", "P3", "P4"].contains(a) ? a : nil
    }

    /// Action planul unei arii din Personal (`actionPlanPersonal` din cli/reguli.mjs).
    func actionPlanPersonal(_ arie: String) -> [(luna: String, pas: Pas, stare: StarePas)] { deschise { ariePersonal($0) == arie } }

    /// Pasul se poate bifa din Personal: e din Destinație (nu de pe board).
    func eAlMeu(_ p: Pas) -> Bool { p.extern == nil }

    /// Adaugă un lucru personal (Scrieri.adaugaPersonal) și recitește datele. Întoarce id-ul.
    @discardableResult
    func adaugaPersonal(text: String, arie: String?, termen: String?) throws -> String {
        let id = try Scrieri.adaugaPersonal(folder: folder, repo: repo, text: text, arie: arie, termen: termen, azi: aziText)
        incarca()
        return id
    }

    /// Bifa din Personal: închide (gata, azi) sau redeschide un lucru al lui Alex.
    func bifaPersonal(_ p: Pas, gata: Bool) throws {
        try Scrieri.bifaPersonal(folder: folder, id: p.id, gata: gata, azi: aziText)
        incarca()
    }

    /// R1…R4, P1…P4, apoi fără arie (ca ARII din cli/reguli.mjs).
    static func ordineArii(_ a: String?) -> Int {
        a.flatMap { ["R1", "R2", "R3", "R4", "P1", "P2", "P3", "P4"].firstIndex(of: $0) } ?? 99
    }

    /// Pașii unui departament dintr-o lună (și cei gata): pentru bara lunii curente.
    func pasiDepartament(_ dep: String, luna: String) -> [Pas] {
        (luni[luna]?.pasi ?? []).filter { departament($0) == dep }
    }

    // MARK: - Scrieri (doar trei)

    /// Cheile ies în ordine alfabetică: JSONEncoder nu păstrează ordinea, iar așa diferențele rămân stabile.
    private func scrie<T: Encodable>(_ v: T, _ nume: String) {
        let e = JSONEncoder()
        e.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        guard let d = try? e.encode(v) else { return }
        try? d.write(to: folder.appendingPathComponent(nume), options: .atomic)
        incarca()
    }

    /// Căsuța din „Azi” (ecranul lunii): aceeași bifă ca în ACUM (D-126). Un rând legat de lucrul lui Alex îl închide;
    /// unul legat de un agent care așteaptă înseamnă „am făcut partea mea”; restul bifează doar rândul. Scrie sub lacăt, pe
    /// fișierul recitit, păstrând câmpurile pe care aplicația nu le cunoaște.
    func comutaBifa(_ rand: RandAzi) {
        guard let i = azi?.randuri.firstIndex(where: { $0.id == rand.id }) else { return }
        let e = elemente().first { $0.sedinta == i }
        do {
            if !rand.bifat, let e, e.areCasuta { try bifeaza(e); return }
            if rand.bifat, let e, e.stare == "gata", e.owner == "alex" { try redeschide(e); return }
            try Scrieri.cuLacat(folder) { try Scrieri.randAzi(folder, id: nil, index: i, bifat: !rand.bifat, azi: aziText) }
            incarca()
        } catch { erori.append("azi.json: \(error.localizedDescription)") }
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
