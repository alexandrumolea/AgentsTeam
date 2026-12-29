import SwiftUI
import AppKit

/// Panoul din dreapta al unui departament (sau al unei arii din Personal, `dep` = „personal:P3”):
/// ce s-a închis într-o lună, sau cardurile de pe board „mai târziu” / „în așteptare”.
struct FacuteDep: Equatable {
    enum Mod: Equatable { case facute, maiTarziu, inAsteptare }
    var dep: String
    var luna: String
    var mod: Mod = .facute
}

/// Ecranul lunii (fostul tab „Decembrie”) nu mai există (Alex, 2026-12-19: „Aș vrea să ștergem tab-ul Decembrie,
/// cel separat”): pașii lunii stau în ACUM, la „<Luna> · toți pașii, în ordine”.
enum Ecran: Hashable {
    case acum, obiceiuri, destinatie, anul, departamente, echipa, personal
}

/// Unde suntem în aplicație. Comun pentru ferestre și pentru meniuri.
@Observable
final class Nav {
    static let shared = Nav()
    /// D-126: aplicația se deschide pe ACUM (⌘1).
    var ecran: Ecran = .acum
    /// Fișa deschisă (slug-ul agentului; din Echipa, Departamente sau Personal) și vederea „Toate” din ea.
    var fisa: String?
    var vedere: VedereFisa?
    /// Tabul Departamente (D-152): departamentul ales, ținut minte între porniri. Altă cheie decât filtrul din Focus mode.
    /// nil sau un id care nu mai există = primul din departamente.json (Store.departamentDeschis).
    var departament: String? = Nav.preferinte?.string(forKey: "departamentAles") {
        didSet { if !FaraFereastra.ceruta, !ProbaLive.activ { UserDefaults.standard.set(departament, forKey: "departamentAles") } }
    }
    /// „Planul și oamenii” deschis și sursele principiilor arătate: comune tuturor departamentelor, doar cât rulează aplicația.
    var planDeschis = false
    var surse = false
    /// Lățimea ferestrei (RootView): sub 1280, pastila ceasului din bara de sus arată doar timpul.
    var latime: CGFloat = 1440
    /// ⌘3: pagina nouă (viziunea și obiectivele, Alex 2026-12-19); ⌥⌘3: ecranul vechi cu ariile și procentele.
    var destinatieArii = false
    /// Panoul „Făcute” al unui departament, pe o lună (tabul Departamente).
    var facute: FacuteDep?
    /// Câmpul „+ Adaugă” deschis în Personal, în coloana unei arii (P1…P4, ADMIN).
    var adauga: String?
    /// Personal, „Pe farfurie”: ziua aleasă cu ‹ › (nil = azi sau ultima zi notată) și raftul ales din „Ce îmi face bine” (nil = toate).
    var ziNutritie: String?
    /// „Azi pe farfurie”: vederea Zi sau Lună (ținută cât e aplicația deschisă) și luna arătată (nil = luna zilei afișate).
    var vedereNutritie: VedereNutritie = .zi
    var lunaNutritie: String?
    /// Ce arată vederea lunii: Punctaj | Calorii | Saturate (spec 10). Ținut cât e aplicația deschisă; la repornire, Punctaj.
    var masuraLuna: MasuraLuna = .punctaj
    var raft: String?
    /// Lunile vechi (Luni.swift): luna din calendarul Obiceiurilor și cea din „Sport”; nil = azi. Se uită când pleci de pe ecran.
    var lunaObiceiuri: String?
    var lunaSala: String?

    func inchideFisa() { fisa = nil; vedere = nil }

    // MARK: ACUM (D-126)

