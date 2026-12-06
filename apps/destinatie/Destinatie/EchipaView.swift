import SwiftUI

/// Ecranul 4: organigrama. Alex sus, Tudor sub el, departamentele pe o șină.
/// Fiecare card: rolul, câte livrări are în scorecard și ce a livrat ultima dată.
/// Datele vin din repo la fiecare schimbare (Echipa.swift).
struct EchipaView: View {
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                // Două fețe: oamenii (organigrama) și departamentele (DepartamenteView.swift).
                ScrollView {
                    ZStack(alignment: .top) {
                        if nav.echipa == .oameni { EchipaContinut().transition(.opacity) }
                        else { DepartamenteContinut().transition(.opacity) }
                    }
                    .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: nav.echipa)
                }
                    .scrollContentBackground(.hidden)
                    .blur(radius: nav.fisa == nil && nav.facute == nil ? 0 : 6)
                    .allowsHitTesting(nav.fisa == nil && nav.facute == nil)
                    .accessibilityHidden(nav.fisa != nil || nav.facute != nil)
                // Panoul „Făcute” al unui departament (fața „Departamentele”).
                FacuteStrat(marime: g.size)
                // Fișa agentului (D-112): click pe un card.
                FisaStrat(marime: g.size)
            }
        }
    }
}

/// Conținutul, separat de ScrollView ca să-l poată desena și captura fără ecran.
struct EchipaContinut: View {
    @Environment(Store.self) private var store

    static let zileLiniste = 14
    private let linie = C.text.opacity(0.18)

    var body: some View {
        let e = store.echipa
        VStack(alignment: .leading, spacing: 0) {
            antet(e)
            if e.esteGoala {
                Text("Nu găsesc echipa.").font(F.sora(36)).foregroundStyle(C.text).padding(.top, 40)
            } else {
                arbore(e).padding(.top, 14)
            }
            subsol(e).padding(.top, 18)
        }
        .padding(.horizontal, 40).padding(.top, 22).padding(.bottom, 24)
    }

    // MARK: - Antet

    private func antet(_ e: Echipa) -> some View {
        let toti = e.toti
        let azi = toti.filter { $0.ultima == store.aziText }.count
        let liniste = toti.filter { zile($0) > Self.zileLiniste }.count
        return AntetEchipa(titlu: "Cine lucrează cu tine.") {
            StatEchipa(n: toti.count, eticheta: "agenți")
            StatEchipa(n: toti.map(\.livrari).reduce(0, +), eticheta: "livrări notate")
            StatEchipa(n: azi, eticheta: "au livrat azi")
            StatEchipa(n: liniste, eticheta: "în liniște", culoare: liniste > 0 ? C.atentie : C.text)
        }
    }

    // MARK: - Arborele

    private func arbore(_ e: Echipa) -> some View {
        VStack(spacing: 0) {
            // Rândul lui Alex: cine lucrează direct cu el stă alături, legat punctat.
            HStack(alignment: .center, spacing: 0) {
                Group {
                    if let st = e.langaAlex.first { HStack(spacing: 0) { Spacer(minLength: 0); grupLaterala(st); punctat } }
                    else { Spacer(minLength: 0) }
                }
                .frame(maxWidth: .infinity)
                alex
                Group {
                    if e.langaAlex.count > 1 {
                        HStack(spacing: 0) {
                            punctat
                            VStack(alignment: .leading, spacing: 12) { ForEach(e.langaAlex.dropFirst()) { grupLaterala($0) } }
                            Spacer(minLength: 0)
                        }
                    } else { Spacer(minLength: 0) }
                }
                .frame(maxWidth: .infinity)
            }

            if let t = e.tudor {
                Rectangle().fill(linie).frame(width: 2, height: 18)
                Card(agent: t, azi: store.aziText, accent: C.pro, mare: true).frame(width: 360)
            }

            // Pe șină: departamentele din ECHIPA.md, apoi cele fără agenți, din departamente.json (The Wise).
            let fara = (store.departamente?.departamente ?? []).filter { $0.oameni != nil }
            let n = e.sina.count + fara.count
            if n > 0 {
                Rectangle().fill(linie).frame(width: 2, height: 16)
                HStack(alignment: .top, spacing: 0) {
                    ForEach(0..<n, id: \.self) { i in
                        VStack(spacing: 0) {
                            // șina: fiecare coloană își desenează bucata, iar prima și ultima doar jumătate
                            HStack(spacing: 0) {
                                Rectangle().fill(i == 0 ? .clear : linie).frame(height: 2)
                                Rectangle().fill(i == n - 1 ? .clear : linie).frame(height: 2)
                            }
                            Rectangle().fill(linie).frame(width: 2, height: 14)
                            Group {
                                if i < e.sina.count {
                                    let d = e.sina[i]
                                    DepartamentPanou(dep: d, culoare: C.departament(d.cheie), azi: store.aziText)
                                } else {
                                    let d = fara[i - e.sina.count]
                                    DepartamentOameniPanou(plan: d, culoare: C.departament(d.id))
                                }
                            }
                            .padding(.horizontal, 8)
                        }
                        .frame(maxWidth: .infinity, alignment: .top)
                    }
                }
            }
        }
    }

