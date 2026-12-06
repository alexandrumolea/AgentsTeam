import SwiftUI

/// Ecranul Echipa, fața „Departamentele” (specificația Ioanei: team/ioana/documente/destinatie-departamente-v1.md).
/// Aceleași coloane ca șina din organigramă, cu aceleași culori, citite de sus în jos:
/// cine, obiectivul, luna curentă, lunile următoare, ce urmează (action planul).
/// Datele: departamente.json (obiectivul și planul pe luni), ECHIPA.md (numele, oamenii, șeful),
/// pașii din luni/*.json și taskuri/ (Store.actionPlan, Store.departament).
struct DepartamenteContinut: View {
    @Environment(Store.self) private var store

    var body: some View {
        let deps = store.departamente?.departamente ?? []
        VStack(alignment: .leading, spacing: 0) {
            antet(deps)
            if deps.isEmpty {
                Text(store.departamente == nil
                     ? "Departamentele apar aici când există departamente.json în folderul de date."
                     : "departamente.json nu are încă niciun departament.")
                    .font(F.sora(30)).foregroundStyle(C.text)
                    .padding(.horizontal, 14).padding(.top, 40)
            } else {
                GrilaDepartamente(deps: deps).padding(.top, 22)
            }
            subsol.padding(.top, 18)
        }
        .padding(.horizontal, 40).padding(.top, 22).padding(.bottom, 24)
    }

    private func antet(_ deps: [DepartamentPlan]) -> some View {
        // pași deschiși unici, din toate departamentele (un pas stă într-un singur departament)
        let pasi = Dictionary(deps.flatMap { store.actionPlan($0.id) }.map { ($0.pas.id, $0.stare) }, uniquingKeysWith: { a, _ in a })
        let late = pasi.values.filter { $0 == .late }.count
        return AntetEchipa(titlu: "Ce urmează, pe departamente.") {
            StatEchipa(n: pasi.count, eticheta: "pași deschiși")
            StatEchipa(n: pasi.values.filter { $0 == .alex }.count, eticheta: "la tine")
            StatEchipa(n: late, eticheta: "întârziați", culoare: late > 0 ? C.stare(.late) : C.text)
            StatEchipa(n: deps.filter { $0.confirmat == false }.count, eticheta: "de confirmat")
        }
    }

    private var subsol: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Din departamente.json (obiectivul, planul pe luni) și ECHIPA.md (oamenii). Action planul = pașii deschiși ai oamenilor din departament, plus pașii tăi din „pasi_alex”.")
                .font(F.inter(15)).foregroundStyle(C.muted)
            SubsolBoard(board: "WISE", store: store)
            ForEach(store.erori.filter { $0.hasPrefix("departamente") }, id: \.self) {
                Text($0).font(F.inter(15, 600)).foregroundStyle(C.atentie)
            }
        }
        .padding(.horizontal, 14)
    }
}

/// Cele 5 benzi, aliniate între coloane: un `GridRow` pe bandă. Banda E (action planul) are lungimi diferite;
/// celulele scurte se întind până jos, deci coloanele arată egale (varianta acceptată în specificație).
struct GrilaDepartamente: View {
    @Environment(Store.self) private var store
    var deps: [DepartamentPlan]
    @State private var desfacute: Set<String> = []

    /// Cu 6 coloane (The Wise), titlurile scad puțin (specificația Ioanei, 9.1).
    private var mare: Bool { deps.count <= 5 }
    /// The Wise (un departament fără agenți) stă ultimul, cu 24 pt înainte: alt business, aceeași logică.
    private var despartiri: [Int: CGFloat] {
        Dictionary(uniqueKeysWithValues: deps.enumerated().filter { $0.offset > 0 && $0.element.oameni != nil }.map { ($0.offset, 12) })
    }

    var body: some View {
        // Coloanele nu coboară sub 200 pt: sub lățimea aceea, grila se derulează pe orizontală.
        let minim = CGFloat(deps.count) * 200 + CGFloat(max(0, deps.count - 1)) * 12 + despartiri.values.reduce(0, +)
        ViewThatFits(in: .horizontal) {
            grila.frame(minWidth: minim)
            ScrollView(.horizontal, showsIndicators: true) { grila.frame(width: minim).padding(.bottom, 12) }
        }
    }

    private var grila: some View {
        // Un `Layout` propriu, nu `Grid`: coloanele au lățimi egale, iar fiecare bandă ia înălțimea celei mai
        // înalte celule, măsurată la lățimea coloanei (Grid măsura textul la alte lățimi și lungea benzile).
        Tabel(coloane: deps.count, spatiu: 12, despartiri: despartiri) {
            ForEach(deps) { d in celula(d, sus: true) { bandaCine(d) } }
            ForEach(deps) { d in celula(d) { bandaObiectiv(d) } }
            ForEach(deps) { d in celula(d, acum: true) { bandaLuna(d) } }
            ForEach(deps) { d in celula(d) { bandaApoi(d) } }
            ForEach(deps) { d in celula(d, jos: true) { bandaActiuni(d) } }
        }
        .compositingGroup()
        .shadow(color: .black.opacity(0.04), radius: 10, y: 3)
    }

