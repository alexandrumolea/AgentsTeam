import SwiftUI

/// Tabul Echipa: organigrama. Alex sus, Tudor sub el, departamentele pe o șină.
/// Fiecare card: rolul, câte livrări are în scorecard și ce a livrat ultima dată.
/// Datele vin din repo la fiecare schimbare (Echipa.swift).
struct EchipaView: View {
    @Environment(Nav.self) private var nav
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                ScrollView { EchipaContinut() }
                    .scrollContentBackground(.hidden)
                    .blur(radius: nav.fisa == nil ? 0 : 6)
                    .allowsHitTesting(nav.fisa == nil)
                    .accessibilityHidden(nav.fisa != nil)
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

            // Pe șină: departamentele din ECHIPA.md, apoi cele fără agenți, din departamente.json. După ele, pe același rând,
            // business-urile: fără șină și fără picior, pentru că nu sunt sub Tudor.
            let business = store.businessuri
            let pe = e.sina.filter { d in !business.contains { $0.id == d.cheie } }
            let fara = store.departamenteSimple.filter { $0.oameni != nil }
            let nd = pe.count + fara.count, n = nd + business.count
            if n > 0 {
                // șina, în lățimi de coloană: de la mijlocul primului departament la mijlocul ultimului, dar cel puțin până sub Tudor
                let capat = max(Double(nd) - 0.5, Double(n) / 2)
                Rectangle().fill(nd > 0 ? linie : .clear).frame(width: 2, height: 16)
                HStack(alignment: .top, spacing: 0) {
                    ForEach(0..<n, id: \.self) { i in
                        VStack(spacing: 0) {
                            // fiecare coloană își desenează bucata, pe jumătăți
                            HStack(spacing: 0) {
                                Rectangle().fill(nd > 0 && i > 0 && Double(i) + 0.5 <= capat ? linie : .clear).frame(height: 2)
                                Rectangle().fill(nd > 0 && Double(i) + 1 <= capat ? linie : .clear).frame(height: 2)
                            }
                            Rectangle().fill(i < nd ? linie : .clear).frame(width: 2, height: 14)
                            Group {
                                if i < pe.count {
                                    DepartamentPanou(dep: pe[i], culoare: C.departament(pe[i].cheie), azi: store.aziText)
                                } else {
                                    let d = i < nd ? fara[i - pe.count] : business[i - nd]
                                    // un business care are totuși agenți în ECHIPA.md își arată agenții
                                    if let cu = e.sina.first(where: { $0.cheie == d.id }) { DepartamentPanou(dep: cu, culoare: C.departament(d.id), azi: store.aziText) }
                                    else { DepartamentOameniPanou(plan: d, culoare: C.departament(d.id)) }
                                }
                            }
                            .overlay(alignment: .topLeading) {
                                // deasupra panoului, în locul șinei: nu îl coboară
                                if i == nd {
                                    Lab(text: "Business-uri", marime: 14).fixedSize().accessibilityAddTraits(.isHeader)
                                        .frame(height: 0, alignment: .bottom).offset(y: -8)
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
                if store.departamente?.departamente.contains(where: { $0.id == d.cheie }) ?? false { NumeDepartament(id: d.cheie, nume: d.nume) }
                else { Text(d.nume).font(F.inter(16, 650)).foregroundStyle(C.text) }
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

/// Numele unui departament din organigramă: click deschide tabul Departamente direct pe el.
struct NumeDepartament: View {
    @Environment(Nav.self) private var nav
    var id: String
    var nume: String

    var body: some View {
        Button { nav.departament = id; nav.ecran = .departamente } label: {
            HStack(spacing: 4) {
                Text(nume).font(F.inter(16, 650)).foregroundStyle(C.text)
                Image(systemName: "chevron.right").font(.system(size: 11, weight: .semibold)).foregroundStyle(C.muted)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help("Obiectivul, principiile și planul pentru \(nume)")
        .accessibilityHint("Deschide departamentul")
    }
}

/// Un departament de pe șină: o bandă de culoare sus, șeful (dacă are) și membrii.
struct DepartamentPanou: View {
    var dep: Departament
    var culoare: Color
    var azi: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            NumeDepartament(id: dep.cheie, nume: dep.nume).padding(.leading, 4)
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

/// Un business (The Wise) sau un departament fără agenți: oamenii scriși în departamente.json („Alex și Andreea, co-fondatori”),
/// fără șef și fără fișă, apoi agenții care ajută, ca sprijin (fără chenar).
struct DepartamentOameniPanou: View {
    @Environment(Store.self) private var store
    var plan: DepartamentPlan
    var culoare: Color

    var body: some View {
        let ajuta = (plan.ajuta ?? []).compactMap { s in store.echipa.toti.first { $0.id == s } }
        VStack(alignment: .leading, spacing: 8) {
            NumeDepartament(id: plan.id, nume: plan.nume ?? plan.id).padding(.leading, 4)
            if let o = plan.oameni {
                VStack(alignment: .leading, spacing: 2) {
                    Text(o).font(F.sora(19, 400)).foregroundStyle(C.text)
                    if let r = plan.oameni_rol { Text(r).font(F.inter(15, 500)).foregroundStyle(C.muted) }
                }
                .padding(.horizontal, 14).padding(.vertical, 9)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(RoundedRectangle(cornerRadius: 16).fill(.white))
                .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(C.linie))
                .accessibilityElement(children: .combine)
            }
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
            // numele nu se rupe niciodată: când nu încape lângă cifră (7 coloane, fereastră îngustă), cifra coboară lângă rol
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .top, spacing: 20) {
                    VStack(alignment: .leading, spacing: 2) {
                        numeText
                        rolText.frame(idealWidth: 0, maxWidth: .infinity, alignment: .leading)   // rolul se poate scurta, deci nu decide el
                    }
                    cifra
                }
                VStack(alignment: .leading, spacing: 2) {
                    numeText
                    HStack(alignment: .top, spacing: 8) { rolText; Spacer(minLength: 0); cifra }
                }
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

    private var numeText: some View { Text(agent.nume).font(F.sora(mare ? 22 : 19, 400)).foregroundStyle(C.text).lineLimit(1).fixedSize() }
    private var rolText: some View { Text(rol).font(F.inter(15, 500)).foregroundStyle(C.muted).lineLimit(1).minimumScaleFactor(0.85) }
    private var cifra: some View {
        VStack(alignment: .trailing, spacing: 0) {
            Text("\(agent.livrari)").font(F.sora(mare ? 30 : 26, 300)).monospacedDigit().foregroundStyle(C.text)
            Text(agent.livrari == 1 ? "livrare" : "livrări").font(F.inter(12, 500)).foregroundStyle(C.muted)
        }
        .fixedSize()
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

/// Antetul ecranului Echipa: eticheta zilei sus, titlul și cifrele dedesubt.
struct AntetEchipa<Cifre: View>: View {
    @Environment(Store.self) private var store
    var titlu: String
    @ViewBuilder var cifre: () -> Cifre

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Lab(text: "Echipa · \(Zile.ziua(store.aziText))")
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
