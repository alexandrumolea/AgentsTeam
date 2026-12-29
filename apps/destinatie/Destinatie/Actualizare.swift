import AppKit
import SwiftUI

/// Versiunea nouă se preia singură (Tudor, 2026-12-08): `instaleaza.sh` pune un build nou pe calea fixă
/// (`…/aplicatie-destinatie/v1/Destinatie.app`), iar aplicația pornită de acolo îl vede și se repornește,
/// fără ca Alex s-o închidă și s-o deschidă.
///
/// - Urmărim **calea instalată**, nu bundle-ul propriu: când `instaleaza.sh` mută bundle-ul vechi în `arhiva/`,
///   procesul care rulează rămâne pe calea veche. La 2 s citim `CFBundleVersion` din Info.plist-ul de pe calea fixă
///   (build-ul primește ca versiune data și ora, `AAAAMMZZHHMMSS`) și îl comparăm cu al procesului.
/// - Urmărim doar dacă procesul a pornit chiar de pe calea instalată: un build din `apps/destinatie/build/` nu sare în altă versiune.
/// - Repornim direct dacă aplicația nu e în prim-plan sau n-a fost atinsă de 20 s. Altfel așteptăm (Alex lucrează,
///   e deschis un toast cu „Anulează”, se scrie un text, e deschisă o foaie) și arătăm toast-ul „Versiune nouă · Repornește”.
/// - Scrierile aplicației sunt sincrone, pe firul principal, ca verificarea: când verificarea rulează, nicio scriere nu e la jumătate.
/// - Repornirea: pornim calea instalată ca instanță nouă, cu starea în `DESTINATIE_REIA` (ecranul, departamentul ales, filtrul ACUM,
///   poziția ferestrei), apoi ieșim. Noua instanță revine acolo unde eram (`reiaStarea`).
final class Actualizare: ObservableObject {
    static let shared = Actualizare()

    /// Calea fixă de instalare. `DESTINATIE_INSTALAT` o schimbă (proba, pe o copie); `instaleaza.sh` citește aceeași variabilă.
    static let instalat: URL = {
        if let s = ProcessInfo.processInfo.environment["DESTINATIE_INSTALAT"], !s.isEmpty {
            return URL(fileURLWithPath: (s as NSString).expandingTildeInPath, isDirectory: true)
        }
        return FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("My Website/.claude/agent-memory-local/tudor/aplicatie-destinatie/v1/Destinatie.app", isDirectory: true)
    }()
    /// De unde a pornit procesul. Reținut la pornire: bundle-ul se poate muta în arhivă cât rulăm.
    static let pornitDin = Bundle.main.bundleURL
    static let versiune = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "?"
    static var urmareste: Bool { !FaraFereastra.ceruta && canonic(pornitDin) == canonic(instalat) }
    /// Cât trebuie să nu fie atinsă aplicația (în prim-plan) ca să repornim fără să întrebăm.
    static let liniste: TimeInterval = 20

    /// Versiunea nouă care așteaptă (Alex lucrează): atunci se vede toast-ul „Versiune nouă · Repornește”.
    @Published private(set) var noua: String?
    private var timer: Timer?
    private var monitor: Any?
    private var ultimaAtingere = Date()
    private var inCurs = false
    private var esuata: String?
    private var ultimulMotiv = ""

    static func canonic(_ u: URL) -> String { u.standardizedFileURL.resolvingSymlinksInPath().path }

    /// Versiunea de pe calea instalată, citită direct din Info.plist (`Bundle` ține minte ce a citit o dată).
    /// nil = lipsește (e chiar în clipa mutării) sau bundle-ul nu e întreg.
    static func versiuneInstalata() -> String? {
        let plist = instalat.appendingPathComponent("Contents/Info.plist")
        let exe = instalat.appendingPathComponent("Contents/MacOS/Destinatie")
        guard FileManager.default.isExecutableFile(atPath: exe.path), let d = try? Data(contentsOf: plist),
              let p = try? PropertyListSerialization.propertyList(from: d, format: nil) as? [String: Any] else { return nil }
        return p["CFBundleVersion"] as? String
    }