    // MARK: - Celula

    private func nume(_ d: DepartamentPlan) -> String { store.echipa.departament(d.id)?.nume ?? d.nume ?? d.id }

    private func celula<V: View>(_ d: DepartamentPlan, sus: Bool = false, jos: Bool = false, acum: Bool = false,
                                 @ViewBuilder _ c: () -> V) -> some View {
        CelulaColoana(culoare: C.departament(d.id), antet: d.id == "the-wise" ? Color(hex: 0xFEF5F1) : nil,
                      sus: sus, jos: jos, acum: acum, eticheta: nume(d), continut: c())
    }

    // MARK: - A. Cine

    private func bandaCine(_ d: DepartamentPlan) -> some View {
        let dep = store.echipa.departament(d.id)
        return VStack(alignment: .leading, spacing: 10) {
            Text(nume(d)).font(F.sora(mare ? 22 : 20, 400)).foregroundStyle(C.text).lineLimit(2).fixedSize(horizontal: false, vertical: true)
            if let o = d.oameni {
                // un departament fără agenți (The Wise): co-fondatorii, egali, fără șef și fără fișă
                VStack(alignment: .leading, spacing: 2) {
                    Text(o).font(F.inter(17, 600)).foregroundStyle(C.text)
                    if let r = d.oameni_rol { Text(r).font(F.inter(14)).foregroundStyle(C.muted) }
                }
                .accessibilityElement(children: .combine)
                let ajuta = (d.ajuta ?? []).compactMap { s in store.echipa.toti.first { $0.id == s } }
                if !ajuta.isEmpty {
                    Flux(spatiu: 6) {
                        Text("ajută").font(F.inter(14)).foregroundStyle(C.muted).padding(.vertical, 6)
                        ForEach(ajuta) { a in OmCapsula(agent: a, sef: false, culoare: C.departament(d.id), ajutor: true) }
                    }
                }
            } else if let dep, !dep.toti.isEmpty {
                Flux(spatiu: 6) {
                    ForEach(dep.toti) { a in OmCapsula(agent: a, sef: a.id == dep.sef?.id, culoare: C.departament(d.id)) }
                }
            }
            let arii = d.arii ?? [], ob = d.obiective ?? []
            if !arii.isEmpty || !ob.isEmpty {
                Flux(spatiu: 6) {
                    ForEach(arii, id: \.self) { a in Chip(id: a).help(store.arie(a)?.titlu ?? a) }
                    ForEach(ob, id: \.self) { o in Chip(id: o).help(store.echipa.obiective[o] ?? o) }
                }
            }
        }
    }

    // MARK: - B. Obiectivul

    private func bandaObiectiv(_ d: DepartamentPlan) -> some View {
        let deConfirmat = d.confirmat == false
        return VStack(alignment: .leading, spacing: 0) {
            // Pastila încape lângă etichetă; pe o coloană îngustă trece dedesubt.
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .center) { Lab(text: "Obiectivul").fixedSize(); Spacer(minLength: 6); pastila(deConfirmat) }
                VStack(alignment: .leading, spacing: 6) { Lab(text: "Obiectivul").fixedSize(); pastila(deConfirmat) }
            }
            .padding(.bottom, 10)
            VStack(alignment: .leading, spacing: 12) {
                Text(d.obiectiv ?? "Nedefinit încă.").font(F.sora(mare ? 19 : 18, 350)).foregroundStyle(d.obiectiv == nil ? C.muted : C.text)
                    .lineSpacing(2).fixedSize(horizontal: false, vertical: true)
                    .accessibilityLabel(deConfirmat ? "Obiectiv, de confirmat: \(d.obiectiv ?? "")" : "Obiectiv: \(d.obiectiv ?? "nedefinit")")
                if let g = d.gata_inseamna {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Lab(text: "Gata înseamnă")
                            Spacer()
                            if let t = termen(d) { Text(Zile.scurt(t)).font(F.inter(14, 650)).foregroundStyle(C.muted) }
                        }
                        Text(g).font(F.inter(16)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
            .padding(deConfirmat ? 8 : 0)
            .overlay {
                if deConfirmat {
                    RoundedRectangle(cornerRadius: 14).strokeBorder(C.text.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4]))
                }
            }
            .padding(deConfirmat ? -8 : 0)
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

    /// `termen` din date, altfel ultima zi a ultimei luni din plan.
    private func termen(_ d: DepartamentPlan) -> String? {
        if let t = d.termen { return t }
        guard let l = d.plan?.map(\.luna).max(), let z = Store.fmt.date(from: l + "-01"),
              let ultima = Calendar(identifier: .gregorian).date(byAdding: DateComponents(month: 1, day: -1), to: z) else { return nil }
        return Store.fmt.string(from: ultima)
    }