    /// Filtrul din ACUM, ținut minte în preferințele aplicației (nu în folderul de date).
    var filtru: Filtru = Nav.filtruSalvat() { didSet { if filtru != oldValue { Nav.salveaza(filtru) } } }
    /// Coșul deschis peste ACUM (⌘B) și perioada lui.
    var cos = false
    var perioadaCos = "luna"
    /// Ședința arătată în panoul din stânga (id-ul fișierului din sedinte/); nil = cea mai nouă.
    var sedinta: String?
    /// Bifele de azi care se pot anula (⌘Z), cea mai nouă la final. Doar cât rulează aplicația.
    var anulari: [Scrieri.Anulare] = []
    /// Rândul din listă luminat după un clic pe o insignă din ședință (și după „+1 săpt”, în banda nouă).
    var lumineaza: String?
    /// Benzile desfăcute din listă („încă N ›”, „arată ›”). În Nav, ca „+1 săpt” să poată desface banda în care ajunge pasul.
    var desfacute: Set<String> = []
    /// Rândul spre care derulează lista (după „+1 săpt”).
    var deruleaza: String?
    /// Toast-ul de după Drop / „+1 săpt”: „Lăsat · Anulează”, „Mutat în … · Anulează”. Pleacă singur după câteva secunde.
    var toast: ToastAcum?
    /// Doar la capturi (`--hover <id>`): rândul desenat ca sub mouse, cu acțiunile la vedere.
    var hoverTest: String?
    /// Doar la capturi: cât e derulată lista (ImageRenderer nu are ScrollView; vezi `--derulat <id>`).
    var derulatCaptura: CGFloat = 0

    struct ToastAcum: Equatable, Identifiable {
        var id = UUID()
        var text: String
        var anulare: Scrieri.Anulare
    }