    func porneste() {
        guard Actualizare.urmareste, timer == nil else { return }
        ProbaLive.jurnal("actualizare: urmăresc \(Actualizare.instalat.path), rulez v\(Actualizare.versiune)")
        // Orice atingere a lui Alex în aplicație (doar evenimentele ei, nu ale altor aplicații).
        monitor = NSEvent.addLocalMonitorForEvents(matching: [.keyDown, .leftMouseDown, .rightMouseDown, .otherMouseDown,
                                                              .leftMouseDragged, .scrollWheel, .mouseMoved]) { [weak self] e in
            self?.ultimaAtingere = Date(); return e
        }
        timer = Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { [weak self] _ in self?.verifica() }
    }

    enum Decizie: Equatable { case nimic, asteapta(String), reporneste }

    /// Regula, fără efecte (o verifică `--actualizare-cifre` și testul din cli/teste).
    static func decide(noua: Bool, toastAnulare: Bool, scrieText: Bool, foaie: Bool, inPrimPlan: Bool, atinsaAcum: TimeInterval) -> Decizie {
        guard noua else { return .nimic }
        if toastAnulare { return .asteapta("toast cu Anulează") }
        if scrieText { return .asteapta("se scrie un text") }
        if foaie { return .asteapta("e deschisă o foaie") }
        if inPrimPlan && atinsaAcum < liniste { return .asteapta("Alex lucrează în ea") }
        return .reporneste
    }

    private func verifica() {
        guard !inCurs else { return }
        guard let v = Actualizare.versiuneInstalata(), v != Actualizare.versiune, v != esuata else {
            if noua != nil { noua = nil }
            return
        }
        let nav = Nav.shared
        let ferestre = NSApp.windows.filter { $0.isVisible }
        let d = Actualizare.decide(
            noua: true,
            toastAnulare: nav.toast != nil,
            // „+ Adaugă” deschis, sau un câmp editabil cu text (căutarea din fișă, câștigul); textul doar selectabil nu contează.
            scrieText: nav.adauga != nil || ferestre.contains { ($0.firstResponder as? NSTextView).map { $0.isEditable && !$0.string.isEmpty } ?? false },
            foaie: ferestre.contains { $0.attachedSheet != nil } || NSApp.modalWindow != nil,
            inPrimPlan: NSApp.isActive,
            atinsaAcum: Date().timeIntervalSince(ultimaAtingere))
        switch d {
        case .nimic: break
        case .asteapta(let motiv):
            if motiv != ultimulMotiv { ProbaLive.jurnal("actualizare: v\(v) așteaptă: \(motiv)"); ultimulMotiv = motiv }
            if noua != v { noua = v }
        case .reporneste:
            reporneste(v)
        }
    }

    /// Doar la capturi (`--toast-actualizare`): toast-ul la vedere, fără să urmărim nimic.
    func arataPentruCaptura() { noua = "captura" }

    /// Butonul „Repornește” din toast: acum, orice ar fi.
    func reporneste() {
        guard let v = noua ?? Actualizare.versiuneInstalata(), v != Actualizare.versiune else { return }
        reporneste(v)
    }

    private func reporneste(_ v: String) {
        inCurs = true
        var env = ProcessInfo.processInfo.environment
        env["DESTINATIE_REIA"] = Actualizare.stareCurenta()
        let c = NSWorkspace.OpenConfiguration()
        c.createsNewApplicationInstance = true      // altfel macOS doar ne-ar aduce în față pe noi, instanța veche
        c.activates = NSApp.isActive                // în fundal rămâne în fundal: nu fură focusul
        c.addsToRecentItems = false
        c.environment = env
        ProbaLive.jurnal("actualizare: repornesc în v\(v) (în prim-plan: \(NSApp.isActive))")
        NSWorkspace.shared.openApplication(at: Actualizare.instalat, configuration: c) { _, err in
            DispatchQueue.main.async {
                if let err {
                    // Nu încercăm în buclă: rămâne toast-ul, iar la următorul build încercăm iar.
                    ProbaLive.jurnal("actualizare: EROARE la pornire: \(err)")
                    NSLog("Destinatie: nu pot porni versiunea nouă: \(err)")
                    self.esuata = v; self.inCurs = false; self.noua = nil
                    return
                }
                NSApp.terminate(nil)
            }
        }
    }

