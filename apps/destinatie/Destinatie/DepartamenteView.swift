import SwiftUI

/// Tabul „Departamente” (D-152; specificația Ioanei: team/ioana/documente/destinatie-departamente-v2.md).
/// Un singur departament pe ecran, citit ca o pagină: obiectivul e cel mai mare text, principiile de lucru vin imediat sub el,
/// iar planul și oamenii se deschid la cerere. Lista din stânga stă pe loc; ↑ ↓ trece prin departamente, → / ← deschide / închide planul.
/// Datele: departamente.json (obiectivul, principiile, planul pe luni), ECHIPA.md (numele, oamenii, șeful),
/// pașii din luni/*.json și taskuri/ (Store.actionPlan, Store.departament). Regulile din afara ecranului: Departamente.swift.
struct DepartamenteView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let acoperit = nav.fisa != nil || nav.facute != nil
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                DepartamenteContinut(marime: g.size)
                    .blur(radius: acoperit ? 6 : 0)
                    .allowsHitTesting(!acoperit)
                    .accessibilityHidden(acoperit)
                // Panoul „Făcute” (și listele de pe board) și fișa unui om stau peste pagină.
                FacuteStrat(marime: g.size)
                FisaStrat(marime: g.size)
            }
        }
        .background {
            // Tastele doar cu pagina liberă: în panoul „Făcute”, ← → sunt ale lunilor.
            if !acoperit {
                Group {
                    Button("") { muta(-1) }.keyboardShortcut(.upArrow, modifiers: [])
                    Button("") { muta(1) }.keyboardShortcut(.downArrow, modifiers: [])
                    Button("") { plan(true) }.keyboardShortcut(.rightArrow, modifiers: [])
                    Button("") { plan(false) }.keyboardShortcut(.leftArrow, modifiers: [])
                }
                .opacity(0).accessibilityHidden(true)
            }
        }
    }

    private func muta(_ pas: Int) { nav.departament = store.departamentVecin(nav.departament, pas) }
    private func plan(_ deschis: Bool) {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { nav.planDeschis = deschis }
    }
}

/// Lista și pagina, separate de straturi ca să le poată desena și captura fără ecran. `marime` = zona ecranului, sub bara de sus.
struct DepartamenteContinut: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var marime: CGSize
    /// Action planurile desfăcute („încă N ›”), pe departament.
    @State private var desfacute: Set<String> = []

    static let latimeLista: CGFloat = 256
    /// Peste lățimea maximă de 1440 (cu tot cu margini), conținutul stă centrat.
    private var margine: CGFloat { 40 + max(0, (marime.width - 1440) / 2) }

    var body: some View {
        if let ales = store.departamentDeschis(nav.departament) {
            let latime = marime.width - 2 * margine - Self.latimeLista - 24
            HStack(alignment: .top, spacing: 12) {
                // lista se derulează separat, numai când e mai înaltă decât fereastra
                ViewThatFits(in: .vertical) {
                    lista(ales).padding(.top, 22).padding(.bottom, 24)
                    Defilare { lista(ales).padding(.top, 22).padding(.bottom, 24) }
                }
                .frame(width: Self.latimeLista)
                ZStack(alignment: .topLeading) {      // cât se schimbă departamentul, pagina veche și cea nouă stau una peste alta
                    ScrollViewReader { p in
                        Defilare {
                            // 12 din cei 24 pt dintre listă și pagină stau înăuntrul derulării, ca umbra cardului să nu se taie
                            DepartamentPagina(d: ales, latime: latime, desfacute: $desfacute)
                                .frame(width: latime)
                                .padding(.leading, 12).padding(.trailing, margine)
                                .padding(.top, 22).padding(.bottom, 24)
                        }
                        .onChange(of: nav.planDeschis) { _, deschis in
                            guard deschis else { return }
                            DispatchQueue.main.async {     // după așezarea cardului crescut
                                withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { p.scrollTo(DepartamentPagina.idPlan, anchor: .top) }
                            }
                        }
                    }
                    .id(ales.id)      // alt departament: pagina revine sus
                    .transition(.opacity)
                }
            }
            .padding(.leading, margine)
            .animation(reduceMotion ? nil : .easeInOut(duration: 0.15), value: ales.id)
            .frame(width: marime.width, height: marime.height, alignment: .topLeading)
        } else {
            VStack(alignment: .leading, spacing: 16) {
                Text(store.departamente == nil
                     ? "Departamentele apar aici când există departamente.json în folderul de date."
                     : "departamente.json nu are încă niciun departament.")
                    .font(F.sora(30)).foregroundStyle(C.text)
                EroriDepartamente()
            }
            .padding(.horizontal, margine).padding(.top, 40)
            .frame(width: marime.width, height: marime.height, alignment: .topLeading)
        }
    }

    private func lista(_ ales: DepartamentPlan) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            grupa("Departamente", store.departamenteSimple, ales: ales, prima: true)
            grupa("Business-uri", store.businessuri, ales: ales, prima: store.departamenteSimple.isEmpty)
        }
    }

    /// Antetul (28 pt sub rândul de dinainte, 10 pt până la primul rând) și rândurile; o grupă goală nu apare deloc.
    @ViewBuilder private func grupa(_ titlu: String, _ l: [DepartamentPlan], ales: DepartamentPlan, prima: Bool) -> some View {
        if !l.isEmpty {
            Lab(text: titlu, marime: 14).accessibilityAddTraits(.isHeader)
                .padding(.horizontal, 14).padding(.top, prima ? 0 : 24).padding(.bottom, 6)
            ForEach(l) { d in
                RandDepartament(nume: store.numeDepartament(d), culoare: C.departament(d.id), ales: d.id == ales.id) { nav.departament = d.id }
            }
        }
    }
}