    // MARK: - C. Luna curentă

    private func bandaLuna(_ d: DepartamentPlan) -> some View {
        let luna = store.lunaCurenta
        let r = d.plan?.first { $0.luna == luna }?.rezultat
        let pasi = store.pasiDepartament(d.id, luna: luna)
        let stari = pasi.map { store.stare($0) }
        let gata = stari.filter { $0 == .gata }.count
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Lab(text: Zile.luna(luna))
                Spacer()
                Text("acum").font(F.inter(13, 650)).foregroundStyle(Color(hex: 0x7A3A0C))
                    .padding(.horizontal, 8).padding(.vertical, 2)
                    .background(Capsule().fill(C.portocaliu.opacity(0.18)))
            }
            if let r {
                Text(r).font(F.inter(17, 500)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
            } else {
                Text("Nimic planificat încă.").font(F.inter(16)).foregroundStyle(C.muted)
            }
            if !pasi.isEmpty {
                BaraStari(stari: stari, umplere: 1, inaltime: 6).padding(.top, 2)
                    .help("\(gata) din \(pasi.count) \(pasi.count == 1 ? "pas planificat" : "pași planificați") în \(Zile.luniLungi[(Int(luna.suffix(2)) ?? 1) - 1]) \(gata == 1 ? "e gata" : "sunt gata")")
            } else if r != nil {
                Text("Rezultatul lunii nu are încă pași.").font(F.inter(15)).foregroundStyle(C.muted)
            }
            RandFacute(dep: d.id, luna: luna)
        }
    }

    // MARK: - D. Apoi

    private func bandaApoi(_ d: DepartamentPlan) -> some View {
        let urm = (d.plan ?? []).filter { $0.luna > store.lunaCurenta }.sorted { $0.luna < $1.luna }
        return VStack(alignment: .leading, spacing: 10) {
            Lab(text: "Apoi")
            if urm.isEmpty {
                Text("Ultima lună din plan.").font(F.inter(16)).foregroundStyle(C.muted)
            }
            ForEach(Array(urm.enumerated()), id: \.element.luna) { i, p in
                if i > 0 { Rectangle().fill(C.linie).frame(height: 1) }
                VStack(alignment: .leading, spacing: 3) {
                    Text(Zile.luna(p.luna)).font(F.inter(14, 650)).foregroundStyle(C.muted)
                    Text(p.rezultat ?? "Nimic planificat încă.").font(F.inter(16)).foregroundStyle(p.rezultat == nil ? C.muted : C.text)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
    }

    // MARK: - E. Action plan

    private func bandaActiuni(_ d: DepartamentPlan) -> some View {
        let toti = store.actionPlan(d.id)
        let lung = toti.count > 8
        let deschis = desfacute.contains(d.id)
        let vazuti = lung && !deschis ? Array(toti.prefix(6)) : toti
        return VStack(alignment: .leading, spacing: 6) {
            HStack {
                Lab(text: "Action plan")
                Spacer()
                Text(toti.count == 1 ? "1 pas" : "\(toti.count) pași").font(F.inter(14)).foregroundStyle(C.muted)
            }
            .padding(.bottom, 4)
            if toti.isEmpty {
                Text("Niciun pas deschis.").font(F.inter(16)).foregroundStyle(C.muted)
            }
            ForEach(Array(vazuti.enumerated()), id: \.element.pas.id) { i, x in
                if i > 0, lunaTermen(x.pas) != lunaTermen(vazuti[i - 1].pas) {
                    Lab(text: lunaTermen(x.pas).map { Zile.luna($0) } ?? "Fără termen").padding(.top, 8)
                }
                CardPas(pas: x.pas, cuArie: true, stins: false)
            }
            if lung {
                Button {
                    withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) {
                        if deschis { desfacute.remove(d.id) } else { desfacute.insert(d.id) }
                    }
                } label: {
                    Text(deschis ? "mai puțini ‹" : "încă \(toti.count - 6) ›").font(F.inter(16, 550)).foregroundStyle(C.pro)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.top, 4)
            }
            RanduriBoard(dep: d.id).padding(.top, 10)
        }
    }

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private func lunaTermen(_ p: Pas) -> String? { p.termen.map { String($0.prefix(7)) } }
}

/// Marginea unei celule din coloană: stânga, dreapta și sus (sus = linia dintre benzi; la prima bandă, cu colțuri);
/// jos doar la ultima bandă, cu colțuri. Așa coloana arată ca un singur card.
struct MargineColoana: Shape {
    var sus: Bool
    var jos: Bool
    var r: CGFloat = 22

    func path(in rect: CGRect) -> Path {
        let b = rect.insetBy(dx: 0.5, dy: 0.5)
        var p = Path()
        let rs = sus ? r : 0, rj = jos ? r : 0
        p.move(to: CGPoint(x: b.minX, y: b.maxY - rj))
        p.addLine(to: CGPoint(x: b.minX, y: b.minY + rs))
        if sus { p.addArc(center: CGPoint(x: b.minX + rs, y: b.minY + rs), radius: rs, startAngle: .degrees(180), endAngle: .degrees(270), clockwise: false) }
        p.addLine(to: CGPoint(x: b.maxX - rs, y: b.minY))
        if sus { p.addArc(center: CGPoint(x: b.maxX - rs, y: b.minY + rs), radius: rs, startAngle: .degrees(270), endAngle: .degrees(0), clockwise: false) }
        p.addLine(to: CGPoint(x: b.maxX, y: b.maxY - rj))
        if jos {
            p.addArc(center: CGPoint(x: b.maxX - rj, y: b.maxY - rj), radius: rj, startAngle: .degrees(0), endAngle: .degrees(90), clockwise: false)
            p.addLine(to: CGPoint(x: b.minX + rj, y: b.maxY))
            p.addArc(center: CGPoint(x: b.minX + rj, y: b.maxY - rj), radius: rj, startAngle: .degrees(90), endAngle: .degrees(180), clockwise: false)
        }
        return p
    }
}

/// Un om din departament: capsulă-buton care deschide fișa. Șeful are chenarul în culoarea departamentului.
struct OmCapsula: View {
    @Environment(Nav.self) private var nav
    var agent: AgentEchipa
    var sef: Bool
    var culoare: Color
    /// Ajută departamentul, fără să fie membru (The Wise, Personal): fără chenar, pe fundal gri deschis.
    var ajutor = false
    @State private var hover = false

    var body: some View {
        Button { nav.fisa = agent.id; nav.vedere = nil } label: {
            Text(agent.nume).font(F.inter(16, 550)).foregroundStyle(C.text)
                .padding(.horizontal, 10).padding(.vertical, 5)
                .background(Capsule().fill(ajutor ? C.text.opacity(hover ? 0.08 : 0.04) : .white).overlay(Capsule().fill(C.text.opacity(hover && !ajutor ? 0.04 : 0))))
                .overlay { if !ajutor { Capsule().strokeBorder(sef ? culoare : C.linie, lineWidth: sef ? 1.8 : 1) } }
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .help(sef ? "Conduce departamentul" : ajutor ? "Ajută: \(agent.rol)" : agent.rol)
        .accessibilityLabel(sef ? "\(agent.nume), șeful departamentului" : agent.nume)
        .accessibilityHint("Deschide fișa lui \(agent.nume)")
    }
}

/// Tabelul departamentelor: celulele vin pe rânduri (benzi), `coloane` pe rând. Coloane egale; fiecare bandă
/// are înălțimea celei mai înalte celule, măsurată la lățimea coloanei; celulele se întind pe toată banda.
struct Tabel: Layout {
    var coloane: Int
    var spatiu: CGFloat = 12
    /// Spațiu în plus înaintea unei coloane (indexul ei): The Wise stă la 24 pt de celelalte.
    var despartiri: [Int: CGFloat] = [:]

    private func x(_ c: Int, _ w: CGFloat) -> CGFloat {
        CGFloat(c) * (w + spatiu) + despartiri.filter { $0.key <= c }.values.reduce(0, +)
    }

    private func masuri(_ latime: CGFloat, _ s: Subviews) -> (CGFloat, [CGFloat]) {
        let n = max(1, coloane)
        let w = max(0, (latime - spatiu * CGFloat(n - 1) - despartiri.values.reduce(0, +)) / CGFloat(n))
        var h: [CGFloat] = []
        for (i, v) in s.enumerated() {
            let r = i / n
            if r >= h.count { h.append(0) }
            h[r] = max(h[r], v.sizeThatFits(ProposedViewSize(width: w, height: nil)).height)
        }
        return (w, h)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let latime = proposal.width ?? 1360
        return CGSize(width: latime, height: masuri(latime, subviews).1.reduce(0, +))
    }

    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let (w, h) = masuri(b.width, subviews)
        let n = max(1, coloane)
        for (i, v) in subviews.enumerated() {
            let r = i / n, c = i % n
            let y = h.prefix(r).reduce(0, +)
            v.place(at: CGPoint(x: b.minX + x(c, w), y: b.minY + y), proposal: ProposedViewSize(width: w, height: h[r]))
        }
    }
}

/// Așază elementele pe rânduri, ca textul: cât încap pe lățime, apoi rândul următor.
struct Flux: Layout {
    var spatiu: CGFloat = 6

    private func randuri(_ latime: CGFloat, _ s: Subviews) -> [(CGPoint, CGSize)] {
        var x: CGFloat = 0, y: CGFloat = 0, h: CGFloat = 0
        return s.map { v in
            let d = v.sizeThatFits(.unspecified)
            if x > 0, x + d.width > latime { x = 0; y += h + spatiu; h = 0 }
            defer { x += d.width + spatiu; h = max(h, d.height) }
            return (CGPoint(x: x, y: y), d)
        }
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let r = randuri(proposal.width ?? .infinity, subviews)
        let w = r.map { $0.0.x + $0.1.width }.max() ?? 0
        let h = r.map { $0.0.y + $0.1.height }.max() ?? 0
        return CGSize(width: proposal.width.map { min($0, w) } ?? w, height: h)
    }

    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for (v, (p, d)) in zip(subviews, randuri(b.width, subviews)) {
            v.place(at: CGPoint(x: b.minX + p.x, y: b.minY + p.y), proposal: ProposedViewSize(d))
        }
    }
}

