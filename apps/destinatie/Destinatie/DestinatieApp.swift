import SwiftUI
import AppKit

enum VedereEchipa { case oameni, departamente }
/// Panoul din dreapta al unui departament (sau al unei arii din Personal, `dep` = „personal:P3”):
/// ce s-a închis într-o lună, sau cardurile de pe board „mai târziu” / „în așteptare”.
struct FacuteDep: Equatable {
    enum Mod: Equatable { case facute, maiTarziu, inAsteptare }
    var dep: String
    var luna: String
    var mod: Mod = .facute
}

enum Ecran: Hashable {
    case destinatie, anul, echipa, personal
    case luna(String)
}

/// Unde suntem în aplicație. Comun pentru ferestre și pentru meniuri.
@Observable
final class Nav {
    static let shared = Nav()
    var ecran: Ecran = .destinatie
    /// Fișa deschisă pe ecranul Echipa (slug-ul agentului) și vederea „Toate” din ea.
    var fisa: String?
    var vedere: VedereFisa?
    /// Fața ecranului Echipa: oamenii (organigrama) sau departamentele. Se ține minte cât rulează aplicația.
    var echipa: VedereEchipa = .oameni
    /// Panoul „Făcute” al unui departament, pe o lună (fața „Departamentele”).
    var facute: FacuteDep?
    /// Câmpul „+ Adaugă” deschis în Personal, în coloana unei arii (P1…P4, ADMIN).
    var adauga: String?
    /// Personal: textele din P1 sunt la vedere (D-111). Se acoperă la loc când pleci de pe ecran sau aplicația trece în fundal.
    var arataP1 = false

    func inchideFisa() { fisa = nil; vedere = nil }
}

@main
struct DestinatieApp: App {
    @State private var store = Store()
    @State private var nav = Nav.shared

    init() {
        // proba live (Facute.swift): fără Dock și fără să ia focusul
        if ProbaLive.activ { NSApplication.shared.setActivationPolicy(.accessory) }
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
            CommandMenu("Mergi") {
                Button("Destinație") { nav.ecran = .destinatie }.keyboardShortcut("1", modifiers: .command)
                Button("Anul") { nav.ecran = .anul }.keyboardShortcut("2", modifiers: .command)
                Button("Luna asta") { nav.ecran = .luna(store.lunaCurenta) }.keyboardShortcut("3", modifiers: .command)
                Button("Echipa") { nav.ecran = .echipa }.keyboardShortcut("4", modifiers: .command)
                Button("Departamentele") { nav.ecran = .echipa; nav.echipa = .departamente }.keyboardShortcut("4", modifiers: [.command, .shift])
                Button("Personal") { nav.ecran = .personal }.keyboardShortcut("5", modifiers: .command)
            }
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
                case .destinatie:
                    DestinatieView()
                case .anul:
                    VStack(spacing: 0) { Orizont(); AnulView() }
                case .luna(let l):
                    VStack(spacing: 0) { Orizont(); LunaView(luna: l) }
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
            if case .luna = nav.ecran {
                ToolbarItem(placement: .navigation) {
                    Button { nav.ecran = .anul } label: { Label("Anul", systemImage: "chevron.left").labelStyle(.titleAndIcon) }
                }
            }
            ToolbarItem(placement: .principal) { Comutator() }
        }
        .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
        .navigationTitle("")
        // Esc te duce acasă, de oriunde.
        .background {
            Button("") {
                // Esc închide întâi vederea „Toate”, apoi fișa agentului, apoi te duce acasă.
                if nav.adauga != nil { nav.adauga = nil }
                else if nav.facute != nil { nav.facute = nil }
                else if nav.vedere != nil { nav.vedere = nil }
                else if nav.fisa != nil { nav.inchideFisa() }
                else { nav.ecran = .destinatie }
            }
            .keyboardShortcut(.cancelAction).opacity(0)
        }
        .onChange(of: nav.ecran) { nav.inchideFisa(); nav.facute = nil; nav.adauga = nil; nav.arataP1 = false }
        .onAppear { umpleEcranul() }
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

/// Destinație · Anul · <luna> · Echipa, în bara ferestrei (Liquid Glass din sistem).
struct Comutator: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        let luna: String = { if case .luna(let l) = nav.ecran { return l }; return store.lunaCurenta }()
        HStack(spacing: 2) {
            buton("Destinație", .destinatie)
            buton("Anul", .anul)
            buton(Zile.luna(luna), .luna(luna))
            buton("Echipa", .echipa)
            buton("Personal", .personal)
        }
        .padding(4)
    }

    private func buton(_ t: String, _ e: Ecran) -> some View {
        let on = nav.ecran == e
        return Button { nav.ecran = e } label: {
            Text(t)
                .font(F.inter(16, on ? 600 : 450))
                .foregroundStyle(C.text)
                .padding(.horizontal, 18).padding(.vertical, 7)
                .background { if on { Capsule().fill(.white).shadow(color: .black.opacity(0.10), radius: 4, y: 1) } }
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
    }
}

/// Fraza ca bandă sus, pe Anul și pe lună. Un clic te duce acasă.
struct Orizont: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        if let d = store.destinatie {
            Button { nav.ecran = .destinatie } label: {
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
            .help("Înapoi la Destinație (Esc)")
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