/// Un rând din listă: semnul de culoare, numele; cel ales stă pe alb.
struct RandDepartament: View {
    var nume: String
    var culoare: Color
    var ales: Bool
    var act: () -> Void
    @State private var hover = false

    var body: some View {
        let rr = RoundedRectangle(cornerRadius: 14)
        Button(action: act) {
            HStack(spacing: 12) {
                RoundedRectangle(cornerRadius: 2).fill(culoare).frame(width: 4, height: 22)
                Text(nume).font(F.inter(17, ales ? 600 : 500)).foregroundStyle(C.text).lineLimit(1)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 14).frame(height: 48)
            .background {
                if ales { rr.fill(.white).shadow(color: .black.opacity(0.04), radius: 10, y: 3) }
                else if hover { rr.fill(.white.opacity(0.5)) }
            }
            .overlay { if ales { rr.strokeBorder(C.linie) } }
            .contentShape(rr)
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .help(nume)
        .accessibilityAddTraits(ales ? .isSelected : [])
    }
}

/// Eroarea de citire a fișierului, la vedere.
struct EroriDepartamente: View {
    @Environment(Store.self) private var store
    var body: some View {
        ForEach(store.erori.filter { $0.hasPrefix("departamente") }, id: \.self) {
            Text($0).font(F.inter(15, 600)).foregroundStyle(C.atentie)
        }
    }
}

/// Suprafața cardurilor de pe pagină: albă și plină, cu umbra pe formă (nu pe litere).
private struct CardAlb: ViewModifier {
    func body(content: Content) -> some View {
        let rr = RoundedRectangle(cornerRadius: 22)
        content
            .clipShape(rr)
            .background(rr.fill(.white).shadow(color: .black.opacity(0.04), radius: 10, y: 3))
            .overlay(rr.strokeBorder(C.linie))
    }
}

/// Pagina unui departament: cardul cu obiectivul și principiile, apoi „Planul și oamenii”, închis la pornire.
struct DepartamentPagina: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var d: DepartamentPlan
    var latime: CGFloat
    @Binding var desfacute: Set<String>