/// Cuvântul de după cifră, ca în „Făcute”: 1 „făcut”, 2–19 „făcute”, 20+ „de făcute”.
func cuvantFacute(_ n: Int) -> String { n == 1 ? "făcut" : n < 20 ? "făcute" : "de făcute" }

/// Rândul-buton din banda „Luna curentă”: bifa, cifra, „făcute în decembrie ›”. Deschide panoul „Făcute”.
struct RandFacute: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var dep: String
    var luna: String
    @State private var hover = false

    var body: some View {
        let toate = store.inchiseOricare(dep, luna: luna)
        let n = toate.filter { $0.motiv == "gata" }.count
        let numeLuna = Zile.luniLungi[(Int(luna.suffix(2)) ?? 1) - 1]
        let continut = HStack(alignment: .firstTextBaseline, spacing: 8) {
            if n > 0 {
                Bifa().alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center] + 5 }
                Text("\(n)").font(F.sora(24, 300)).foregroundStyle(C.pro)
                    .contentTransition(reduceMotion ? .identity : .numericText(value: Double(n)))
                Text("\(cuvantFacute(n)) în \(numeLuna)").font(F.inter(16, 500)).foregroundStyle(C.text)
            } else {
                Circle().strokeBorder(C.pro.opacity(0.45), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3]))
                    .frame(width: 18, height: 18)
                    .alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center] + 5 }
                Text("Încă nimic făcut luna asta").font(F.inter(16)).foregroundStyle(C.muted)
            }
            Spacer(minLength: 0)
            if !toate.isEmpty {
                Image(systemName: "chevron.right").font(.system(size: 12, weight: .semibold)).foregroundStyle(C.muted)
            }
        }
        .frame(minHeight: 44)
        .padding(.horizontal, 8)
        .background(RoundedRectangle(cornerRadius: 10).fill(C.pro.opacity(hover && !toate.isEmpty ? 0.06 : 0)))
        .padding(.horizontal, -8)
        .contentShape(Rectangle())

        if toate.isEmpty {
            continut
        } else {
            Button { nav.facute = FacuteDep(dep: dep, luna: luna) } label: { continut }
                .buttonStyle(.plain)
                .onHover { hover = $0 }
                .accessibilityLabel("\(n) \(cuvantFacute(n)) în \(numeLuna)")
                .accessibilityHint("Deschide lista")
        }
    }
}

