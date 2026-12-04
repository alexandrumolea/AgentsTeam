import SwiftUI
import AppKit

// Fișa agentului (D-112): panoul din dreapta ecranului Echipa.
// Specificația și planșele: Ioana, team/ioana/documente/destinatie-fisa-agentului-v1.md.
// Datele: Fisa.swift. Fișa doar citește.

enum VedereFisa: String, CaseIterable {
    case lectii, memorie, actiuni
}

extension EnvironmentValues {
    /// Desenare fără fereastră (ImageRenderer): ScrollView și TextField nu se desenează acolo,
    /// așa că le înlocuim cu variante statice.
    @Entry var inCaptura = false
}

/// ScrollView în aplicație; în captură, doar conținutul (tăiat la margine).
struct Defilare<Continut: View>: View {
    @Environment(\.inCaptura) private var captura
    @ViewBuilder var continut: Continut
    var body: some View {
        if captura {
            // Color.clear ia locul dat; conținutul se desenează de sus și se taie la margine.
            Color.clear
                .overlay(alignment: .topLeading) {
                    VStack(alignment: .leading, spacing: 0) { continut }.fixedSize(horizontal: false, vertical: true)
                }
                .clipped()
        } else {
            ScrollView { continut.frame(maxWidth: .infinity, alignment: .leading) }.scrollContentBackground(.hidden)
        }
    }
}

/// Stratul de deasupra organigramei: voalul și panoul. `marime` = zona ecranului Echipa.
struct FisaStrat: View {
    @Environment(Nav.self) private var nav
    var marime: CGSize

    static let inaltimeMinima: CGFloat = 820

    var body: some View {
        if nav.fisa != nil {
            ZStack(alignment: .topTrailing) {
                C.bg.opacity(0.35)
                    .contentShape(Rectangle())
                    .onTapGesture { nav.inchideFisa() }
                    .accessibilityHidden(true)
                let w = min(1010, marime.width - 24)
                let h = marime.height - 24
                Group {
                    if h >= Self.inaltimeMinima {
                        FisaPanou().frame(width: w, height: h)
                    } else {
                        // fereastră scundă: panoul își păstrează înălțimea și se derulează
                        ScrollView { FisaPanou().frame(width: w, height: Self.inaltimeMinima) }
                            .scrollContentBackground(.hidden).frame(width: w, height: max(200, h))
                            .clipShape(RoundedRectangle(cornerRadius: 26))
                    }
                }
                .padding(12)
            }
            .frame(width: marime.width, height: marime.height)
        }
    }
}