    func arataToast(_ text: String, _ a: Scrieri.Anulare) {
        let t = ToastAcum(text: text, anulare: a)
        toast = t
        DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
            if self?.toast?.id == t.id { self?.toast = nil }
        }
    }

    /// Anulează ultima scriere din ACUM (⌘Z, „Anulează” din toast sau din linia „făcut azi”).
    /// Pe fața „Unul câte unul”, cardul se întoarce pe masă și iese din rezultatele trecerii.
    func anuleaza(_ a: Scrieri.Anulare, store: Store) throws {
        if a.fel == .nuAcum { nuAcum[a.id] = nil; if a.inainte != nil { try store.anuleaza(a) } } else { try store.anuleaza(a) }
        anulari.removeAll { $0 == a }
        if toast?.anulare == a { toast = nil }
        if let i = trecere.lastIndex(where: { $0.id == a.id }) { trecere.remove(at: i) }
        if a.fel == .incep { pauza = nil }
        if fataAcum == .unul { cardUnul = a.id; revenit = a.id }
    }

    // MARK: „Unul câte unul” (I-041), pe ecran „Focus mode” (⇧⌘1, buton propriu în bara de sus)

    enum FataAcum: String { case lista, unul }
    /// Ce cere RootView paginii (Esc): pagina decide (închide „Ce ai decis?”, „Mai târziu” cu ceasul pornit, altfel fața Listă).
    /// `dreapta` / `stanga`: ca → / ← pe card (glisarea cu două degete, proba live); `amDecis`: „Am decis” din afara cardului (proba live).
    enum CerereUnul: Equatable { case esc, gata, dreapta, stanga, amDecis }
    /// Un rezultat din trecerea de azi (contorul cu puncte și „Pachet terminat”). Doar cât rulează aplicația.
    struct RezultatUnul: Equatable {
        enum Fel: Equatable { case gata, parteaMea, nuAcum, maiTarziu, renuntat }
        var id: String
        var fel: Fel
        var minute = 0
    }

    var fataAcum: FataAcum = .lista
    /// Vederea „Timp” (TimpView.swift), deschisă din antetul „Unul câte unul”: perioada aleasă (săptămâna / luna, câte în urmă).
    struct PerioadaTimp: Equatable { var luna = false; var inapoi = 0 }
    var timpDeschis = false
    var timpPerioada = PerioadaTimp()
    /// Preferințele lui Alex (filtrul din ACUM, comutatorul și „Nu acum” din Focus mode, blocul ceasului) se citesc doar în
    /// aplicația deschisă de el. Rulările fără ecran și probele live au același bundle id: fără gardă, testele moșteneau
    /// filtrul lui (de ex. „personal”) și pică (2026-12-19).
    static var preferinte: UserDefaults? { FaraFereastra.ceruta || ProbaLive.activ ? nil : UserDefaults.standard }
    var cePachet: CePachet = CePachet(rawValue: Nav.preferinte?.string(forKey: "cePachetUnul") ?? "") ?? .profesional {
        didSet { if !FaraFereastra.ceruta, !ProbaLive.activ { UserDefaults.standard.set(cePachet.rawValue, forKey: "cePachetUnul") } }
    }
    /// Departamentul din Focus mode (nil = toate), ținut minte ca și comutatorul.
    var departamentUnul: String? = Nav.preferinte?.string(forKey: "departamentUnul").flatMap { $0.isEmpty ? nil : $0 } {
        didSet { if !FaraFereastra.ceruta, !ProbaLive.activ { UserDefaults.standard.set(departamentUnul ?? "", forKey: "departamentUnul") } }
    }
    /// Azi (implicit) / Tot: tot ce e deschis, al oricui. Nu se ține minte: Focus mode se deschide pe Azi.
    var totUnul = false
    var filtruUnul: FiltruUnul { FiltruUnul(ce: cePachet, departament: departamentUnul, tot: totUnul) }
    /// Lista departamentelor din antetul Focus mode, deschisă.
    var departamenteDeschis = false
    /// „Nu acum”: id → ziua în care a fost lăsat; revine mâine (preferința aplicației, nu în date).
    var nuAcum: [String: String] = (Nav.preferinte?.dictionary(forKey: "nuAcumUnul") as? [String: String]) ?? [:] {
        didSet { if !FaraFereastra.ceruta, !ProbaLive.activ { UserDefaults.standard.set(nuAcum, forKey: "nuAcumUnul") } }
    }
    /// Blocul ceasului (15 / 25 / 50 min), preferință de ecran.
    var blocMin: Int = { let v = Nav.preferinte?.integer(forKey: "blocUnul") ?? 0; return Timp.blocuri.contains(v) ? v : 25 }() {
        didSet { if !FaraFereastra.ceruta, !ProbaLive.activ { UserDefaults.standard.set(blocMin, forKey: "blocUnul") } }
    }
    /// Cardul de pe masă: rămâne până la o acțiune, chiar dacă datele se reîncarcă și ordinea se schimbă (Radu, secțiunea 2).
    var cardUnul: String?
    /// Cardul care tocmai s-a întors pe masă cu ⌘Z (intră din direcția din care a plecat).
    var revenit: String?
    /// Ceasul în pauză: cardul rămâne pe masă, fără sesiune deschisă.
    var pauza: String?
    var trecere: [RezultatUnul] = []
    var zinaTrecerii = ""
    var cerereUnul: CerereUnul?
    /// „Ce ai decis?” de pe cardul „Unul câte unul” (aici, nu în vedere: textul nu se pierde la re-randări)
    var decis = FereastraDecis()
    /// Doar la capturi: ceasul pornit pe un card de `secunde` (fără să scrie).
    var ceasTest: (id: String, secunde: Double)?

    /// Rezultatele de azi (trecerea se golește la schimbarea zilei).
    func rezultate(azi: String) -> [RezultatUnul] { zinaTrecerii == azi ? trecere : [] }
    func noteaza(_ r: RezultatUnul, azi: String) {
        if zinaTrecerii != azi { trecere = []; zinaTrecerii = azi }
        trecere.removeAll { $0.id == r.id }
        trecere.append(r)
    }

    private static let cheieFiltru = "filtruAcum", cheieSedinta = "sedintaVazuta"
    static func filtruSalvat() -> Filtru {
        guard let d = Nav.preferinte?.data(forKey: cheieFiltru), let f = try? JSONDecoder().decode(Filtru.self, from: d) else { return Filtru() }
        return f
    }
    static func salveaza(_ f: Filtru) {
        guard !FaraFereastra.ceruta, !ProbaLive.activ else { return }
        if let d = try? JSONEncoder().encode(f) { UserDefaults.standard.set(d, forKey: cheieFiltru) }
    }
    /// „Azi” e vederea după fiecare ședință nouă (câmpul `sedinta` din azi.json); altfel rămâne filtrul ales.
    func sedintaNoua(_ s: String?) {
        guard let s, !FaraFereastra.ceruta, !ProbaLive.activ else { return }
        let vazuta = UserDefaults.standard.string(forKey: Nav.cheieSedinta)
        guard vazuta != s else { return }
        UserDefaults.standard.set(s, forKey: Nav.cheieSedinta)
        var f = Filtru(); f.azi = true
        filtru = f
    }
}