/// Panoul „Făcute” al unui departament: în dreapta, peste fața „Departamentele”, ca fișa agentului.
struct FacuteStrat: View {
    @Environment(Nav.self) private var nav
    var marime: CGSize

    var body: some View {
        if nav.facute != nil {
            ZStack(alignment: .topTrailing) {
                C.bg.opacity(0.35)
                    .contentShape(Rectangle())
                    .onTapGesture { nav.facute = nil }
                    .accessibilityHidden(true)
                FacutePanou()
                    .frame(width: min(600, marime.width - 24), height: marime.height - 24)
                    .padding(12)
            }
            .frame(width: marime.width, height: marime.height)
        }
    }
}

struct FacutePanou: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.arataSensibil) private var arataSensibil
    @State private var altfel = false

    var body: some View {
        if let f = nav.facute {
            VStack(alignment: .leading, spacing: 0) {
                if f.mod == .facute {
                    let toate = store.inchiseOricare(f.dep, luna: f.luna)
                    let gata = toate.filter { $0.motiv == "gata" }
                    let alte = toate.filter { $0.motiv != "gata" }
                    antet(f, n: gata.count).padding(24)
                    Defilare {
                        VStack(alignment: .leading, spacing: 6) {
                            lista(f, gata)
                            if !alte.isEmpty { inchiseAltfel(alte).padding(.top, 18) }
                        }
                        .padding(.horizontal, 24).padding(.bottom, 24)
                        .id(f.luna)
                        .transition(.opacity)
                    }
                } else {
                    let carduri = store.externeLista(f.dep.hasPrefix("personal") ? "personal" : f.dep, stare: f.mod == .maiTarziu ? "mai târziu" : "în așteptare")
                    antetBoard(f, n: carduri.count).padding(24)
                    Defilare {
                        VStack(alignment: .leading, spacing: 6) {
                            ForEach(carduri) { p in CardPas(pas: p, cuArie: false, stins: false, stareFortata: .todo) }
                        }
                        .padding(.horizontal, 24).padding(.bottom, 24)
                    }
                }
            }
            .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: f.luna)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 26).fill(.white.opacity(0.95)))
            .overlay(RoundedRectangle(cornerRadius: 26).strokeBorder(C.text.opacity(0.12), lineWidth: 0.5))
            .clipShape(RoundedRectangle(cornerRadius: 26))
            .shadow(color: Color(red: 20 / 255, green: 16 / 255, blue: 50 / 255).opacity(0.35), radius: 40, y: 30)
            .contentShape(RoundedRectangle(cornerRadius: 26))
            .onChange(of: f.dep) { altfel = false }
            .background {
                // ← → schimbă luna, doar cât e deschis panoul „făcute”
                if f.mod == .facute {
                    Group {
                        Button("") { muta(f, -1) }.keyboardShortcut(.leftArrow, modifiers: [])
                        Button("") { muta(f, 1) }.keyboardShortcut(.rightArrow, modifiers: [])
                    }
                    .opacity(0).accessibilityHidden(true)
                }
            }
        }
    }

    /// Numele din antet: departamentul, sau aria din Personal.
    private func nume(_ dep: String) -> String {
        if dep.hasPrefix("personal:") {
            let a = String(dep.dropFirst(9))
            return store.departamente?.personal?.arii?.first { $0.id == a }?.titlu ?? (a == "ADMIN" ? "Administrativ" : a)
        }
        return store.echipa.departament(dep)?.nume ?? store.departamente?.departamente.first { $0.id == dep }?.nume ?? dep
    }
    private func culoare(_ dep: String) -> Color {
        dep.hasPrefix("personal:") ? (dep.hasSuffix("ADMIN") ? C.text.opacity(0.3) : C.per) : C.departament(dep)
    }
    /// P1 din Personal: lista se vede doar după „Arată” (D-111).
    private func ascuns(_ f: FacuteDep) -> Bool { f.dep == "personal:P1" && !nav.arataP1 }

    // MARK: - Luni

    private func luni(_ dep: String) -> [String] {
        let prima = store.departamente?.departamente.first { $0.id == dep }?.plan?.map(\.luna).min()
            ?? store.luni.keys.min() ?? store.lunaCurenta
        var l: [String] = []
        var x = min(prima, store.lunaCurenta)
        while x <= store.lunaCurenta, l.count < 60 {
            l.append(x)
            let a = Int(x.prefix(4)) ?? 0, m = Int(x.suffix(2)) ?? 1
            x = m == 12 ? String(format: "%04d-01", a + 1) : String(format: "%04d-%02d", a, m + 1)
        }
        return l
    }

    private func muta(_ f: FacuteDep, _ d: Int) {
        let l = luni(f.dep)
        guard let i = l.firstIndex(of: f.luna), l.indices.contains(i + d) else { return }
        nav.facute = FacuteDep(dep: f.dep, luna: l[i + d])
        altfel = false
    }

    // MARK: - Antet

    private func antet(_ f: FacuteDep, n: Int) -> some View {
        let l = luni(f.dep), i = l.firstIndex(of: f.luna) ?? 0
        let numeLuna = Zile.luniLungi[(Int(f.luna.suffix(2)) ?? 1) - 1]
        return VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Circle().fill(culoare(f.dep)).frame(width: 8, height: 8)
                Lab(text: nume(f.dep))
                Spacer()
                cerc("chevron.left", "Luna dinainte (←)", activ: i > 0) { muta(f, -1) }
                cerc("chevron.right", "Luna următoare (→)", activ: i < l.count - 1) { muta(f, 1) }
                cerc("xmark", "Închide (Esc)", punctat: true) { nav.facute = nil }
            }
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                Text("\(n)").font(F.sora(46, 300)).foregroundStyle(C.pro).monospacedDigit()
                    .contentTransition(reduceMotion ? .identity : .numericText(value: Double(n)))
                Text("\(cuvantFacute(n)) în \(numeLuna)").font(F.sora(28, 300)).foregroundStyle(C.text)
            }
            if store.luni[f.luna] != nil, !f.dep.hasPrefix("personal:") {
                let p = store.pasiDepartament(f.dep, luna: f.luna).count
                Text("din \(p) \(p == 1 ? "pas planificat" : "pași planificați") în \(numeLuna)").font(F.inter(16)).foregroundStyle(C.muted)
            }
        }
    }

    /// Antetul listelor de pe board („12 mai târziu”, „3 în așteptare”): fără luni.
    private func antetBoard(_ f: FacuteDep, n: Int) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Circle().fill(culoare(f.dep)).frame(width: 8, height: 8)
                Lab(text: nume(f.dep))
                Spacer()
                cerc("xmark", "Închide (Esc)", punctat: true) { nav.facute = nil }
            }
            Text("\(n) \(f.mod == .maiTarziu ? "mai târziu" : "în așteptare")").font(F.sora(34, 300)).foregroundStyle(C.text)
            Text(f.mod == .maiTarziu ? "Backlog-ul de pe board, în ordinea de acolo." : "Parcate pe board, în ordinea de acolo.")
                .font(F.inter(16)).foregroundStyle(C.muted)
        }
    }

    private func cerc(_ icon: String, _ eticheta: String, punctat: Bool = false, activ: Bool = true, _ act: @escaping () -> Void) -> some View {
        Button(action: act) {
            Image(systemName: icon).font(.system(size: 14, weight: .semibold)).foregroundStyle(C.text)
                .frame(width: 34, height: 34)
                .background(Circle().fill(.white))
                .overlay(Circle().strokeBorder(C.text.opacity(punctat ? 0.22 : 0.10), style: StrokeStyle(lineWidth: 1, dash: punctat ? [3, 3] : [])))
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .disabled(!activ)
        .opacity(activ ? 1 : 0.3)
        .help(eticheta)
        .accessibilityLabel(eticheta)
    }

    // MARK: - Lista

    @ViewBuilder
    private func lista(_ f: FacuteDep, _ gata: [Store.PasInchis]) -> some View {
        let sapt = store.luni[f.luna]?.saptamani ?? []
        if gata.isEmpty {
            HStack(spacing: 10) {
                Circle().strokeBorder(C.pro.opacity(0.45), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3])).frame(width: 18, height: 18)
                Text(f.luna == store.lunaCurenta ? "Încă nimic închis în \(Zile.luniLungi[(Int(f.luna.suffix(2)) ?? 1) - 1])."
                                                 : "Nimic închis în \(Zile.luniLungi[(Int(f.luna.suffix(2)) ?? 1) - 1]).")
                    .font(F.inter(17)).foregroundStyle(C.muted)
            }
        } else if ascuns(f) {
            Text("\(gata.count) \(cuvantFacute(gata.count)). Textele se văd după „Arată”, în coloana P1.")
                .font(F.inter(17)).foregroundStyle(C.muted)
        } else {
            // pe săptămânile lunii, în ordine; o lună fără fișier: o singură listă, fără titluri
            let grupe: [(String?, [Store.PasInchis])] = sapt.isEmpty ? [(nil, gata)]
                : sapt.compactMap { w in let g = gata.filter { $0.saptamana == w.id }; return g.isEmpty ? nil : (w.titlu, g) }
                    + [(nil, gata.filter { x in !sapt.contains { $0.id == x.saptamana } })].filter { !$0.1.isEmpty }
            ForEach(Array(grupe.enumerated()), id: \.offset) { i, g in
                if let t = g.0 { Lab(text: t).padding(.top, i == 0 ? 0 : 14) }
                ForEach(g.1) { x in
                    HStack(alignment: .center, spacing: 8) {
                        // în Personal, ce ai închis greșit se redeschide din aceeași căsuță
                        if f.dep.hasPrefix("personal:"), store.eAlMeu(x.pas) {
                            CasutaBifa(bifat: true, eticheta: "Redeschide") { try? store.bifaPersonal(x.pas, gata: false) }
                        }
                        CardFacut(pas: x.pas, stins: false, data: x.data, aproximativ: x.aproximativ,
                                  aproxText: sapt.first { $0.id == x.pas.saptamana }?.titlu)
                    }
                }
            }
        }
    }

    private func inchiseAltfel(_ alte: [Store.PasInchis]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Button { withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { altfel.toggle() } } label: {
                Text("\(alte.count) \(alte.count == 1 ? "închis" : "închise") altfel \(altfel ? "‹" : "›")")
                    .font(F.inter(16, 550)).foregroundStyle(C.muted).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            if altfel {
                ForEach(alte) { x in
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Image(systemName: x.motiv == "inlocuit" ? "arrow.turn.down.right" : "xmark")
                            .font(.system(size: 13)).foregroundStyle(C.muted)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(textPas(x.pas, arata: arataSensibil)).font(F.inter(15)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
                            Text([x.motiv == "inlocuit" ? "înlocuit" + (x.inlocuitDe.map { " de \($0)" } ?? "") : "renunțat",
                                  x.data.map { Zile.scurt($0) }].compactMap { $0 }.joined(separator: " · "))
                                .font(F.inter(14)).foregroundStyle(C.muted)
                        }
                    }
                    .help(x.pas.esteSensibil && !arataSensibil ? "" : x.nota ?? "")
                    .accessibilityElement(children: .combine)
                }
            }
        }
    }
}