    private var alex: some View {
        VStack(spacing: 4) {
            Text("Alex").font(F.sora(34, 300)).foregroundStyle(C.text)
            Text("decide și aprobă").font(F.inter(16, 500)).foregroundStyle(C.muted)
        }
        .padding(.horizontal, 44).padding(.vertical, 14)
        .background(RoundedRectangle(cornerRadius: 22).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(C.portocaliu, lineWidth: 2))
        .shadow(color: .black.opacity(0.06), radius: 14, y: 4)
        .accessibilityElement(children: .combine)
    }

    private var punctat: some View {
        Rectangle().fill(.clear).frame(width: 44, height: 2)
            .overlay(Path { p in p.move(to: .init(x: 0, y: 1)); p.addLine(to: .init(x: 44, y: 1)) }
                .stroke(linie, style: StrokeStyle(lineWidth: 2, dash: [5, 5])))
    }

    /// Un grup de lângă Alex (Elena; sănătatea): titlul și cardurile, fără panou greu.
    private func grupLaterala(_ d: Departament) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(d.nume).font(F.inter(16, 650)).foregroundStyle(C.text)
                if d.privat { Text("sesiune separată, date private").font(F.inter(15)).foregroundStyle(C.muted) }
            }
            HStack(alignment: .top, spacing: 10) {
                ForEach(d.toti) { Card(agent: $0, azi: store.aziText).frame(width: 230) }
            }
        }
    }

    // MARK: - Subsol

    private func subsol(_ e: Echipa) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Din ECHIPA.md și team/<nume>/scorecard.md. O livrare = un rând în scorecard. „În liniște” = nicio livrare de peste \(Self.zileLiniste) zile.")
                .font(F.inter(15)).foregroundStyle(C.muted)
            ForEach(e.erori, id: \.self) { Text($0).font(F.inter(15, 600)).foregroundStyle(C.atentie) }
        }
        .padding(.horizontal, 14)
    }

    private func zile(_ a: AgentEchipa) -> Int { Card.zile(a.ultima, azi: store.aziText) }
}

/// Un departament de pe șină: o bandă de culoare sus, șeful (dacă are) și membrii.
struct DepartamentPanou: View {
    @Environment(Nav.self) private var nav
    var dep: Departament
    var culoare: Color
    var azi: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Numele duce la fața „Departamentele” (obiectivul, planul, ce urmează).
            Button { nav.echipa = .departamente } label: {
                HStack(spacing: 4) {
                    Text(dep.nume).font(F.inter(16, 650)).foregroundStyle(C.text)
                    Image(systemName: "chevron.right").font(.system(size: 11, weight: .semibold)).foregroundStyle(C.muted)
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .padding(.leading, 4)
            .help("Planul și ce urmează pentru \(dep.nume)")
            .accessibilityHint("Deschide departamentele")
            if let sef = dep.sef {
                Card(agent: sef, azi: azi, accent: culoare)
                VStack(spacing: 8) { ForEach(dep.membri) { Card(agent: $0, azi: azi) } }
                    .padding(.leading, 8)
                    .overlay(alignment: .leading) { Rectangle().fill(culoare.opacity(0.5)).frame(width: 2) }
                    .padding(.leading, 6)
            } else {
                ForEach(dep.membri) { Card(agent: $0, azi: azi) }
            }
        }
        .padding(10).padding(.top, 4)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 22).fill(culoare.opacity(0.07)))
        .overlay(alignment: .top) {
            UnevenRoundedRectangle(topLeadingRadius: 22, topTrailingRadius: 22).fill(culoare).frame(height: 5)
        }
        .clipShape(RoundedRectangle(cornerRadius: 22))
        .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(C.linie))
    }
}