@main
struct DestinatieApp: App {
    @State private var store: Store
    @State private var nav = Nav.shared

    init() {
        let s = Store()
        _store = State(initialValue: s)
        // proba live (Facute.swift): fără Dock și fără să ia focusul
        if ProbaLive.activ { NSApplication.shared.setActivationPolicy(.accessory) }
        // Versiunea nouă de pe calea instalată se preia singură (Actualizare.swift).
        Actualizare.shared.porneste()
        // Rulările fără ecran pornesc din fereastră (.task). Cu unele argumente (o valoare la final care nu e un flag),
        // macOS le ia drept fișiere de deschis și fereastra nu se mai creează: atunci pornim de aici, după 1,5 s.
        if FaraFereastra.ceruta {
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
                Task { @MainActor in await FaraFereastra.dacaECeruta(store: s, nav: Nav.shared) }
            }
        }
    }

    var body: some Scene {
        WindowGroup("Destinație", id: "main") {
            RootView()
                .environment(store)
                .environment(nav)
                .frame(minWidth: 1100, minHeight: 720)
                // Mock-up-ul e doar deschis la culoare: fundal plin, text închis.
                .preferredColorScheme(.light)
                .task { await FaraFereastra.dacaECeruta(store: store, nav: nav) }
        }
        .windowToolbarStyle(.unified)
        .defaultSize(width: 1440, height: 900)
        .commands {
            CommandGroup(after: .newItem) {
                Button("Exportă „Cum mă organizez”…") { Export.ruleaza(store) }
                    .keyboardShortcut("e", modifiers: .command)
                Divider()
                Button("Reîncarcă datele") { store.incarca() }
                    .keyboardShortcut("r", modifiers: .command)
                Button("Arată folderul de date în Finder") { NSWorkspace.shared.activateFileViewerSelecting([store.folder]) }
                Button("Alege folderul de date…") { alegeFolder() }
            }
            CommandGroup(replacing: .undoRedo) {
                // ⌘Z pe ACUM anulează ultima bifă; în rest (câmpurile de text), anularea obișnuită.
                Button("Anulează") {
                    if nav.ecran == .acum, let a = nav.anulari.last {
                        withAnimation(.spring(response: 0.4, dampingFraction: 0.88)) { _ = try? nav.anuleaza(a, store: store) }
                    }
                    else { NSApp.sendAction(Selector(("undo:")), to: nil, from: nil) }
                }.keyboardShortcut("z", modifiers: .command)
                Button("Refă") { NSApp.sendAction(Selector(("redo:")), to: nil, from: nil) }.keyboardShortcut("z", modifiers: [.command, .shift])
            }
            CommandMenu("Mergi") {
                Button("Acum") { nav.ecran = .acum; nav.fataAcum = .lista }.keyboardShortcut("1", modifiers: .command)
                Button("Focus mode") { nav.ecran = .acum; nav.fataAcum = .unul }.keyboardShortcut("1", modifiers: [.command, .shift])
                Button("Obiceiuri") { nav.ecran = .obiceiuri }.keyboardShortcut("2", modifiers: .command)
                Button("Destinație") { nav.ecran = .destinatie; nav.destinatieArii = false }.keyboardShortcut("3", modifiers: .command)
                // ⌥⌘3, nu ⇧⌘3: ⇧⌘3 e captura de ecran a macOS și nu ajunge la aplicație
                Button("Ariile și procentele") { nav.ecran = .destinatie; nav.destinatieArii = true }.keyboardShortcut("3", modifiers: [.command, .option])
                Button("Anul") { nav.ecran = .anul }.keyboardShortcut("4", modifiers: .command)
                Button("Departamente") { nav.ecran = .departamente }.keyboardShortcut("5", modifiers: .command)   // și ⇧⌘6 (RootView)
                Button("Echipa") { nav.ecran = .echipa }.keyboardShortcut("6", modifiers: .command)
                Button("Personal") { nav.ecran = .personal }.keyboardShortcut("7", modifiers: .command)
                Divider()
                Button("Coșul") { nav.ecran = .acum; nav.cos.toggle() }.keyboardShortcut("b", modifiers: .command)
            }
        }
        // Ceasul din „Unul câte unul”, în bara de meniu a Mac-ului, cât merge sau e în pauză (CeasBara.swift).
        // Declarat după fereastră, ca fereastra să rămână scena care se deschide la pornire.
        MenuBarExtra(isInserted: Binding(get: { CeasBara.arata(store: store, nav: nav) }, set: { _ in })) {
            CeasBaraMeniu().environment(store).environment(nav)
        } label: {
            CeasBaraEticheta().environment(store).environment(nav)
        }
    }

    private func alegeFolder() {
        let p = NSOpenPanel()
        p.canChooseDirectories = true
        p.canChooseFiles = false
        p.directoryURL = store.folder
        p.message = "Alege folderul cu destinatie.json"
        if p.runModal() == .OK, let u = p.url { store.schimbaFolder(u) }
    }
}