/// O celulă dintr-o coloană (departament sau arie din Personal): banda de culoare sus, fundalul „acum”, marginea.
struct CelulaColoana<V: View>: View {
    var culoare: Color
    /// Fundalul antetului; implicit, culoarea coloanei 10 % peste alb.
    var antet: Color? = nil
    var sus = false
    var jos = false
    var acum = false
    var eticheta: String
    var continut: V

    var body: some View {
        let forma = UnevenRoundedRectangle(topLeadingRadius: sus ? 22 : 0, bottomLeadingRadius: jos ? 22 : 0,
                                           bottomTrailingRadius: jos ? 22 : 0, topTrailingRadius: sus ? 22 : 0)
        continut
            .padding(.horizontal, 16).padding(.vertical, 14)
            .padding(.top, sus ? 5 : 0)
            .frame(minWidth: 0, maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background {
                ZStack(alignment: .top) {
                    Color.white
                    if sus { antet ?? culoare.opacity(0.10) }
                    if acum { C.portocaliu.opacity(0.08) }
                    if sus { Rectangle().fill(culoare).frame(height: 5) }
                    if acum { Rectangle().fill(C.portocaliu).frame(height: 2) }
                }
                .clipShape(forma)
            }
            .overlay { MargineColoana(sus: sus, jos: jos).stroke(C.linie, lineWidth: 1) }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(eticheta)
    }
}

/// „12 mai târziu ›” și „3 în așteptare ›”: cardurile de pe board care nu sunt în action plan (doar dacă există).
struct RanduriBoard: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var dep: String

