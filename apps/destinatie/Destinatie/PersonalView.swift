import SwiftUI
import AppKit

/// Ecranul 5: modulul Personal (D-118; specificația Ioanei, secțiunea 10 din
/// team/ioana/documente/destinatie-departamente-v1.md). Aceeași gramatică a departamentelor, pe cele 5 arii
/// personale: P1–P4 și Administrativ (pașii fără arie). Datele: `personal` din departamente.json, pașii din
/// luni/*.json și taskuri/ (Store.actionPlanPersonal) și board-ul Health, citit doar (externe/health.json), în P1.
/// Discreția (D-111): P1 e acoperit până apeși „Arată”; se acoperă la loc când pleci sau aplicația trece în fundal.
struct PersonalView: View {
    @Environment(Nav.self) private var nav

    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                ScrollView { PersonalContinut() }
                    .scrollContentBackground(.hidden)
                    .blur(radius: nav.fisa == nil && nav.facute == nil ? 0 : 6)
                    .allowsHitTesting(nav.fisa == nil && nav.facute == nil)
                    .accessibilityHidden(nav.fisa != nil || nav.facute != nil)
                FacuteStrat(marime: g.size)
                FisaStrat(marime: g.size)
            }
        }
        .environment(\.arataSensibil, true)
        .onDisappear { nav.arataP1 = false }
        .onReceive(NotificationCenter.default.publisher(for: NSApplication.didResignActiveNotification)) { _ in nav.arataP1 = false }
    }
}

/// Conținutul, separat de ScrollView ca să-l poată desena și captura fără ecran.
struct PersonalContinut: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    static let arii = ["P1", "P2", "P3", "P4", "ADMIN"]
    static let titluri = ["P1": "Sănătate și energie", "P2": "Familie și relații", "P3": "Timp liber și bucurie",
                          "P4": "Creștere personală", "ADMIN": "Administrativ"]

    var body: some View {
        let p = store.departamente?.personal
        VStack(alignment: .leading, spacing: 0) {
            antet(p)
            oameni(p).padding(.top, 12).padding(.horizontal, 14)
            Farfurie().padding(.top, 22)   // alimentația (Nutritie.swift); fără nutritie/zile, nu apare
            Sala().padding(.top, 16)       // antrenamentele (Sala.swift); fără sala/antrenamente.json, nu apare
            GrilaPersonal(arii: PersonalContinut.arii.map { id in
                p?.arii?.first { $0.id == id } ?? PersonalPlan.ArieP(id: id)
            }, confirmatImplicit: p?.confirmat).padding(.top, 22)
            CeImiFaceBine().padding(.top, 36)   // fără nutritie/alimente.json, nu apare
            subsol.padding(.top, 18)
        }
        .padding(.horizontal, 40).padding(.top, 22).padding(.bottom, 24)
        .contentShape(Rectangle())
        .onTapGesture { nav.adauga = nil }   // click în afară închide câmpul „+ Adaugă”
    }

    private func antet(_ p: PersonalPlan?) -> some View {
        let luna = store.lunaCurenta
        let deschise = PersonalContinut.arii.reduce(0) { $0 + store.actionPlanPersonal($1).count }
        let facute = PersonalContinut.arii.reduce(0) { n, a in n + store.inchiseOricare("personal:\(a)", luna: luna).filter { $0.motiv == "gata" }.count }
        let deConfirmat = (p?.arii ?? []).filter { ($0.confirmat ?? p?.confirmat) == false }.count
        return VStack(alignment: .leading, spacing: 8) {
            Lab(text: "Personal · \(Zile.ziua(store.aziText))")
            HStack(alignment: .bottom) {
                Text("Ce urmărești pentru tine.").font(F.sora(46, 300)).foregroundStyle(C.text)
                Spacer()
                HStack(alignment: .bottom, spacing: 40) {
                    StatPersonal(n: deschise, eticheta: "deschise")
                    StatPersonal(n: facute, eticheta: "făcute în \(Zile.luniLungi[(Int(luna.suffix(2)) ?? 1) - 1])")
                    StatPersonal(n: deConfirmat, eticheta: "de confirmat")
                }
            }
        }
        .padding(.horizontal, 14)
    }

    @ViewBuilder private func oameni(_ p: PersonalPlan?) -> some View {
        let cu = (p?.ajuta ?? ["suzy", "vlad", "simona"]).compactMap { s in store.echipa.toti.first { $0.id == s } }
        if !cu.isEmpty {
            HStack(spacing: 6) {
                Text("cu").font(F.inter(16)).foregroundStyle(C.muted)
                ForEach(cu) { a in OmCapsula(agent: a, sef: false, culoare: C.per) }
            }
        }
    }

    private var subsol: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Din „personal” (departamente.json): ariile și obiectivele. Pașii: cei cu arie P1–P4, iar cei fără arie și fără departament, în Administrativ. Ce adaugi aici se scrie în folderul de date, ca la comanda `dest personal`. Alimentația: nutritie/ (zilele și lista „Ce îmi face bine”), scrise de Simona. Antrenamentele: sala/antrenamente.json, scris de Vlad. Aplicația doar le citește.")
                .font(F.inter(15)).foregroundStyle(C.muted)
            SubsolBoard(board: "Health", store: store)
            ForEach(store.erori.filter { $0.hasPrefix("nutritie") || $0.hasPrefix("sala") }, id: \.self) {
                Text($0).font(F.inter(15, 600)).foregroundStyle(C.atentie)
            }
        }
        .padding(.horizontal, 14)
    }
}