struct RootView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        ZStack {
            Fundal()
            if store.areDate {
                switch nav.ecran {
                case .acum:
                    if nav.fataAcum == .unul { UnulView() } else { AcumView() }
                case .obiceiuri:
                    VStack(spacing: 0) { Orizont(); ObiceiuriView() }
                case .destinatie:
                    if store.destinatie?.obiective_noi != nil && !nav.destinatieArii { ObiectiveView() } else { DestinatieView() }
                case .anul:
                    VStack(spacing: 0) { Orizont(); AnulView() }
                case .departamente:
                    DepartamenteView()
                case .echipa:
                    EchipaView()
                case .personal:
                    PersonalView()
                }
            } else {
                FaraDate()
            }
        }
        .toolbar {
            ToolbarItem(placement: .principal) { Comutator() }
        }
        .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
        .navigationTitle("")
        // Esc te duce acasă, de oriunde.
        .background {
            Button("") {
                // Esc închide întâi vederea „Toate”, apoi fișa agentului, apoi te duce acasă.
                if nav.ecran == .acum && nav.fataAcum == .unul && !nav.cos { nav.cerereUnul = .esc }
                else if nav.cos { nav.cos = false }
                else if nav.adauga != nil { nav.adauga = nil }
                else if nav.facute != nil { nav.facute = nil }
                else if nav.vedere != nil { nav.vedere = nil }
                else if nav.fisa != nil { nav.inchideFisa() }
                else { nav.ecran = .acum }
            }
            .keyboardShortcut(.cancelAction).opacity(0)
            // ⇧⌘6 (fosta față din Echipa) duce tot la Departamente; ascuns aici, ca meniul să nu aibă două rânduri la fel.
            Button("") { nav.ecran = .departamente }.keyboardShortcut("6", modifiers: [.command, .shift]).opacity(0).accessibilityHidden(true)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { nav.latime = $0 }
        // „Versiune nouă · Repornește”, cât așteaptă repornirea; nu peste toast-ul „Anulează” din ACUM.
        .overlay(alignment: .bottom) {
            if nav.toast == nil || nav.cos || nav.ecran != .acum { ToastActualizare().padding(.bottom, 26) }
        }
        .onChange(of: nav.ecran) { nav.inchideFisa(); nav.facute = nil; nav.adauga = nil; nav.cos = false; nav.ziNutritie = nil; nav.lunaNutritie = nil; nav.lunaObiceiuri = nil; nav.lunaSala = nil }
        // După o repornire pentru o versiune nouă: același ecran, același filtru, aceeași fereastră.
        .onAppear { if !Actualizare.reiaStarea(nav) { umpleEcranul() } }
    }

    /// La pornire, fereastra ocupă tot ecranul (fără modul „full screen”, ca să rămână meniurile la vedere).
    private func umpleEcranul() {
        guard !FaraFereastra.ceruta, !ProbaLive.activ else { return }
        DispatchQueue.main.async {
            if let w = NSApp.windows.first(where: { $0.isVisible }), let s = w.screen ?? NSScreen.main {
                w.setFrame(s.visibleFrame, display: true)
            }
        }
    }
}