    var body: some View {
        let mt = store.externeLista(dep, stare: "mai târziu").count
        let ia = store.externeLista(dep, stare: "în așteptare").count
        if mt + ia > 0 {
            Flux(spatiu: 14) {
                if mt > 0 { buton("\(mt) mai târziu ›", .maiTarziu) }
                if ia > 0 { buton("\(ia) în așteptare ›", .inAsteptare) }
            }
        }
    }

    private func buton(_ t: String, _ m: FacuteDep.Mod) -> some View {
        Button { nav.facute = FacuteDep(dep: dep, luna: store.lunaCurenta, mod: m) } label: {
            Text(t).font(F.inter(16, 500)).foregroundStyle(C.muted).frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityHint("Deschide lista de pe board")
    }
}

/// „Board-ul WISE citit la 07:31”: ora instantaneului; după 24 de ore, în culoarea de atenție.
struct SubsolBoard: View {
    var board: String
    var store: Store

    var body: some View {
        if let t = store.importat(board: board) {
            let d = SubsolBoard.data(t)
            let vechi = d.map { Date().timeIntervalSince($0) > 24 * 3600 } ?? false
            let ora = d.map { SubsolBoard.ora($0, azi: store.aziText) } ?? t
            Text("Board-ul \(board) citit \(ora)" + (vechi ? ", acum mai bine de o zi" : ""))
                .font(F.inter(15, vechi ? 650 : 400)).foregroundStyle(vechi ? C.atentie : C.muted)
                .help("Board-ul e doar citit. Ședința de dimineață îl reimportă (importa-board.mjs).")
        }
    }