struct FisaPanou: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura

    @State private var jobsDeschise = false
    @State private var filtru = "Toate"
    @State private var cauta = ""
    @FocusState private var focus: Bool

    var body: some View {
        let e = store.echipa
        if let slug = nav.fisa, let a = e.toti.first(where: { $0.id == slug }), let f = store.fise[slug] {
            VStack(alignment: .leading, spacing: 14) {
                antet(a, f, ordine: e.ordineFisa)
                if f.privat {
                    corpPrivat(a, f)
                } else if let v = nav.vedere {
                    toate(a, f, v)
                } else {
                    corp(a, f)
                }
            }
            .padding(.horizontal, 28).padding(.top, 24).padding(.bottom, 22)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 26).fill(.white.opacity(0.95)))
            .overlay(RoundedRectangle(cornerRadius: 26).strokeBorder(C.text.opacity(0.12), lineWidth: 0.5))
            .shadow(color: Color(red: 20 / 255, green: 16 / 255, blue: 50 / 255).opacity(0.35), radius: 40, y: 30)
            .contentShape(RoundedRectangle(cornerRadius: 26))
            .accessibilityElement(children: .contain)
            .accessibilityLabel("Fișa lui \(a.nume)")
            .accessibilityAddTraits(.isModal)
            .background { sageti(e.ordineFisa, slug: slug) }
            .onChange(of: nav.fisa) { jobsDeschise = false; filtru = "Toate"; cauta = "" }
            .onChange(of: nav.vedere) { filtru = "Toate"; cauta = "" }
            .onAppear { focus = true }
        }
    }

    // MARK: - Antet

    private func antet(_ a: AgentEchipa, _ f: FisaAgent, ordine: [AgentEchipa]) -> some View {
        let i = ordine.firstIndex { $0.id == a.id } ?? 0
        let prev = ordine.isEmpty ? nil : ordine[(i - 1 + ordine.count) % ordine.count]
        let next = ordine.isEmpty ? nil : ordine[(i + 1) % ordine.count]
        let status = a.privat ? "sesiune separată" : a.statusVizibil?.lowercased()
        let sus = [a.categorie, f.profil.raportText].filter { !$0.isEmpty }.joined(separator: " · ")
        return VStack(alignment: .leading, spacing: 2) {
            HStack {
                Lab(text: sus)
                Spacer()
                HStack(spacing: 6) {
                    cerc("chevron.left", "Agentul anterior: \(prev?.nume ?? "")") { nav.fisa = prev?.id; nav.vedere = nil }
                    cerc("chevron.right", "Agentul următor: \(next?.nume ?? "")") { nav.fisa = next?.id; nav.vedere = nil }
                    cerc("xmark", "Închide fișa (Esc)", punctat: true) { nav.inchideFisa() }
                        .focused($focus)
                        .padding(.leading, 8)
                }
            }
            HStack(alignment: .bottom, spacing: 24) {
                HStack(alignment: .firstTextBaseline, spacing: 14) {
                    Text(a.nume).font(F.sora(46, 300)).foregroundStyle(C.text).fixedSize()
                    Text(a.rol).font(F.inter(18, 500)).foregroundStyle(C.muted).lineLimit(1).minimumScaleFactor(0.8)
                    if let status {
                        Text(status).font(F.inter(14, 600)).foregroundStyle(C.atentie)
                            .padding(.horizontal, 9).padding(.vertical, 3)
                            .overlay(Capsule().strokeBorder(C.atentie.opacity(0.35)))
                            .fixedSize()
                    }
                }
                Spacer(minLength: 0)
                HStack(spacing: 8) {
                    cifra(f.nDeschise, "deschise", .actiuni, alex: f.nLaTine > 0, f)
                    cifra(f.nFacute, "făcute", .actiuni, f, filtru: "Făcute")
                    cifra(f.nLectii, "lecții", .lectii, f)
                    cifra(f.nMemorie, "în memorie", .memorie, f)
                }
            }
        }
    }

    private func cerc(_ icon: String, _ eticheta: String, punctat: Bool = false, _ act: @escaping () -> Void) -> some View {
        Button(action: act) {
            Image(systemName: icon).font(.system(size: 14, weight: .semibold)).foregroundStyle(C.text)
                .frame(width: 34, height: 34)
                .background(Circle().fill(.white))
                .overlay(Circle().strokeBorder(C.text.opacity(punctat ? 0.22 : 0.10), style: StrokeStyle(lineWidth: 1, dash: punctat ? [3, 3] : [])))
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .help(eticheta)
        .accessibilityLabel(eticheta)
    }

    private func cifra(_ n: Int, _ eticheta: String, _ v: VedereFisa, alex: Bool = false, _ f: FisaAgent, filtru fl: String = "Toate") -> some View {
        let continut = VStack(alignment: .leading, spacing: 4) {
            Text("\(n)").font(F.sora(34, 250)).monospacedDigit().foregroundStyle(C.text)
            Text(eticheta).font(F.inter(14, 500)).foregroundStyle(C.muted)
        }
        .padding(.horizontal, 14).padding(.top, 8).padding(.bottom, 9)
        .frame(minWidth: 104, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 14).fill(alex ? C.portocaliu.opacity(0.12) : C.text.opacity(0.035)))
        return Group {
            if f.privat {
                continut.accessibilityElement(children: .combine)
            } else {
                Button { nav.vedere = v; filtru = fl } label: { continut.contentShape(RoundedRectangle(cornerRadius: 14)) }
                    .buttonStyle(.plain)
                    .accessibilityLabel("\(n) \(eticheta). Arată toate.")
            }
        }
    }

    /// ← → trec la agentul vecin, doar pe fișă (în „Toate” săgețile rămân câmpului de căutare).
    @ViewBuilder
    private func sageti(_ ordine: [AgentEchipa], slug: String) -> some View {
        if nav.vedere == nil, !ordine.isEmpty {
            let i = ordine.firstIndex { $0.id == slug } ?? 0
            ZStack {
                Button("") { nav.fisa = ordine[(i - 1 + ordine.count) % ordine.count].id }
                    .keyboardShortcut(.leftArrow, modifiers: [])
                Button("") { nav.fisa = ordine[(i + 1) % ordine.count].id }
                    .keyboardShortcut(.rightArrow, modifiers: [])
            }
            .opacity(0).accessibilityHidden(true)
        }
    }

    // MARK: - Corpul fișei

    private func corp(_ a: AgentEchipa, _ f: FisaAgent) -> some View {
        GeometryReader { g in
            let st = (g.size.width - 16) * 1.06 / 2.06
            HStack(alignment: .top, spacing: 16) {
                Group {
                    if jobsDeschise {
                        Defilare {
                            VStack(spacing: 16) { cardRol(a, f); cardActiuni(f) }
                        }
                    } else {
                        VStack(spacing: 16) {
                            cardRol(a, f)
                            // Rolul ia cât îi trebuie; acțiunile arată câte rânduri încap (5 + 4, apoi mai puține).
                            card(plin: true) {
                                ViewThatFits(in: .vertical) {
                                    ForEach(Self.variante, id: \.self) { v in
                                        let (d, fc) = (v / 10, v % 10)
                                        VStack(alignment: .leading, spacing: 0) { continutActiuni(f, deschise: d, facute: fc) }
                                    }
                                }
                            }
                        }
                    }
                }
                .frame(width: st)
                VStack(spacing: 16) {
                    card(plin: true) { continutLectii(f) }
                    card(plin: true) { continutMemorie(f) }
                }
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func card<Continut: View>(plin: Bool = false, @ViewBuilder _ c: () -> Continut) -> some View {
        VStack(alignment: .leading, spacing: 0) { c() }
            .padding(.horizontal, 20).padding(.top, 16).padding(.bottom, 14)
            .frame(maxWidth: .infinity, maxHeight: plin ? .infinity : nil, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 20).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 20).strokeBorder(C.linie))
    }

    private func capCard(_ titlu: String, sub: String? = nil, toate: (() -> Void)?) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Lab(text: titlu)
            if let sub { Text(sub).font(F.inter(14)).foregroundStyle(C.muted).lineLimit(1) }
            Spacer(minLength: 4)
            if let toate {
                Button(action: toate) { Text("Toate ›").font(F.inter(15, 600)).foregroundStyle(C.pro) }
                    .buttonStyle(.plain)
            }
        }
        .padding(.bottom, 10)
    }

    private var separator: some View { Rectangle().fill(C.linie).frame(height: 1) }

    // Rolul

    private func cardRol(_ a: AgentEchipa, _ f: FisaAgent) -> some View {
        let p = f.profil
        let resp = p.responsabilitati.prefix(4).map(FisaLoader.responsabilitateScurta)
        return card {
            capCard("Rolul", toate: nil)
            Text(p.scop.isEmpty ? a.scop : p.scop).font(F.inter(18, 500)).foregroundStyle(C.text)
                .lineSpacing(3).fixedSize(horizontal: false, vertical: true)
                .padding(.bottom, 10)
            if !resp.isEmpty {
                Grid(alignment: .topLeading, horizontalSpacing: 18, verticalSpacing: 4) {
                    ForEach(Array(stride(from: 0, to: resp.count, by: 2)), id: \.self) { i in
                        GridRow {
                            liniuta(resp[i])
                            if i + 1 < resp.count { liniuta(resp[i + 1]) } else { Color.clear.gridCellUnsizedAxes([.horizontal, .vertical]) }
                        }
                    }
                }
                .padding(.bottom, 10)
            }
            if !p.jobs.isEmpty {
                separator
                Button { jobsDeschise.toggle() } label: {
                    Text("\(plural(p.jobs.count, "lucru", "lucruri")) pe care le aștepți de la \(a.nume) \(jobsDeschise ? "‹" : "›")")
                        .font(F.inter(15, 600)).foregroundStyle(C.pro)
                }
                .buttonStyle(.plain)
                .padding(.top, 9)
                if jobsDeschise { listaJobs(p.jobs).padding(.top, 10) }
            }
        }
    }

    private func liniuta(_ t: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            Rectangle().fill(C.pro).frame(width: 6, height: 2).alignmentGuide(.firstTextBaseline) { $0[.bottom] + 5 }
            Text(t).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(2).truncationMode(.tail)
                .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func listaJobs(_ jobs: [String]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(Array(jobs.enumerated()), id: \.offset) { _, j in
                Text(j).font(F.inter(16)).foregroundStyle(C.text).lineSpacing(3)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.leading, 12)
                    .overlay(alignment: .leading) { Rectangle().fill(C.cer).frame(width: 2) }
            }
        }
    }

    // Acțiunile

    /// Câte rânduri arată cardul de acțiuni: zeci = deschise, unități = făcute. Prima variantă care încape.
    private static let variante = [54, 43, 33, 32, 22, 21, 11, 0]

    private func cardActiuni(_ f: FisaAgent) -> some View { card { continutActiuni(f) } }

    @ViewBuilder
    private func continutActiuni(_ f: FisaAgent, deschise nd: Int = 5, facute nf: Int = 4) -> some View {
        capCard("În lucru și de făcut · \(f.nDeschise)", toate: { nav.vedere = .actiuni; filtru = "Toate" })
        if f.deschise.isEmpty {
            Text("Nimic deschis.").font(F.inter(16)).foregroundStyle(C.muted).padding(.vertical, 4)
        } else {
            ForEach(Array(f.deschise.prefix(nd).enumerated()), id: \.element.id) { i, x in
                if i > 0 { separator }
                randActiune(x, scurt: true)
            }
            if f.deschise.count > nd {
                Button { nav.vedere = .actiuni; filtru = "Toate" } label: {
                    Text("încă \(f.deschise.count - nd) ›").font(F.inter(15, 600)).foregroundStyle(C.pro)
                }
                .buttonStyle(.plain).padding(.top, 4)
            }
        }
        separator.padding(.top, 10).padding(.bottom, 12)
        capCard("Făcute · \(f.nFacute)", toate: { nav.vedere = .actiuni; filtru = "Făcute" })
        if f.facute.isEmpty {
            Text("Nicio livrare notată încă.").font(F.inter(16)).foregroundStyle(C.muted)
        }
        ForEach(f.facute.prefix(nf)) { x in
            HStack(spacing: 8) {
                bifa
                Text(Zile.scurt(x.data)).font(F.inter(14, 500)).monospacedDigit().foregroundStyle(C.muted).frame(width: 46, alignment: .leading)
                Text(x.text).font(F.inter(16)).foregroundStyle(C.text).lineLimit(1).truncationMode(.tail)
            }
            .padding(.vertical, 4)
            .accessibilityElement(children: .combine)
        }
    }

    private var bifa: some View {
        Image(systemName: "checkmark.circle.fill").font(.system(size: 14)).foregroundStyle(C.pro).frame(width: 16)
            .accessibilityHidden(true)
    }

    private func randActiune(_ x: Actiune, scurt: Bool) -> some View {
        let tarziu = (x.termen ?? "9") < store.aziText
        let text = Text("\(Text(x.text).font(F.inter(16, 500)).foregroundStyle(C.text))\(Text(x.cu.map { " cu \($0)" } ?? "").font(F.inter(16)).foregroundStyle(C.muted))")
        return HStack(alignment: scurt ? .center : .firstTextBaseline, spacing: 10) {
            PastilaStare(stare: x.stare)
            if scurt {
                text.lineLimit(1).truncationMode(.tail)
            } else {
                text.lineSpacing(3).fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 0)
            if let t = x.termen {
                Text(Zile.scurt(t)).font(F.inter(15, tarziu ? 650 : 500)).monospacedDigit()
                    .foregroundStyle(tarziu ? C.atentie : C.muted).fixedSize()
            }
            Text(x.id).font(F.inter(13, 500)).foregroundStyle(C.muted).frame(minWidth: 40, alignment: .trailing).fixedSize()
            if !scurt, let u = x.fisier { deschide(u) }
        }
        .padding(.vertical, scurt ? 4 : 6)
        .accessibilityElement(children: scurt ? .ignore : .contain)
        .accessibilityLabel("\(x.stare.eticheta), \(x.text)\(x.cu.map { " cu \($0)" } ?? "")\(x.termen.map { ", termen \(Zile.scurt($0))" } ?? ""), \(x.id)")
    }

    // Lecțiile și memoria

    @ViewBuilder
    private func continutLectii(_ f: FisaAgent) -> some View {
        capCard("Lecțiile · \(f.nLectii)", toate: { nav.vedere = .lectii; filtru = "Toate" })
        if f.lectii.isEmpty { Text("Nicio lecție scrisă încă.").font(F.inter(16)).foregroundStyle(C.muted) }
        ForEach(Array(f.lectii.prefix(3).enumerated()), id: \.element.id) { i, e in
            if i > 0 { separator }
            randIntrare(e, lectie: true).padding(.vertical, 9).padding(.top, i == 0 ? -7 : 0)
        }
    }

    @ViewBuilder
    private func continutMemorie(_ f: FisaAgent) -> some View {
        capCard("Memoria · \(f.nMemorie)", sub: "fapte, proiecte, ce e deschis", toate: { nav.vedere = .memorie; filtru = "Toate" })
        if f.memorie.isEmpty {
            Text(f.nLectii > 0 ? "Tot ce ține minte \(f.nume) e scris ca lecții (\(f.nLectii))." : "Nimic în memorie încă.")
                .font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
        }
        ForEach(Array(f.memorie.prefix(3).enumerated()), id: \.element.id) { i, e in
            if i > 0 { separator }
            randIntrare(e, lectie: false).padding(.vertical, 9).padding(.top, i == 0 ? -7 : 0)
        }
    }

    private func randIntrare(_ e: Intrare, lectie: Bool) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 8) {
                Text(e.data.map { Zile.scurt($0) + (e.dataImplicita ? "*" : "") } ?? "fără dată")
                    .font(F.inter(14, 500)).monospacedDigit().foregroundStyle(C.muted)
                if lectie {
                    if let d = e.deLa { EtichetaDeLa(deLa: d) }
                } else if !e.sectiune.isEmpty {
                    Eticheta(text: e.sectiune)
                }
            }
            Text(FisaLoader.textul(e.text)).font(F.inter(16)).foregroundStyle(C.text).lineSpacing(3)
                .lineLimit(2).truncationMode(.tail).fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    // MARK: - Sesiune separată

    private func corpPrivat(_ a: AgentEchipa, _ f: FisaAgent) -> some View {
        let p = f.profil
        return GeometryReader { g in
            let st = (g.size.width - 16) * 1.06 / 2.06
            HStack(alignment: .top, spacing: 16) {
                card(plin: true) {
                    capCard("Rolul", toate: nil)
                    Text(p.scop.isEmpty ? a.scop : p.scop).font(F.inter(18, 500)).foregroundStyle(C.text)
                        .lineSpacing(3).fixedSize(horizontal: false, vertical: true).padding(.bottom, 12)
                    VStack(alignment: .leading, spacing: 8) {
                        ForEach(Array(p.responsabilitati.enumerated()), id: \.offset) { _, r in liniuta(FisaLoader.responsabilitateScurta(r)) }
                    }
                    if !p.jobs.isEmpty {
                        separator.padding(.top, 14).padding(.bottom, 14)
                        Lab(text: "Ce aștepți de la \(a.nume)").padding(.bottom, 8)
                        listaJobs(p.jobs)
                    }
                }
                .frame(width: st)
                card(plin: true) {
                    capCard("Acțiunile, lecțiile, memoria", toate: nil)
                    randPrivat(f.nDeschise, f.nDeschise == 1 ? "pas deschis" : "pași deschiși", nil)
                    randPrivat(f.nFacute, f.nFacute == 1 ? "livrare notată" : "livrări notate", f.ultimaFacuta.map { "ultima pe \(ziLunga($0))" })
                    randPrivat(f.nLectii, f.nLectii == 1 ? "lecție" : "lecții", nil)
                    randPrivat(f.nMemorie, f.nMemorie == 1 ? "intrare în memorie" : "intrări în memorie", nil)
                    Spacer(minLength: 16)
                    Text("Sesiune separată, cu date de sănătate. Ce lucrează \(a.nume) cu tine se vede doar în sesiunea de sănătate. Aici rămân rolul și cifrele.")
                        .font(F.inter(16)).foregroundStyle(C.muted).lineSpacing(4)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.horizontal, 16).padding(.vertical, 14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(RoundedRectangle(cornerRadius: 14).fill(C.text.opacity(0.035)))
                }
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func randPrivat(_ n: Int, _ eticheta: String, _ sub: String?) -> some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                Text("\(n)").font(F.sora(48, 250)).monospacedDigit().foregroundStyle(C.text).frame(width: 96, alignment: .leading)
                VStack(alignment: .leading, spacing: 2) {
                    Text(eticheta).font(F.inter(17, 500)).foregroundStyle(C.text)
                    if let sub { Text(sub).font(F.inter(15)).foregroundStyle(C.muted) }
                }
                Spacer(minLength: 0)
            }
            .padding(.vertical, 12)
            separator
        }
        .accessibilityElement(children: .combine)
    }

    // MARK: - Vederea „Toate”

    private func toate(_ a: AgentEchipa, _ f: FisaAgent, _ v: VedereFisa) -> some View {
        let lectiiCu = (alex: f.lectii.filter { $0.deLa == "Alex" }.count, elena: f.lectii.filter { $0.deLa == "Elena" }.count)
        let filtre: [(String, String)] = switch v {
        case .lectii: [("Toate", "Toate"), ("De la tine", "De la tine · \(lectiiCu.alex)"), ("De la Elena", "De la Elena · \(lectiiCu.elena)")]
        case .memorie: [("Toate", "Toate")] + sectiuni(f.memorie).map { ($0, $0) }
        case .actiuni: [("Toate", "Deschise · \(f.nDeschise)"), ("Făcute", "Făcute · \(f.nFacute)")]
        }
        return VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 14) {
                Button { nav.vedere = nil } label: { Text("‹ Fișa \(a.nume)").font(F.inter(15, 600)).foregroundStyle(C.pro) }
                    .buttonStyle(.plain)
                HStack(spacing: 0) {
                    segment("Lecții · \(f.nLectii)", .lectii)
                    segment("Memorie · \(f.nMemorie)", .memorie)
                    segment("Acțiuni · \(f.nDeschise + f.nFacute)", .actiuni)
                }
                .padding(3)
                .background(Capsule().fill(C.text.opacity(0.05)))
                Spacer(minLength: 8)
                campCauta(placeholder: "Caută în \(["lectii": "lecțiile", "memorie": "memoria", "actiuni": "acțiunile"][v.rawValue]!) \(genitiv(a.nume))")
            }
            DefilareOrizontala {
                HStack(spacing: 6) {
                    ForEach(filtre, id: \.0) { k, t in
                        Button { filtru = k } label: {
                            Text(t).font(F.inter(14, 500)).foregroundStyle(filtru == k ? .white : C.muted)
                                .padding(.horizontal, 11).padding(.vertical, 5)
                                .background(Capsule().fill(filtru == k ? C.text : .clear))
                                .overlay(Capsule().strokeBorder(filtru == k ? .clear : C.linie))
                                .fixedSize()
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .frame(height: 30)
            Group {
                switch v {
                case .lectii, .memorie: listaIntrari(f, v)
                case .actiuni: listaActiuni(f)
                }
            }
            .padding(.horizontal, 22).padding(.vertical, 6)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 20).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 20).strokeBorder(C.linie))
            .clipShape(RoundedRectangle(cornerRadius: 20))
        }
    }

    private func segment(_ t: String, _ v: VedereFisa) -> some View {
        let on = nav.vedere == v
        return Button { nav.vedere = v } label: {
            Text(t).font(F.inter(15, on ? 650 : 500)).foregroundStyle(on ? C.text : C.muted)
                .padding(.horizontal, 14).padding(.vertical, 6)
                .background { if on { Capsule().fill(.white).shadow(color: C.text.opacity(0.12), radius: 1.5, y: 1) } }
                .contentShape(Capsule())
                .fixedSize()
        }
        .buttonStyle(.plain)
    }

    @ViewBuilder
    private func campCauta(placeholder: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass").font(.system(size: 13, weight: .medium)).foregroundStyle(C.muted)
            if captura {
                Text(placeholder).font(F.inter(15)).foregroundStyle(C.muted).lineLimit(1)
                Spacer(minLength: 0)
            } else {
                TextField(placeholder, text: $cauta).textFieldStyle(.plain).font(F.inter(15)).foregroundStyle(C.text)
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 7)
        .frame(width: 260)
        .background(RoundedRectangle(cornerRadius: 10).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(C.linie))
    }

    private func potriveste(_ t: String) -> Bool {
        let q = cauta.trimmingCharacters(in: .whitespaces)
        return q.isEmpty || norm(t).contains(norm(q))
    }

    private func listaIntrari(_ f: FisaAgent, _ v: VedereFisa) -> some View {
        let toate = v == .lectii ? f.lectii : f.memorie
        let filtrate = toate.filter { e in
            let ok: Bool = switch (v, filtru) {
            case (_, "Toate"): true
            case (.lectii, "De la tine"): e.deLa == "Alex"
            case (.lectii, "De la Elena"): e.deLa == "Elena"
            default: e.sectiune == filtru
            }
            return ok && potriveste(e.text + " " + e.sectiune)
        }
        let zile = grupe(filtrate.map { $0.data ?? "" })
        return Defilare {
            if filtrate.isEmpty { gol(toate.isEmpty ? "Nimic aici încă." : "Nimic nu se potrivește.") }
            ForEach(zile, id: \.self) { z in
                titluZi(z)
                ForEach(filtrate.filter { ($0.data ?? "") == z }) { e in
                    HStack(alignment: .top, spacing: 16) {
                        Text(FisaLoader.textul(e.text)).font(F.inter(16)).foregroundStyle(C.text).lineSpacing(4)
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .textSelection(.enabled)
                        HStack(spacing: 6) {
                            if e.dataImplicita && e.data != nil {
                                Text("*").font(F.inter(14, 600)).foregroundStyle(C.muted).help("Fără dată în fișier: data din antetul memoriei.")
                            }
                            if let d = e.deLa { EtichetaDeLa(deLa: d) }
                            if !e.sectiune.isEmpty && e.deLa != "Elena" { Eticheta(text: e.sectiune) }
                            if let u = e.fisier { deschide(u) }
                        }
                        .fixedSize()
                        .padding(.top, 2)
                    }
                    .padding(.vertical, 8)
                    separator
                }
            }
        }
    }

    private func listaActiuni(_ f: FisaAgent) -> some View {
        Defilare {
            if filtru == "Făcute" {
                let l = f.facute.filter { potriveste($0.text + " " + $0.rezultat) }
                if l.isEmpty { gol(f.facute.isEmpty ? "Nicio livrare notată încă." : "Nimic nu se potrivește.") }
                ForEach(grupe(l.map(\.data)), id: \.self) { z in
                    titluZi(z)
                    ForEach(l.filter { $0.data == z }) { x in
                        HStack(alignment: .firstTextBaseline, spacing: 10) {
                            bifa
                            VStack(alignment: .leading, spacing: 3) {
                                Text(x.text).font(F.inter(16, 500)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                                if !x.rezultat.isEmpty {
                                    Text(x.rezultat).font(F.inter(16)).foregroundStyle(C.muted).lineSpacing(3).fixedSize(horizontal: false, vertical: true)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .textSelection(.enabled)
                            if let u = f.scorecardFisier { deschide(u) }
                        }
                        .padding(.vertical, 8)
                        separator
                    }
                }
            } else {
                let l = f.deschise.filter { potriveste($0.text + " " + $0.id + " " + ($0.cu ?? "")) }
                if l.isEmpty { gol(f.deschise.isEmpty ? "Nimic deschis." : "Nimic nu se potrivește.") }
                ForEach(StareActiune.allCases, id: \.self) { s in
                    let din = l.filter { $0.stare == s }
                    if !din.isEmpty {
                        Text("\(s == .laTine ? "La tine" : s.eticheta) · \(din.count)".uppercased(with: Locale(identifier: "ro")))
                            .font(F.inter(13, 650)).tracking(1.4).foregroundStyle(C.muted)
                            .padding(.top, 12).padding(.bottom, 4)
                        ForEach(din) { x in randActiune(x, scurt: false); separator }
                    }
                }
            }
        }
    }

    private func titluZi(_ z: String) -> some View {
        Text(z.isEmpty ? "FĂRĂ DATĂ" : ziLunga(z).uppercased(with: Locale(identifier: "ro")))
            .font(F.inter(13, 650)).tracking(1.4).foregroundStyle(C.muted)
            .padding(.top, 12).padding(.bottom, 4)
            .accessibilityAddTraits(.isHeader)
    }

    private func gol(_ t: String) -> some View {
        Text(t).font(F.inter(16)).foregroundStyle(C.muted).padding(.vertical, 14)
    }

    private func deschide(_ u: URL) -> some View {
        Button { NSWorkspace.shared.open(u) } label: {
            Image(systemName: "arrow.up.right").font(.system(size: 14, weight: .medium)).foregroundStyle(C.pro)
                .frame(width: 22, height: 22).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help("Deschide \(u.lastPathComponent)")
        .accessibilityLabel("Deschide fișierul sursă, \(u.lastPathComponent)")
    }

    // MARK: - Mărunțișuri

    /// Datele distincte, în ordinea în care apar (lista e deja sortată).
    private func grupe(_ l: [String]) -> [String] {
        var vazute = Set<String>()
        return l.filter { vazute.insert($0).inserted }
    }

    private func sectiuni(_ l: [Intrare]) -> [String] {
        var vazute = Set<String>()
        return l.map(\.sectiune).filter { !$0.isEmpty && vazute.insert($0).inserted }
    }

    private func ziLunga(_ s: String) -> String {
        let p = s.split(separator: "-")
        guard p.count == 3, let m = Int(p[1]), let z = Int(p[2]), (1...12).contains(m) else { return s }
        return "\(z) \(Zile.luniLungi[m - 1])"
    }

    /// „Sofia” → „Sofiei”, „Mike” → „lui Mike”.
    private func genitiv(_ n: String) -> String { n.hasSuffix("a") ? String(n.dropLast()) + "ei" : "lui \(n)" }

    private func plural(_ n: Int, _ unu: String, _ multe: String) -> String {
        n == 1 ? "1 \(unu)" : "\(n) \(n >= 20 ? "de " : "")\(multe)"
    }
}

/// Rândul de filtre: derulare pe orizontală în aplicație, tăiat în captură.
struct DefilareOrizontala<Continut: View>: View {
    @Environment(\.inCaptura) private var captura
    @ViewBuilder var continut: Continut
    var body: some View {
        if captura {
            HStack(spacing: 0) { continut; Spacer(minLength: 0) }.clipped()
        } else {
            ScrollView(.horizontal, showsIndicators: false) { continut }
        }
    }
}

/// „la tine”, „în lucru”, „de făcut”, cu contrast AA (Ioana).
struct PastilaStare: View {
    var stare: StareActiune
    var body: some View {
        let (fond, text, chenar): (Color, Color, Bool) = switch stare {
        case .laTine: (C.portocaliu.opacity(0.18), Color(hex: 0x7A3A0C), false)
        case .lucru: (C.cer.opacity(0.35), Color(hex: 0x123E63), false)
        case .deFacut: (.clear, C.muted, true)
        }
        Text(stare.eticheta).font(F.inter(13, 600)).foregroundStyle(text)
            .padding(.horizontal, 9).padding(.vertical, 5)
            .frame(minWidth: 72)
            .background(Capsule().fill(fond))
            .overlay { if chenar { Capsule().strokeBorder(C.text.opacity(0.22)) } }
            .fixedSize()
    }
}

struct EtichetaDeLa: View {
    var deLa: String
    var body: some View {
        let alex = deLa == "Alex"
        Text(alex ? "de la tine" : "de la \(deLa)").font(F.inter(13, 600))
            .foregroundStyle(alex ? Color(hex: 0x7A3A0C) : Color(hex: 0x3D2C7A))
            .padding(.horizontal, 8).padding(.vertical, 4)
            .background(Capsule().fill(alex ? C.portocaliu.opacity(0.18) : C.lavanda.opacity(0.30)))
            .fixedSize()
    }
}

struct Eticheta: View {
    var text: String
    var body: some View {
        Text(text).font(F.inter(13, 600)).foregroundStyle(C.muted)
            .padding(.horizontal, 8).padding(.vertical, 4)
            .background(Capsule().fill(C.text.opacity(0.05)))
            .lineLimit(1).fixedSize()
    }
}