/// Cifra din antet, cu `numericText` (urcă după „Adaugă”).
struct StatPersonal: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var n: Int
    var eticheta: String
    var body: some View {
        VStack(spacing: 0) {
            Text("\(n)").font(F.sora(48, 250)).monospacedDigit().foregroundStyle(C.text)
                .contentTransition(reduceMotion ? .identity : .numericText(value: Double(n)))
                .animation(reduceMotion ? nil : .snappy, value: n)
            Text(eticheta).font(F.inter(16)).foregroundStyle(C.muted)
        }
        .accessibilityElement(children: .combine)
    }
}

/// Cele 4 benzi (Aria, Obiectivul, Acum, Action plan) pe 5 coloane, cu același `Tabel` ca departamentele.
struct GrilaPersonal: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var arii: [PersonalPlan.ArieP]
    var confirmatImplicit: Bool?
    @State private var desfacute: Set<String> = []
    @State private var licar: String?

    var body: some View {
        // sub 1100 pt, grila se derulează pe orizontală (specificația, 10.1)
        let minim: CGFloat = 1100
        ViewThatFits(in: .horizontal) {
            grila.frame(minWidth: minim)
            ScrollView(.horizontal, showsIndicators: true) { grila.frame(width: minim).padding(.bottom, 12) }
        }
    }

    private var grila: some View {
        Tabel(coloane: arii.count, spatiu: 12) {
            ForEach(arii) { a in celula(a, sus: true) { bandaArie(a) } }
            ForEach(arii) { a in celula(a) { bandaObiectiv(a) } }
            ForEach(arii) { a in celula(a, acum: true) { bandaAcum(a) } }
            ForEach(arii) { a in celula(a, jos: true) { bandaActiuni(a) } }
        }
        .compositingGroup()
        .shadow(color: .black.opacity(0.04), radius: 10, y: 3)
    }

    private func titlu(_ a: PersonalPlan.ArieP) -> String {
        a.titlu ?? PersonalContinut.titluri[a.id] ?? store.arie(a.id)?.titlu ?? a.id
    }
    private func acoperit(_ a: PersonalPlan.ArieP) -> Bool { a.id == "P1" && !nav.arataP1 }

    private func celula<V: View>(_ a: PersonalPlan.ArieP, sus: Bool = false, jos: Bool = false, acum: Bool = false,
                                 @ViewBuilder _ c: () -> V) -> some View {
        let adm = a.id == "ADMIN"
        return CelulaColoana(culoare: adm ? C.text.opacity(0.3) : C.per, antet: adm ? .white : nil,
                             sus: sus, jos: jos, acum: acum, eticheta: titlu(a), continut: c())
    }

    // MARK: - A. Aria

    private func bandaArie(_ a: PersonalPlan.ArieP) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Chip(id: a.id == "ADMIN" ? "Adm" : a.id)
            Text(titlu(a)).font(F.sora(22, 400)).foregroundStyle(C.text).lineLimit(2).fixedSize(horizontal: false, vertical: true)
        }
    }

    // MARK: - B. Obiectivul

    private func bandaObiectiv(_ a: PersonalPlan.ArieP) -> some View {
        let deConfirmat = (a.confirmat ?? confirmatImplicit) == false && !acoperit(a)
        return VStack(alignment: .leading, spacing: 0) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .center) { Lab(text: "Obiectivul").fixedSize(); Spacer(minLength: 6); pastila(deConfirmat) }
                VStack(alignment: .leading, spacing: 6) { Lab(text: "Obiectivul").fixedSize(); pastila(deConfirmat) }
            }
            .padding(.bottom, 10)
            if acoperit(a) {
                HStack(spacing: 8) {
                    Image(systemName: "eye.slash").font(.system(size: 14)).foregroundStyle(C.muted)
                    Text("Obiectivul e acoperit.").font(F.inter(16)).foregroundStyle(C.muted)
                }
                .accessibilityElement(children: .combine)
            } else {
                Text(a.obiectiv ?? "Nedefinit încă.").font(F.sora(19, 350)).foregroundStyle(a.obiectiv == nil ? C.muted : C.text)
                    .lineSpacing(2).fixedSize(horizontal: false, vertical: true)
                    .padding(deConfirmat ? 8 : 0)
                    .overlay {
                        if deConfirmat {
                            RoundedRectangle(cornerRadius: 14).strokeBorder(C.text.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4]))
                        }
                    }
                    .padding(deConfirmat ? -8 : 0)
                    .accessibilityLabel(deConfirmat ? "Obiectiv, de confirmat: \(a.obiectiv ?? "")" : "Obiectiv: \(a.obiectiv ?? "nedefinit")")
            }
        }
    }

    @ViewBuilder private func pastila(_ deConfirmat: Bool) -> some View {
        if deConfirmat {
            Text("de confirmat cu tine").font(F.inter(14, 600)).foregroundStyle(C.muted)
                .padding(.horizontal, 8).padding(.vertical, 2)
                .background(Capsule().fill(.white))
                .overlay(Capsule().strokeBorder(C.text.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4])))
                .help("E propunerea echipei. După ce o confirmi cu Tudor, semnul dispare.")
                .lineLimit(1).fixedSize()
        }
    }

    // MARK: - C. Acum

    private func bandaAcum(_ a: PersonalPlan.ArieP) -> some View {
        let luna = store.lunaCurenta
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Lab(text: Zile.luna(luna))
                Spacer()
                Text("acum").font(F.inter(13, 650)).foregroundStyle(Color(hex: 0x7A3A0C))
                    .padding(.horizontal, 8).padding(.vertical, 2)
                    .background(Capsule().fill(C.portocaliu.opacity(0.18)))
            }
            if !acoperit(a) {
                if let t = a.acum {
                    Text(t).font(F.inter(17, 500)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                } else {
                    Text("Nimic notat încă.").font(F.inter(16)).foregroundStyle(C.muted)
                }
            }
            RandFacute(dep: "personal:\(a.id)", luna: luna)
        }
    }

    // MARK: - E. Action plan

    private func bandaActiuni(_ a: PersonalPlan.ArieP) -> some View {
        let toti = store.actionPlanPersonal(a.id)
        let lung = toti.count > 8
        let deschis = desfacute.contains(a.id)
        let vazuti = lung && !deschis ? Array(toti.prefix(6)) : toti
        return VStack(alignment: .leading, spacing: 6) {
            HStack {
                Lab(text: "Action plan")
                Spacer()
                Text(toti.count == 1 ? "1 deschis" : "\(toti.count) deschise").font(F.inter(14)).foregroundStyle(C.muted)
            }
            .padding(.bottom, 4)
            if a.id == "P1" { butonArata.padding(.bottom, 4) }
            if !acoperit(a) {
                if toti.isEmpty {
                    Text("Nimic deschis.").font(F.inter(16)).foregroundStyle(C.muted)
                }
                ForEach(vazuti, id: \.pas.id) { x in
                    HStack(alignment: .top, spacing: 4) {
                        if store.eAlMeu(x.pas) {
                            CasutaBifa(bifat: false, eticheta: "Bifează: gata") { bifa(x.pas) }
                        }
                        CardPas(pas: x.pas, cuArie: false, stins: false)
                            .overlay {
                                RoundedRectangle(cornerRadius: 9).fill(C.piersica.opacity(licar == x.pas.id ? 0.45 : 0))
                                    .allowsHitTesting(false)
                            }
                    }
                    .transition(.opacity)
                }
                if lung {
                    Button {
                        withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) {
                            if deschis { desfacute.remove(a.id) } else { desfacute.insert(a.id) }
                        }
                    } label: {
                        Text(deschis ? "mai puține ‹" : "încă \(toti.count - 6) ›").font(F.inter(16, 550)).foregroundStyle(C.pro)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .padding(.top, 4)
                }
                if nav.adauga == a.id {
                    CampAdauga(arie: a.id, titluArie: titlu(a)) { id in aprinde(id) }.padding(.top, 4)
                } else {
                    ButonAdauga { nav.adauga = a.id }.padding(.top, 4)
                }
            }
            if a.id == "P1", !acoperit(a) { RanduriBoard(dep: "personal").padding(.top, 10) }
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.25), value: toti.map(\.pas.id))
    }

    private var butonArata: some View {
        Button { nav.arataP1.toggle() } label: {
            Label(nav.arataP1 ? "Ascunde" : "Arată", systemImage: nav.arataP1 ? "eye.slash" : "eye")
                .font(F.inter(16, 550)).foregroundStyle(C.text)
                .frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(nav.arataP1 ? "Acoperă la loc textele din Sănătate" : "Arată textele din Sănătate, până pleci de pe ecran")
    }

    private func bifa(_ p: Pas) {
        withAnimation(reduceMotion ? nil : .easeOut(duration: 0.25)) {
            try? store.bifaPersonal(p, gata: true)
        }
        AccessibilityNotification.Announcement("Făcut: \(p.text)").post()
    }

    private func aprinde(_ id: String) {
        withAnimation(reduceMotion ? nil : .easeOut(duration: 0.2)) { licar = id }
        DispatchQueue.main.asyncAfter(deadline: .now() + (reduceMotion ? 0.5 : 0.8)) {
            withAnimation(.easeOut(duration: 0.3)) { if licar == id { licar = nil } }
        }
    }
}