/// Acum · Focus mode · Obiceiuri · Destinație · Anul · Departamente · Echipa · Personal, în bara ferestrei (Liquid Glass din sistem).
/// „Focus mode” (Alex, 2026-12-19) e fața „Unul câte unul” a lui ACUM (fataAcum = .unul), cu buton propriu; ACUM rămâne lista.
struct Comutator: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        HStack(spacing: 2) {
            if nav.ecran != .acum || nav.fataAcum != .unul { PastilaCeas() }
            buton("Acum", .acum)
            butonFocus
            buton("Obiceiuri", .obiceiuri)
            buton("Destinație", .destinatie)
            buton("Anul", .anul)
            buton("Departamente", .departamente)
            buton("Echipa", .echipa)
            buton("Personal", .personal)
        }
        .padding(4)
    }

    private func buton(_ t: String, _ e: Ecran) -> some View {
        let on = nav.ecran == e && !(e == .acum && nav.fataAcum == .unul)
        return Button { nav.ecran = e; if e == .acum { nav.fataAcum = .lista }; if e == .destinatie { nav.destinatieArii = false } } label: {
            eticheta(t, on)
        }
        .buttonStyle(.plain)
    }

    /// „Focus mode” (⇧⌘1): cardurile unul câte unul, ceasul, glisarea; aceeași pagină ca înainte.
    private var butonFocus: some View {
        let on = nav.ecran == .acum && nav.fataAcum == .unul
        return Button { nav.ecran = .acum; nav.fataAcum = .unul } label: { eticheta("Focus mode", on) }
            .buttonStyle(.plain)
            .help("Focus mode (⇧⌘1)")
    }

    private func eticheta(_ t: String, _ on: Bool) -> some View {
        Text(t)
            .font(F.inter(16, on ? 600 : 450))
            .foregroundStyle(C.text)
            .padding(.horizontal, 12).padding(.vertical, 7)   // 12: cele 8 butoane încap la 1100 pt, și cu ceasul pornit
            .background { if on { Capsule().fill(.white).shadow(color: .black.opacity(0.10), radius: 4, y: 1) } }
            .contentShape(Capsule())
            .accessibilityAddTraits(on ? .isSelected : [])
    }
}

/// Fraza ca bandă sus, pe Acum, Obiceiuri, Anul și pe lună. Un clic duce la ecranul Destinație.
struct Orizont: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        if let d = store.destinatie {
            Button { nav.ecran = .destinatie; nav.destinatieArii = false } label: {
                HStack(spacing: 14) {
                    Circle().fill(C.portocaliu).frame(width: 12, height: 12)
                    Text("Spre \(Zile.puncte(d.termen))").font(F.inter(17, 650)).foregroundStyle(C.text)
                    Text(d.fraza).font(F.inter(16, 400)).foregroundStyle(C.muted).lineLimit(1).truncationMode(.tail)
                    Spacer(minLength: 12)
                    Capsule().fill(C.text.opacity(0.08)).frame(width: 130, height: 3)
                        .overlay(alignment: .leading) { Capsule().fill(C.pro).frame(width: max(3, 130 * store.timpTrecut), height: 3) }
                    Text("\(store.zileRamase) de zile").font(F.inter(17, 650)).foregroundStyle(C.text).monospacedDigit()
                }
                .padding(.horizontal, 22).padding(.vertical, 13)
                .background(.thickMaterial, in: .rect(cornerRadius: 20))
                .overlay(RoundedRectangle(cornerRadius: 20).strokeBorder(.white.opacity(0.7)))
                .shadow(color: .black.opacity(0.05), radius: 12, y: 4)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .help("Destinația (⌘3)")
            .padding(.horizontal, 28).padding(.top, 8)
        }
    }
}

struct FaraDate: View {
    @Environment(Store.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Lab(text: "Destinație")
            Text("Nu găsesc datele.").font(F.sora(44))
            Text("Caut destinatie.json în:").font(F.inter(17)).foregroundStyle(C.muted)
            Text(store.folder.path).font(.system(size: 14, design: .monospaced)).textSelection(.enabled)
            ForEach(store.erori, id: \.self) { Text($0).font(F.inter(15)).foregroundStyle(C.atentie) }
            Text("Alege alt folder din meniul File, sau pornește aplicația cu DESTINATIE_DATE=<folder>.").font(F.inter(15)).foregroundStyle(C.muted)
        }
        .padding(60)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}