    // MARK: - Starea care trece în instanța nouă

    struct Stare: Codable {
        var ecran: String
        /// Doar în stările vechi (până la 2026-12-29): fața „Departamentele” din Echipa, acum tab separat. Se citește, nu se mai scrie.
        var departamente: Bool? = nil
        var departament: String? = nil  // tabul Departamente: id-ul ales
        var filtru: Filtru
        var cadru: String?
        var fata: String? = nil         // ACUM: „lista” sau „unul” (I-041)

        /// Ecranul de reluat: `echipa` cu `departamente: true` (starea veche) e tabul Departamente de azi.
        var ecranDeReluat: Ecran? { ecran == "echipa" && departamente == true ? .departamente : Actualizare.ecran(ecran) }
    }

    static func cheie(_ e: Ecran) -> String {
        switch e {
        case .acum: "acum"; case .obiceiuri: "obiceiuri"; case .destinatie: "destinatie"; case .anul: "anul"
        case .departamente: "departamente"; case .echipa: "echipa"; case .personal: "personal"
        }
    }
    static func ecran(_ k: String) -> Ecran? {
        if k.hasPrefix("luna:") { return .acum }   // ecranul lunii nu mai există (2026-12-19): pașii lunii sunt în ACUM
        return ["acum": .acum, "obiceiuri": .obiceiuri, "destinatie": .destinatie, "anul": .anul, "departamente": .departamente, "echipa": .echipa, "personal": .personal][k]
    }

    static var fereastra: NSWindow? {
        NSApp.windows.first { $0.isVisible && $0.isKeyWindow } ?? NSApp.windows.first { $0.isVisible && $0.canBecomeMain }
    }

    static func stareCurenta() -> String {
        let nav = Nav.shared
        let s = Stare(ecran: cheie(nav.ecran), departament: nav.departament, filtru: nav.filtru,
                      cadru: fereastra.map { NSStringFromRect($0.frame) }, fata: nav.fataAcum.rawValue)
        return (try? JSONEncoder().encode(s)).flatMap { String(data: $0, encoding: .utf8) } ?? ""
    }

    /// Starea primită de la instanța veche, o singură dată (o fereastră nouă cu ⌘N pornește normal).
    static var dePreluat: Stare? = ProcessInfo.processInfo.environment["DESTINATIE_REIA"]
        .flatMap { try? JSONDecoder().decode(Stare.self, from: Data($0.utf8)) }

    /// Pune ecranul, departamentul ales, filtrul și fereastra cum erau. false = pornire obișnuită.
    static private(set) var reluat = false
    static func reiaStarea(_ nav: Nav) -> Bool {
        guard let s = dePreluat else { return false }
        dePreluat = nil
        reluat = true
        if let e = s.ecranDeReluat { nav.ecran = e }
        if let d = s.departament { nav.departament = d }
        nav.filtru = s.filtru
        if let f = s.fata.flatMap(Nav.FataAcum.init(rawValue:)) { nav.fataAcum = f }
        if let c = s.cadru {
            let r = NSRectFromString(c)
            DispatchQueue.main.async {
                if r.width > 100, r.height > 100, let w = fereastra { w.setFrame(r, display: true) }
                ProbaLive.jurnal("actualizare: reluat v\(versiune): ecran \(cheie(nav.ecran)), departamentul \(nav.departament ?? "-"), filtru azi \(nav.filtru.azi), fereastra \(fereastra.map { NSStringFromRect($0.frame) } ?? "-")")
            }
        }
        return true
    }
}

/// „Versiune nouă · Repornește”: același toast ca „Lăsat · Anulează” din ACUM, pe orice ecran, cât așteaptă repornirea.
struct ToastActualizare: View {
    @ObservedObject var a = Actualizare.shared
    var body: some View {
        if a.noua != nil {
            ToastCapsula(text: "Versiune nouă", buton: "Repornește") { a.reporneste() }
        }
    }
}