/// „+ Adaugă”: ultimul rând din action planul unei arii.
struct ButonAdauga: View {
    var act: () -> Void
    @State private var hover = false
    var body: some View {
        Button(action: act) {
            HStack(spacing: 6) {
                Image(systemName: "plus").font(.system(size: 13, weight: .semibold))
                Text("Adaugă")
            }
            .font(F.inter(16, 550)).foregroundStyle(C.perText)
            .padding(.horizontal, 9)
            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 9).fill(C.per.opacity(hover ? 0.08 : 0)))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .accessibilityLabel("Adaugă un lucru")
    }
}

/// Câmpul de adăugare, în coloana ariei: textul, termenul (opțional), „Renunță” și „Adaugă”.
/// Scrie prin Store.adaugaPersonal (Scrieri.adaugaPersonal, același format ca `dest personal`).
struct CampAdauga: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var arie: String
    var titluArie: String
    var dupa: (String) -> Void
    @State private var text = ""
    @State private var termen: String?
    @State private var data = Date()
    @State private var calendar = false
    @State private var eroare: String?
    @FocusState private var focus: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            if captura {
                // În captură (ImageRenderer) TextField nu se desenează: locul lui, static.
                Text(text.isEmpty ? "Ce urmărești?" : text).font(F.inter(16)).foregroundStyle(text.isEmpty ? C.muted : C.text)
            } else {
                TextField("Ce urmărești?", text: $text, axis: .vertical)
                    .font(F.inter(16)).lineLimit(1...3)
                    .textFieldStyle(.plain)
                    .focused($focus)
                    .onSubmit(salveaza)
            }
            // Pe o coloană îngustă, termenul stă pe rândul lui, iar butoanele dedesubt, la dreapta.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) { butonTermen; Spacer(); butoane }
                VStack(alignment: .leading, spacing: 6) { butonTermen; HStack(spacing: 8) { Spacer(); butoane } }
            }
            if let eroare { Text(eroare).font(F.inter(14, 600)).foregroundStyle(C.atentie).fixedSize(horizontal: false, vertical: true) }
        }
        .padding(.horizontal, 9).padding(.vertical, 7)
        .background(RoundedRectangle(cornerRadius: 9).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 9).strokeBorder(C.per.opacity(0.5), lineWidth: 1.2))
        .onTapGesture {}   // un click în câmp nu-l închide (vezi PersonalContinut)
        .onAppear { focus = true }
    }

    private var butonTermen: some View {
        Button { calendar = true } label: {
            Label(termen.map { Zile.scurt($0) } ?? "fără termen", systemImage: "calendar")
                .font(F.inter(14, 500)).foregroundStyle(C.muted).lineLimit(1).fixedSize()
        }
        .buttonStyle(.plain)
        .popover(isPresented: $calendar) { alegeTermen }
    }

    @ViewBuilder private var butoane: some View {
        Button("Renunță") { nav.adauga = nil }
            .font(F.inter(14, 500)).fixedSize()
        Button("Adaugă", action: salveaza)
            .font(F.inter(14, 600)).fixedSize()
            .buttonStyle(.borderedProminent).tint(C.pro)
            .keyboardShortcut(.defaultAction)
            .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
    }

    private var alegeTermen: some View {
        VStack(alignment: .leading, spacing: 10) {
            DatePicker("", selection: $data, displayedComponents: .date)
                .datePickerStyle(.graphical).labelsHidden()
                .onChange(of: data) { termen = Store.fmt.string(from: data) }
            HStack(spacing: 8) {
                scurtatura("Azi", 0)
                scurtatura("Mâine", 1)
                scurtatura("Peste o săptămână", 7)
                Button("Fără termen") { termen = nil; calendar = false }
            }
            .font(F.inter(13, 500))
        }
        .padding(12)
    }

    private func scurtatura(_ t: String, _ zile: Int) -> some View {
        Button(t) {
            let d = Calendar.current.date(byAdding: .day, value: zile, to: store.aziData) ?? store.aziData
            termen = Store.fmt.string(from: d)
            calendar = false
        }
    }

    private func salveaza() {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !t.isEmpty else { return }
        do {
            let id = try store.adaugaPersonal(text: t, arie: arie == "ADMIN" ? nil : arie, termen: termen)
            text = ""
            termen = nil
            eroare = nil
            focus = true
            dupa(id)
            AccessibilityNotification.Announcement("Adăugat în \(titluArie)").post()
        } catch {
            eroare = "Nu s-a scris: \(error.localizedDescription)"
        }
    }
}