/// Un departament fără agenți (The Wise): oamenii scriși în departamente.json („Alex și Andreea, co-fondatori”),
/// fără șef și fără fișă, apoi agenții care ajută, ca sprijin (fără chenar).
struct DepartamentOameniPanou: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var plan: DepartamentPlan
    var culoare: Color

    var body: some View {
        let nume = plan.nume ?? plan.id
        let ajuta = (plan.ajuta ?? []).compactMap { s in store.echipa.toti.first { $0.id == s } }
        VStack(alignment: .leading, spacing: 8) {
            Button { nav.echipa = .departamente } label: {
                HStack(spacing: 4) {
                    Text(nume).font(F.inter(16, 650)).foregroundStyle(C.text)
                    Image(systemName: "chevron.right").font(.system(size: 11, weight: .semibold)).foregroundStyle(C.muted)
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .padding(.leading, 4)
            .help("Planul și ce urmează pentru \(nume)")
            .accessibilityHint("Deschide departamentele")
            VStack(alignment: .leading, spacing: 2) {
                Text(plan.oameni ?? "").font(F.sora(19, 400)).foregroundStyle(C.text)
                if let r = plan.oameni_rol { Text(r).font(F.inter(15, 500)).foregroundStyle(C.muted) }
            }
            .padding(.horizontal, 14).padding(.vertical, 9)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 16).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(C.linie))
            .accessibilityElement(children: .combine)
            if !ajuta.isEmpty {
                Flux(spatiu: 6) {
                    Text("ajută").font(F.inter(14)).foregroundStyle(C.muted).padding(.vertical, 6)
                    ForEach(ajuta) { a in OmCapsula(agent: a, sef: false, culoare: culoare, ajutor: true) }
                }
                .padding(.leading, 4)
            }
        }
        .padding(10).padding(.top, 4)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 22).fill(culoare.opacity(0.07)))
        .overlay(alignment: .top) {
            UnevenRoundedRectangle(topLeadingRadius: 22, topTrailingRadius: 22).fill(culoare).frame(height: 5)
        }
        .clipShape(RoundedRectangle(cornerRadius: 22))
        .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(C.linie))
    }
}

/// Cardul unui agent: numele, rolul, livrările (cifra mare) și ultima livrare.
struct Card: View {
    @Environment(Nav.self) private var nav
    var agent: AgentEchipa
    var azi: String
    var accent: Color? = nil
    var mare = false

    static func zile(_ d: String?, azi: String) -> Int {
        guard let d, let a = Store.fmt.date(from: d), let b = Store.fmt.date(from: azi) else { return Int.max }
        return Calendar(identifier: .gregorian).dateComponents([.day], from: a, to: b).day ?? 0
    }

    var body: some View {
        // Click (sau Enter, cu focus) deschide fișa agentului.
        Button { nav.fisa = agent.id; nav.vedere = nil } label: { continut }
            .buttonStyle(.plain)
            .accessibilityHint("Deschide fișa lui \(agent.nume)")
    }