    static let idPlan = "planul-si-oamenii"
    /// De la 860 pt: obiectivul la 28 și planul pe două coloane.
    private var larga: Bool { latime >= 860 }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 0) {
                zonaObiectiv
                zonaPrincipii
            }
            .modifier(CardAlb())
            cardPlan.padding(.top, 16).id(Self.idPlan)
            EroriDepartamente().padding(.top, 14).padding(.horizontal, 14)
        }
    }

    // MARK: - Obiectivul

    private var zonaObiectiv: some View {
        let culoare = C.departament(d.id)
        let propus = d.confirmat == false && d.obiectiv != nil
        return VStack(alignment: .leading, spacing: 0) {
            Text(store.numeDepartament(d)).font(F.sora(22, 400)).foregroundStyle(C.text)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            HStack(spacing: 12) {
                Lab(text: "Obiectivul", marime: 14)
                if propus {
                    pastila("de confirmat cu tine", help: "E propunerea echipei. După ce o confirmi cu Tudor, semnul dispare.")
                }
            }
            .frame(minHeight: 22)      // la fel de înalt cu și fără pastilă
            .accessibilityHidden(true)
            .padding(.top, 18)
            Text((d.obiectiv ?? "Nedefinit încă.").cuCratimaLegata).font(F.sora(larga ? 28 : 24, 300)).foregroundStyle(d.obiectiv == nil ? C.muted : C.text)
                .lineSpacing(4).fixedSize(horizontal: false, vertical: true)
                .padding(.top, 8)
                .accessibilityLabel(propus ? "Obiectiv, de confirmat: \(d.obiectiv ?? "")" : "Obiectiv: \(d.obiectiv ?? "nedefinit")")
        }
        .padding(.horizontal, 32).padding(.top, 22).padding(.bottom, 26)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            ZStack(alignment: .top) {
                fundalDepartament
                Rectangle().fill(culoare).frame(height: 5)
            }
        }
    }

    /// Culoarea departamentului la 10 %: zona obiectivului și zonele cu categorie.
    private var fundalDepartament: Color { d.id == "the-wise" ? Color(hex: 0xFEF5F1) : C.departament(d.id).opacity(0.10) }

    private func pastila(_ t: String, help: String) -> some View {
        Text(t).font(F.inter(14, 600)).foregroundStyle(C.muted)
            .padding(.horizontal, 8).padding(.vertical, 2)
            .background(Capsule().fill(.white))
            .overlay(Capsule().strokeBorder(C.text.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4])))
            .help(help)
            .lineLimit(1).fixedSize()
    }

    // MARK: - Principiile

    /// O zonă pe categorie (pe culoare, lipită de obiectiv: „de ce”) și una albă pentru cele fără categorie („cum lucrăm”).
    /// Fără nicio categorie, rămâne doar zona albă.
    private var zonaPrincipii: some View {
        let gr = d.principii?.grupuri ?? []
        let zone = gr.isEmpty ? [GrupPrincipii(categorie: nil, principii: [])] : gr
        return VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(zone.enumerated()), id: \.offset) { i, g in
                // linia desparte două zone colorate; zona obiectivului, de deasupra primeia, e și ea colorată
                zona(g, prima: i == 0, linie: g.categorie != nil && (i == 0 || zone[i - 1].categorie != nil))
            }
        }
    }

    private func zona(_ g: GrupPrincipii, prima: Bool, linie: Bool) -> some View {
        let colorata = g.categorie != nil
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                if let c = g.categorie {
                    Lab(text: c, marime: 14).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
                } else {
                    Lab(text: "Principii de lucru", marime: 14).fixedSize().accessibilityAddTraits(.isHeader)
                    Text("ce știm deja că funcționează").font(F.inter(16)).foregroundStyle(C.muted).lineLimit(1)
                }
                Spacer(minLength: 0)
                if prima, d.principii?.lista.contains(where: \.areSursa) ?? false {
                    Button { nav.surse.toggle() } label: {
                        Text(nav.surse ? "Ascunde sursele" : "Arată sursele").font(F.inter(14, 550)).foregroundStyle(C.muted)
                            .fixedSize().frame(minHeight: 32).contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .help("De unde vine fiecare principiu și de când")
                }
            }
            .frame(minHeight: 32)
            if g.principii.isEmpty {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Încă niciun principiu scris.").font(F.sora(20, 400)).foregroundStyle(C.text)
                    Text("Spune-i lui Tudor ce funcționează deja și apare aici.").font(F.inter(17)).foregroundStyle(C.muted)
                }
                .padding(.vertical, 14)
                .accessibilityElement(children: .combine)
            }
            ForEach(Array(g.principii.enumerated()), id: \.offset) { i, x in
                if !colorata, i > 0 { Rectangle().fill(C.linie).frame(height: 1) }
                principiu(x.p, nr: x.nr, marime: g.marimeTitlu, inCategorie: colorata)
                    // primul paragraf fără număr de după unul numerotat: puțin mai jos, ca să nu pară continuarea lui
                    .padding(.top, i > 0 && x.nr == nil && g.principii[i - 1].nr != nil ? 8 : 0)
            }
        }
        .padding(.horizontal, 32).padding(.top, colorata ? 18 : 24).padding(.bottom, colorata ? 12 : 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background { if colorata { fundalDepartament } }
        .overlay(alignment: .top) { if linie { Rectangle().fill(C.linie).frame(height: 1) } }
    }

    /// Numărul e pentru vorbit („schimbă principiul 2”), nu un pas obligatoriu. Fără număr, coloana lui rămâne goală.
    private func principiu(_ p: Principiu, nr: Int?, marime: CGFloat, inCategorie: Bool) -> some View {
        let titlu = Text((p.titlu ?? "").cuCratimaLegata).font(F.sora(marime, inCategorie ? 300 : 400)).foregroundStyle(C.text).lineSpacing(inCategorie ? 2 : 0)
        let semn = pastila("propunere", help: "E propunerea echipei. După ce o confirmi cu Tudor, semnul dispare.")
        return HStack(alignment: .firstTextBaseline, spacing: 0) {
            Text(nr.map(String.init) ?? "").font(F.sora(26, 300)).foregroundStyle(C.pro).frame(width: 48, alignment: .leading)
            VStack(alignment: .leading, spacing: 0) {
                if p.ePropunere {
                    // pastila stă după titlu; când nu încape, trece dedesubt, iar titlul rămâne întreg
                    ViewThatFits(in: .horizontal) {
                        HStack(alignment: .center, spacing: 10) { titlu.fixedSize(); semn }
                        VStack(alignment: .leading, spacing: 4) { titlu.fixedSize(horizontal: false, vertical: true); semn }
                    }
                } else {
                    titlu.fixedSize(horizontal: false, vertical: true)
                }
                if let c = p.cum, !c.isEmpty {
                    Text(c.cuCratimaLegata).font(F.inter(17)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: 720, alignment: .leading).padding(.top, 2)
                }
                if let e = p.exemplu, !e.isEmpty {
                    Text("De exemplu: \(e)").font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: 720, alignment: .leading).padding(.top, 4)
                }
                if nav.surse, let s = p.sursaText(azi: store.aziText) {
                    Text(s).font(F.inter(14)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true).padding(.top, 4)
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, inCategorie ? 8 : 14)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(p.eticheta(nr))
        .accessibilityValue(p.sursaText(azi: store.aziText).map { "Sursa: \($0)" } ?? "")
    }

    // MARK: - Planul și oamenii

    private var cardPlan: some View {
        let deschis = nav.planDeschis
        let cifre = store.cifrePlan(d.id)
        return VStack(alignment: .leading, spacing: 0) {
            Button { withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { nav.planDeschis.toggle() } } label: {
                HStack(spacing: 12) {
                    Text("Planul și oamenii").font(F.inter(17, 600)).foregroundStyle(C.text)
                    Spacer(minLength: 0)
                    HStack(spacing: 0) {
                        ForEach(Array(cifre.bucati.enumerated()), id: \.offset) { i, b in
                            Text((i > 0 ? ", " : "")).foregroundStyle(C.muted)
                            Text(b.text).font(F.inter(16, b.intarziat ? 600 : 400)).foregroundStyle(b.intarziat ? C.stare(.late) : C.muted)
                        }
                    }
                    .font(F.inter(16)).lineLimit(1)
                    Image(systemName: "chevron.right").font(.system(size: 12, weight: .semibold)).foregroundStyle(C.muted)
                        .rotationEffect(.degrees(deschis ? 90 : 0))
                }
                .padding(.horizontal, 32).frame(height: 60).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Planul și oamenii, \(cifre.text)")
            .accessibilityValue(deschis ? "deschis" : "închis")
            if deschis {
                Group {
                    if larga {
                        HStack(alignment: .top, spacing: 32) {
                            coloanaPlan.frame(width: 380, alignment: .leading)
                            coloanaActiuni.frame(maxWidth: .infinity, alignment: .leading)
                        }
                    } else {
                        VStack(alignment: .leading, spacing: 20) { coloanaPlan; coloanaActiuni }
                    }
                }
                .padding(.horizontal, 32).padding(.top, 8).padding(.bottom, 28)
                .transition(.opacity)
            }
        }
        .modifier(CardAlb())
    }

    private var coloanaPlan: some View {
        VStack(alignment: .leading, spacing: 20) {
            bandaCine
            if let g = d.gata_inseamna {
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Lab(text: "Gata înseamnă", marime: 14)
                        Spacer()
                        if let t = termen { Text(Zile.scurt(t)).font(F.inter(14, 650)).foregroundStyle(C.muted) }
                    }
                    Text(g).font(F.inter(16)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                }
            }
            bandaLuna.padding(14).background(RoundedRectangle(cornerRadius: 14).fill(C.portocaliu.opacity(0.08)))
            bandaApoi
        }
    }

    private var coloanaActiuni: some View {
        VStack(alignment: .leading, spacing: 12) {
            bandaActiuni
            if d.id == "the-wise" { SubsolBoard(board: "WISE", store: store) }
        }
    }

    // MARK: Cine

    private var bandaCine: some View {
        let dep = store.echipa.departament(d.id)
        return VStack(alignment: .leading, spacing: 10) {
            if let o = d.oameni {
                // un business sau un departament fără agenți: oamenii lui, egali, fără șef și fără fișă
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
                    ForEach(ob, id: \.self) { o in Chip(id: store.obiectiv(o).eticheta, neutruFortat: true).help(store.obiectiv(o).titlu) }
                }
            }
        }
    }

    /// `termen` din date, altfel ultima zi a ultimei luni din plan.
    private var termen: String? {
        if let t = d.termen { return t }
        guard let l = d.plan?.map(\.luna).max(), let z = Store.fmt.date(from: l + "-01"),
              let ultima = Calendar(identifier: .gregorian).date(byAdding: DateComponents(month: 1, day: -1), to: z) else { return nil }
        return Store.fmt.string(from: ultima)
    }

    // MARK: Luna curentă

    private var bandaLuna: some View {
        let luna = store.lunaCurenta
        let r = d.plan?.first { $0.luna == luna }?.rezultat
        let pasi = store.pasiDepartament(d.id, luna: luna)
        let stari = pasi.map { store.stare($0) }
        let gata = stari.filter { $0 == .gata }.count
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Lab(text: Zile.luna(luna), marime: 14)
                Spacer()
                Text("acum").font(F.inter(14, 650)).foregroundStyle(Color(hex: 0x7A3A0C))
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

    // MARK: Apoi

    private var bandaApoi: some View {
        let urm = (d.plan ?? []).filter { $0.luna > store.lunaCurenta }.sorted { $0.luna < $1.luna }
        return VStack(alignment: .leading, spacing: 10) {
            Lab(text: "Apoi", marime: 14)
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

    // MARK: Action plan

    private var bandaActiuni: some View {
        let toti = store.actionPlan(d.id)
        let lung = toti.count > 8
        let deschis = desfacute.contains(d.id)
        let vazuti = lung && !deschis ? Array(toti.prefix(6)) : toti
        return VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 0) {
                Lab(text: "Action plan", marime: 14).fixedSize()
                Spacer(minLength: 6)
                Text(CifrePlan.pasi(toti.count)).font(F.inter(14)).foregroundStyle(C.muted).fixedSize()
            }
            .padding(.bottom, 4)
            if toti.isEmpty {
                Text("Niciun pas deschis.").font(F.inter(16)).foregroundStyle(C.muted)
            }
            ForEach(Array(vazuti.enumerated()), id: \.element.pas.id) { i, x in
                if i > 0, lunaTermen(x.pas) != lunaTermen(vazuti[i - 1].pas) {
                    Lab(text: lunaTermen(x.pas).map { Zile.luna($0) } ?? "Fără termen", marime: 14).padding(.top, 8)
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

/// Tabelul cu coloane egale din Personal (ariile, „Ce îmi face bine”): celulele vin pe rânduri (benzi), `coloane` pe rând. Coloane egale; fiecare bandă
/// are înălțimea celei mai înalte celule, măsurată la lățimea coloanei; celulele se întind pe toată banda.
struct Tabel: Layout {
    var coloane: Int
    var spatiu: CGFloat = 12

    private func x(_ c: Int, _ w: CGFloat) -> CGFloat { CGFloat(c) * (w + spatiu) }

    private func masuri(_ latime: CGFloat, _ s: Subviews) -> (CGFloat, [CGFloat]) {
        let n = max(1, coloane)
        let w = max(0, (latime - spatiu * CGFloat(n - 1)) / CGFloat(n))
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
                // Pe o coloană îngustă rămâne doar cuvântul: luna e deja scrisă în capul benzii.
                ViewThatFits(in: .horizontal) {
                    Text("\(cuvantFacute(n)) în \(numeLuna)").fixedSize()
                    Text(cuvantFacute(n)).fixedSize()
                }
                .font(F.inter(16, 500)).foregroundStyle(C.text)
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

/// Panoul „Făcute” al unui departament (sau al unei arii din Personal): în dreapta, peste pagină, ca fișa agentului.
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
                            Text(x.pas.text).font(F.inter(15)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
                            Text([x.motiv == "inlocuit" ? "înlocuit" + (x.inlocuitDe.map { " de \($0)" } ?? "") : "renunțat",
                                  x.data.map { Zile.scurt($0) }].compactMap { $0 }.joined(separator: " · "))
                                .font(F.inter(14)).foregroundStyle(C.muted)
                        }
                    }
                    .help(x.nota ?? "")
                    .accessibilityElement(children: .combine)
                }
            }
        }
    }
}

/// O celulă dintr-o coloană (o arie din Personal): banda de culoare sus, fundalul „acum”, marginea.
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