    static func data(_ s: String) -> Date? {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f.date(from: s)
    }
    /// „la 07:31” azi, altfel „pe 05.12, la 07:31”.
    static func ora(_ d: Date, azi: String) -> String {
        let f = DateFormatter()
        f.dateFormat = "HH:mm"
        let z = Store.fmt.string(from: d)
        return z == azi ? "la \(f.string(from: d))" : "pe \(Zile.scurt(z)), la \(f.string(from: d))"
    }
}

/// Căsuța pătrată din „Azi”: bifează sau redeschide un lucru personal.
struct CasutaBifa: View {
    var bifat: Bool
    var eticheta: String
    var act: () -> Void
    @State private var hover = false

    var body: some View {
        Button(action: act) {
            RoundedRectangle(cornerRadius: 5)
                .strokeBorder(bifat ? C.pro : C.text.opacity(hover ? 0.6 : 0.4), lineWidth: 1.5)
                .background(RoundedRectangle(cornerRadius: 5).fill(bifat ? C.pro : .white))
                .overlay { if bifat { Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(.white) } }
                .frame(width: 20, height: 20)
                .frame(width: 28, height: 32)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .help(eticheta)
        .accessibilityLabel(eticheta)
    }
}

extension EnvironmentValues {
    /// Ecranul Personal: textele pașilor sensibili se văd (D-111). În rest, apare „Pas de sănătate”.
    @Entry var arataSensibil = false
}

/// Textul unui pas, cu regula de discreție: în afara Personal, un pas sensibil apare „Pas de sănătate”.
func textPas(_ p: Pas, arata: Bool) -> String { p.esteSensibil && !arata ? "Pas de sănătate" : p.text }