    private var continut: some View {
        let z = Card.zile(agent.ultima, azi: azi)
        let liniste = z > EchipaContinut.zileLiniste
        return VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .top, spacing: 8) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(agent.nume).font(F.sora(mare ? 22 : 19, 400)).foregroundStyle(C.text)
                    Text(rol).font(F.inter(15, 500)).foregroundStyle(C.muted)
                        .lineLimit(1).minimumScaleFactor(0.85)
                }
                Spacer(minLength: 4)
                VStack(alignment: .trailing, spacing: 0) {
                    Text("\(agent.livrari)").font(F.sora(mare ? 30 : 26, 300)).monospacedDigit().foregroundStyle(C.text)
                    Text(agent.livrari == 1 ? "livrare" : "livrări").font(F.inter(12, 500)).foregroundStyle(C.muted)
                }
                .fixedSize()
            }
            Text(ultima(z, liniste: liniste))
                .font(F.inter(14, liniste ? 600 : 400))
                .foregroundStyle(liniste ? C.atentie : C.muted)
                .lineLimit(1).truncationMode(.tail)
        }
        .padding(.horizontal, 14).padding(.vertical, 9)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 16).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(accent ?? C.linie, lineWidth: accent == nil ? 1 : 1.8))
        .contentShape(RoundedRectangle(cornerRadius: 16))
        .help([agent.scop, agent.descriere].filter { !$0.isEmpty }.joined(separator: "\n\n"))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(agent.nume), \(rol). \(agent.livrari) livrări. \(ultima(z, liniste: liniste))")
    }

    private var rol: String {
        [agent.rol, agent.statusVizibil?.lowercased()].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · ")
    }

    /// „Azi: Destinație…”, „04.12: …”, „În liniște de 19 zile (15.11)”. În sesiunile private, doar data.
    private func ultima(_ z: Int, liniste: Bool) -> String {
        guard let u = agent.ultima else { return "Nicio livrare încă" }
        if liniste { return "În liniște de \(z) zile (\(Zile.scurt(u)))" }
        let cand = z == 0 ? "Azi" : z == 1 ? "Ieri" : Zile.scurt(u)
        guard !agent.privat, let s = agent.ultimaSarcina, !s.isEmpty else { return "Ultima livrare: \(z < 2 ? cand.lowercased() : cand)" }
        return "\(cand): \(s)"
    }
}

/// Antetul ambelor fețe ale ecranului Echipa: eticheta zilei și comutatorul sus, titlul și cifrele dedesubt.
struct AntetEchipa<Cifre: View>: View {
    @Environment(Store.self) private var store
    var titlu: String
    @ViewBuilder var cifre: () -> Cifre

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .center) {
                Lab(text: "Echipa · \(Zile.ziua(store.aziText))")
                Spacer()
                SchimbatorEchipa()
            }
            HStack(alignment: .bottom) {
                Text(titlu).font(F.sora(46, 300)).foregroundStyle(C.text)
                Spacer()
                HStack(alignment: .bottom, spacing: 40) { cifre() }
            }
        }
        .padding(.horizontal, 14)
    }
}

struct StatEchipa: View {
    var n: Int
    var eticheta: String
    var culoare: Color = C.text
    var body: some View {
        VStack(spacing: 0) {
            Text("\(n)").font(F.sora(48, 250)).monospacedDigit().foregroundStyle(culoare)
            Text(eticheta).font(F.inter(16)).foregroundStyle(C.muted)
        }
        .accessibilityElement(children: .combine)
    }
}

/// „Oamenii” / „Departamentele”, în stilul comutatorului din bara ferestrei.
struct SchimbatorEchipa: View {
    @Environment(Nav.self) private var nav
    var body: some View {
        HStack(spacing: 2) {
            buton("Oamenii", .oameni)
            buton("Departamentele", .departamente)
        }
        .padding(4)
        .background(Capsule().fill(C.text.opacity(0.05)))
    }

    private func buton(_ t: String, _ v: VedereEchipa) -> some View {
        let on = nav.echipa == v
        return Button { nav.echipa = v } label: {
            Text(t)
                .font(F.inter(16, on ? 600 : 450))
                .foregroundStyle(C.text)
                .padding(.horizontal, 18).padding(.vertical, 7)
                .background { if on { Capsule().fill(.white).shadow(color: .black.opacity(0.10), radius: 4, y: 1) } }
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}
