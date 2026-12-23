import SwiftUI
import AppKit

/// Cardul de pe masă (Ioana, secțiunea 3; câmpurile: Radu, secțiunea 3).
struct CardMasa: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var c: CardUnul
    var ceas: BaraUnul.Ceas
    var lat: CGFloat
    var inalt: CGFloat
    @Binding var detaliu: Bool
    var decide: Bool
    @Binding var textDecis: String
    @Binding var corectura: String?
    var salveazaDecis: () -> Void
    var sariDecis: () -> Void
    var anuleazaDecis: () -> Void = {}
    @FocusState private var campDecis: Bool
    var confirmaCorectura: () -> Void
    var actiune: (UnulContinut.Actiune, CardUnul) -> Void

    private var e: Element { c.e }
    private var culoareTip: Color { c.decizie ? C.portocaliu : c.tip == "de făcut" ? C.pro : C.text.opacity(0.25) }
    /// Fereastră joasă (cardul sub 470 pt): margini și titlu mai mici, texte pe mai puține rânduri. Textele nu au înălțime fixă,
    /// deci se scurtează cu „…” în loc să iasă din card (tot textul rămâne la ↑).
    private var strans: Bool { inalt < 470 }
    private var margine: CGFloat { strans ? 26 : 36 }

    var body: some View {
        HStack(spacing: 0) {
            banda
            HStack(alignment: .top, spacing: 28) {
                stanga.frame(maxWidth: .infinity, alignment: .topLeading)
                Rectangle().fill(C.linie).frame(width: 1)
                Group {
                    if ceas != .oprit { CeasUnul(c: c, ceas: ceas, inalt: inalt - 2 * margine) }
                    else { DeCeConteaza(c: c, strans: strans) }
                }
                .frame(width: (lat - 6 - 2 * margine - 29) * 0.42, alignment: .topLeading)
                .frame(maxHeight: .infinity, alignment: .top)
            }
            .padding(margine)
        }
        .frame(width: lat, height: inalt)
        .background(RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.97)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 32))
        .clipShape(RoundedRectangle(cornerRadius: 32))
        .overlay(RoundedRectangle(cornerRadius: 32).strokeBorder(.white.opacity(0.8)))
        .overlay { if decide { panouDecis } else if let m = corectura { panouCorectura(m) } }
        .shadow(color: C.pro.opacity(0.10), radius: 28, y: 12)
        .contentShape(RoundedRectangle(cornerRadius: 32))
        .popover(isPresented: $detaliu, arrowEdge: .top) {
            VStack(alignment: .leading, spacing: 0) { DetaliuElement(e: e, motive: c.motive); IstoricPas(id: e.id) }
        }
        .contextMenu {
            if ceas == .oprit { Button(c.decizie ? "Decid acum" : "Încep") { actiune(.incep, c) } }
            Button("Nu acum") { actiune(ceas == .oprit ? .nuAcum : .maiTarziu, c) }
            if ceas == .oprit, e.sursa == "destinatie" { Button("Renunț") { actiune(.renunt, c) } }
            Button(e.parteaMea ? "Am făcut partea mea" : "Marchează ca făcut") { actiune(.gata, c) }
            if c.nuSeMaiLeaga { Button("Îl păstrez") { actiune(.pastrez, c) } }
            Divider()
            if !e.esteSintetic && ceas == .oprit && e.sursa == "destinatie" { Button("+1 săpt") { actiune(.amana, c) } }
            Button("Tot textul") { detaliu = true }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(eticheta)
        .accessibilityAction(named: UnulContinut.numeGata(c)) { actiune(.gata, c) }
        .accessibilityAction(named: c.decizie ? "Decid acum" : "Încep") { actiune(.incep, c) }
        .accessibilityAction(named: "Nu acum") { actiune(.nuAcum, c) }
        .accessibilityAction(named: "Renunț") { actiune(.renunt, c) }
        .accessibilityAction(named: "Tot textul") { detaliu = true }
    }

    // MARK: Banda tipului (punctată la „nu se mai leagă”)

    private var banda: some View {
        ZStack {
            if c.nuSeMaiLeaga {
                Rectangle().fill(.clear).overlay(alignment: .center) {
                    Path { p in p.move(to: CGPoint(x: 3, y: 0)); p.addLine(to: CGPoint(x: 3, y: inalt)) }
                        .stroke(C.muted.opacity(0.35), style: StrokeStyle(lineWidth: 6, dash: [8, 6]))
                }
            } else { Rectangle().fill(culoareTip) }
        }
        .frame(width: 6)
    }

    // MARK: Stânga: tipul, titlul, ce e de făcut, recomandarea, owner-ul

    private var stanga: some View {
        VStack(alignment: .leading, spacing: 0) {
            // pe linia de bază a primului text: „Nu acum” adaugă rânduri în dreapta, iar capsula tipului rămâne pe loc
            HStack(alignment: .firstTextBaseline, spacing: 10) {
                HStack(spacing: 10) {
                    CapsulaTip(tip: c.tip)
                    if let a = e.arie { Chip(id: a).fixedSize() }
                    // termenul are rândul lui în dreapta: motivul arătat e primul care nu e despre termen;
                    // întreg sau deloc (în fereastra îngustă, un „din…” tăiat nu spune nimic)
                    if let m = c.motive.first(where: { !$0.hasPrefix("termen") && !($0.hasPrefix("din ") && $0 != "din ședință") }) {
                        ViewThatFits(in: .horizontal) {
                            Text(m).font(F.inter(16, m == "din ședință" ? 600 : 400)).foregroundStyle(culoareMotiv(m)).lineLimit(1).fixedSize()
                            Color.clear.frame(width: 0, height: 0)
                        }
                    }
                }
                Spacer(minLength: 8)
                VStack(alignment: .trailing, spacing: 2) {
                    if let t = termen { Text(t).font(F.inter(16, (e.termen ?? "9") <= store.aziText ? 600 : 400)).foregroundStyle((e.termen ?? "9") <= store.aziText ? C.atentie : C.muted) }
                    // termen de mult trecut (Alex, 2026-12-22): „termen depășit”, apoi ziua și de cât timp
                    if let d = depasit { Text(d).font(F.inter(15)).foregroundStyle(C.atentie) }
                    let m = store.minuteLucrate(e.id)
                    if m > 0 && ceas == .oprit { Text("▶ \(Timp.durata(m)) până acum").font(F.inter(15)).foregroundStyle(C.muted) }
                    // „Nu acum” (nu_acum): un rând discret; de la 3, întrebarea blândă
                    if c.nuAcum > 0 {
                        Text(UnulCarte.textNuAcum(c.nuAcum)).font(F.inter(16)).foregroundStyle(C.muted)
                        if c.ilMaiFacem { Text("Îl mai facem?").font(F.inter(16, 600)).foregroundStyle(C.text) }
                    }
                }
                .fixedSize()
            }
            // titlul se vede mereu întreg (Alex, 2026-12-22): se micșorează până încape în 3 rânduri, apoi se rupe pe câte are nevoie
            let tm = TitluUnul.marime(e.text, latime: TitluUnul.latimeColoana(lat: lat, strans: strans), strans: strans)
            Text(e.text).font(F.sora(tm.marime, 300)).foregroundStyle(C.text)
                .fixedSize(horizontal: false, vertical: true)
                .layoutPriority(2).padding(.top, strans ? 12 : 18)
            // de unde vine un card de board: „WISE › Doing · Alex · ultima mișcare 16.11, acum 36 de zile”
            if let x = contextBoard {
                Text(x).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(2).padding(.top, strans ? 6 : 8)
            }
            let t = c.ceEDeFacut ?? ""
            let deCe = t.isEmpty && !deCeInDreapta ? e.deCe : nil
            Lab(text: deCe != nil ? "De ce" : "Ce e de făcut").padding(.top, strans ? 14 : 20)
            if let d = deCe {
                Text(d).font(F.inter(19)).foregroundStyle(C.text).lineSpacing(strans ? 3 : 5).lineLimit(strans ? 2 : 3).padding(.top, 8)
            } else if t.isEmpty {
                Text(e.sursa == "destinatie" ? "Fără detalii. Primul pas e să-l descrii." : "Cardul n-are descriere. Primul pas e să-l descrii.")
                    .font(F.inter(19)).foregroundStyle(C.muted).padding(.top, 8)
            } else {
                Text(TitluUnul.deFacut(t)).font(F.inter(19)).foregroundStyle(C.text).lineSpacing(strans ? 3 : 5).lineLimit(strans ? 2 : 3)
                    // cel puțin 2 rânduri și în fereastra joasă, lângă un titlu de 3 rânduri (Ioana, 2026-12-22), când sub el
                    // nu mai e nimic de așezat (recomandarea, opțiunile) și titlul a încăput în 3 rânduri; altfel cardul ar ieși din ramă
                    .fixedSize(horizontal: false, vertical: c.recomandare == nil && c.optiuni.isEmpty && tm.randuri <= TitluUnul.maxRanduri)
                    .layoutPriority(1)
                    .padding(.top, 8)
                if t.count > 150 || t.contains("\n") || (e.undeSuntem != nil && e.undeSuntem != t) {
                    Button { detaliu = true } label: { Text("Tot textul ↑").font(F.inter(16, 600)).foregroundStyle(C.pro) }
                        .buttonStyle(.plain).padding(.top, 6)
                }
            }
            if let r = c.recomandare {
                (Text("Recomandăm: ").foregroundStyle(C.pro).fontWeight(.semibold) + Text(r).foregroundStyle(C.text))
                    .font(F.inter(17)).lineLimit(strans ? 2 : 3)
                    .padding(strans ? 10 : 14).frame(maxWidth: .infinity, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 14).fill(C.pro.opacity(0.06)))
                    .padding(.top, strans ? 10 : 16)
            }
            if !c.optiuni.isEmpty {
                HStack(spacing: 8) {
                    ForEach(c.optiuni, id: \.self) { o in
                        Text(o).font(F.inter(16)).foregroundStyle(C.text).padding(.horizontal, 12).frame(height: 32)
                            .background(Capsule().fill(.white)).overlay(Capsule().strokeBorder(C.linie))
                    }
                }
                .padding(.top, 12)
            }
            Spacer(minLength: 8)
            // jos: al cui e și, în Tot, de unde vine („Alex și Andreea · Decembrie”; Ioana, 2026-12-20). Un card de board
            // le are deja sub titlu (contextBoard).
            let sursa = nav.totUnul ? e.deUnde : nil
            if e.sursa == "destinatie" && ((e.owner != "alex" && e.owner != nil) || sursa != nil) {
                HStack(spacing: 8) {
                    if e.owner != nil { Avatar(owner: e.owner, nume: e.ownerNume) }
                    Text(textOwner).font(F.inter(16)).foregroundStyle(e.owner == nil ? C.muted : C.text).lineLimit(1).fixedSize()
                    if let s = sursa {
                        Text("· \(s)").font(F.inter(15)).foregroundStyle(C.muted).lineLimit(1).truncationMode(.middle).help(s)
                    }
                }
            }
        }
    }

    /// Al cui e cardul: pe Azi doar când nu e al lui Alex (te așteaptă / ai făcut partea ta); în Tot apar și pașii altora.
    private var textOwner: String {
        guard e.owner != nil else { return "Fără owner" }
        if e.owner == "alex" { return "Alex" }
        if e.alexFacut != nil { return "\(e.numeOwner) · ai făcut partea ta" }
        if e.stare == ASTEAPTA { return "\(e.numeOwner) · te așteaptă" }
        return e.owner == "alex+andreea" ? "Alex și Andreea" : "La \(e.numeOwner)"
    }

    private var termen: String? {
        guard let t = e.termen else { return nil }
        let z = store.aziText
        if t == z { return "termen azi" }
        if t == ZileAcum.plus(z, -1) { return "termen ieri" }
        if t < z { return "termen depășit" }
        if t == ZileAcum.plus(z, 1) { return "termen mâine" }
        return "termen \((Zile.ziua(t).components(separatedBy: ",").first ?? "").lowercased()), \(Zile.scurt(t))"
    }

    /// Sub „termen depășit”: ziua și de cât timp („joi, 19.11 · acum 33 de zile”).
    private var depasit: String? {
        guard let t = e.termen, t < ZileAcum.plus(store.aziText, -1) else { return nil }
        let zi = (Zile.ziua(t).components(separatedBy: ",").first ?? "").lowercased()
        return "\(zi), \(Zile.scurt(t)) · \(TitluUnul.acum(ZileAcum.zileIntre(t, store.aziText)))"
    }

    /// De unde vine un card de board, al cui e și când s-a mișcat ultima oară pe board (Alex, 2026-12-22: „nu înțeleg bine background-ul”).
    private var contextBoard: String? {
        guard e.sursa != "destinatie" else { return nil }
        let cine = e.owner == nil ? "fără owner" : e.owner == "alex+andreea" ? "Alex și Andreea" : e.numeOwner
        var s = "\(e.deUnde ?? e.sursa) · \(cine)"
        if let u = e.ultimaActivitate {
            let n = ZileAcum.zileIntre(String(u.prefix(10)), store.aziText)
            // fără „acum N zile” aici: numărul de zile stă doar la termen (Ioana, 2026-12-22)
            s += n <= 0 ? " · mișcat azi" : n == 1 ? " · mișcat ieri" : " · ultima mișcare \(Zile.scurt(String(u.prefix(10))))"
        }
        return s
    }

    /// „De ce” apare în dreapta (motivul obiectivului principal, „nu se mai leagă” sau aria personală)? Atunci nu-l repetăm în stânga.
    private var deCeInDreapta: Bool {
        guard ceas == .oprit, e.deCe != nil else { return false }
        if c.e.categorie != "profesional" { return !strans }
        return c.nuSeMaiLeaga || (c.rezerva == nil && c.principal != nil)
    }

    private func culoareMotiv(_ m: String) -> Color {
        if m == "din ședință" { return C.text }
        if m == "termen azi" || m.hasSuffix("te așteaptă") || m.hasPrefix("din ") || m.hasPrefix("termen trecut") { return C.atentie }
        if m.hasPrefix("aria") || m == "fixat de Tudor" || m == "ai făcut partea ta" { return C.pro }
        return C.muted
    }

    private var eticheta: String {
        var s = "\(c.tip.capitalized(with: Locale(identifier: "ro"))). \(e.text)."
        if let x = contextBoard { s += " \(x)." }
        if let tt = termen { s += " \(tt.capitalized(with: Locale(identifier: "ro")))." }
        if let d = depasit { s += " \(d)." }
        if c.nuAcum > 0 { s += " \(UnulCarte.textNuAcum(c.nuAcum))." + (c.ilMaiFacem ? " Îl mai facem?" : "") }
        if c.nuSeMaiLeaga || c.legatura == "deloc" { s += " Nu se leagă de obiectivele tale." }
        else if let o = c.obiective {
            s += " De ce contează: " + o.filter { $0.1 != "deloc" }.map { let x = store.obiectiv($0.0); return "\(x.eticheta), \(x.scurt), legătură \($0.1)" }.joined(separator: "; ")
            if let d = e.deCe { s += ": \(d)" }
        }
        return s
    }

    // MARK: „Ce ai decis?” și „Cât ai lucrat de fapt?”

    private var panouDecis: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Ce ai decis? (opțional)").font(F.inter(18, 600)).foregroundStyle(C.text)
            if !c.optiuni.isEmpty {
                HStack(spacing: 8) {
                    ForEach(c.optiuni, id: \.self) { o in
                        Button { textDecis = o } label: {
                            Text(o).font(F.inter(16)).foregroundStyle(textDecis == o ? .white : C.text).padding(.horizontal, 12).frame(height: 32)
                                .background(Capsule().fill(textDecis == o ? C.text : .white)).overlay(Capsule().strokeBorder(C.linie))
                        }.buttonStyle(.plain)
                    }
                }
            }
            TextField("De exemplu: primul titlu, îi spun Clarei", text: $textDecis)
                .textFieldStyle(.plain).font(F.inter(18))
                .padding(.horizontal, 14).frame(height: 44)
                .background(RoundedRectangle(cornerRadius: 12).fill(.white))
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(C.text.opacity(0.18)))
                .focused($campDecis)
                .onSubmit(salveazaDecis)
                .onKeyPress(.escape) { sariDecis(); return .handled }
            HStack(spacing: 12) {
                Button(action: salveazaDecis) {
                    Text("Am decis  ↩").font(F.inter(17, 600)).foregroundStyle(C.text).padding(.horizontal, 20).frame(height: 42)
                        .background(Capsule().fill(C.portocaliu))
                }.buttonStyle(.plain)
                Button(action: sariDecis) { Text("Sari peste  Esc").font(F.inter(16)).foregroundStyle(C.muted) }.buttonStyle(.plain)
            }
        }
        .padding(24)
        .frame(width: 560, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 22).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(C.linie))
        .shadow(color: .black.opacity(0.12), radius: 24, y: 8)
        .contentShape(Rectangle()).onTapGesture {}          // un clic pe panou (nu pe butoane) nu-l închide
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.55)))
        .contentShape(Rectangle()).onTapGesture(perform: anuleazaDecis)   // clic pe card, în afara panoului: închide fără să scrie
        .onAppear { campDecis = true }                      // scrii direct, fără clic în câmp
    }

    private func panouCorectura(_ m: String) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Cât ai lucrat de fapt?").font(F.inter(18, 600)).foregroundStyle(C.text)
            Text("Ceasul a mers mult sau a pornit într-o zi trecută. Scrie minutele lucrate.").font(F.inter(16)).foregroundStyle(C.muted)
            HStack(spacing: 10) {
                TextField("", text: Binding(get: { corectura ?? m }, set: { corectura = $0 }))
                    .textFieldStyle(.plain).font(F.inter(20, 600)).monospacedDigit().frame(width: 90)
                    .padding(.horizontal, 12).frame(height: 44)
                    .background(RoundedRectangle(cornerRadius: 12).fill(.white))
                    .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(C.text.opacity(0.18)))
                    .onSubmit(confirmaCorectura)
                Text("minute").font(F.inter(18)).foregroundStyle(C.text)
                Spacer()
                Button(action: confirmaCorectura) {
                    Text("Salvează  ↩").font(F.inter(17, 600)).foregroundStyle(.white).padding(.horizontal, 20).frame(height: 42)
                        .background(Capsule().fill(C.pro))
                }.buttonStyle(.plain)
            }
        }
        .padding(24)
        .frame(width: 520, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 22).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(C.linie))
        .shadow(color: .black.opacity(0.12), radius: 24, y: 8)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.55)))
    }
}

/// Capsula tipului (Ioana 3.2): 40 pt, iconiță și cuvânt. „De clasificat”: neutră, fără culoare.
struct CapsulaTip: View {
    var tip: String
    var body: some View {
        let (fundal, text, icon, cuvant): (Color, Color, String, String) = {
            switch tip {
            case "decizie": return (C.portocaliu, C.text, "arrow.triangle.branch", "Decizie")
            case "de făcut": return (C.pro, .white, "hammer", "De făcut")
            default: return (C.text.opacity(0.06), C.muted, "questionmark.circle", "De clasificat")
            }
        }()
        HStack(spacing: 8) {
            Image(systemName: icon).font(.system(size: 17, weight: .semibold))
            Text(cuvant.uppercased(with: Locale(identifier: "ro"))).font(F.inter(16, 700)).tracking(1.4)
        }
        .foregroundStyle(text)
        .padding(.horizontal, 16).frame(height: 40)
        .background(Capsule().fill(fundal))
        .overlay { if tip != "decizie" && tip != "de făcut" { Capsule().strokeBorder(C.text.opacity(0.2), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3])) } }
        .fixedSize()
    }
}

// MARK: - Dreapta: „De ce contează” (Ioana 3.4 și 3.5)

struct DeCeConteaza: View {
    @Environment(Store.self) private var store
    var c: CardUnul
    /// Cu ceasul pornit (Ioana 6.3, punctul 2): „De ce contează” strâns la chip-uri și un singur motiv, pe orice tip de card.
    var compact = false
    /// Fereastră joasă: fără iconiță, motivele pe un rând.
    var strans = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Lab(text: "De ce contează")
            if compact { strans_ }
            // personal și administrativ: aria, afară de când se leagă de obiective (cu obiective_noi, ex. N2 pe un pas de sală)
            else if c.e.categorie != "profesional" && c.obiective == nil && !c.nuSeMaiLeaga { personal }
            else if c.nuSeMaiLeaga { nuSeMaiLeaga }
            else {
                ChipuriObiective(ob: c.obiective).padding(.top, 12)
                if let ob = c.obiective {
                    let legate = ob.filter { $0.1 != "deloc" }.sorted { ($0.1 == "puternică" ? 0 : 1, $0.0) < ($1.1 == "puternică" ? 0 : 1, $1.0) }
                    VStack(alignment: .leading, spacing: strans ? 10 : 14) {
                        // un pas personal cu „deloc” pe toate: o spunem, fără îndemnul de a-l lăsa (o reînnoire tot trebuie făcută)
                        if legate.isEmpty {
                            Text("Nu se leagă de obiectivele tale.").font(F.inter(17, 600)).foregroundStyle(C.text)
                            if let d = c.e.deCe { Text(d).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(strans ? 2 : 3) }
                        }
                        ForEach(Array(legate.prefix(3)), id: \.0) { o in rand(o) }
                        if legate.count > 3 { Text("+\(legate.count - 3) \(legate.count - 3 == 1 ? "legătură" : "legături") slabă").font(F.inter(16)).foregroundStyle(C.muted) }
                        if c.legatura == "slabă" && c.rezerva == nil {
                            Text("Legătură slabă. Merită acum?").font(F.inter(16)).foregroundStyle(C.muted)
                        }
                    }
                    .padding(.top, 16)
                } else {
                    Text("Neclasificat: Tudor îl leagă la ședință.").font(F.inter(16)).foregroundStyle(C.muted).padding(.top, 16)
                }
            }
        }
    }

    /// Forma strânsă: un rând de chip-uri și o propoziție (motivul principal, „nu se mai leagă”, sau aria personală).
    @ViewBuilder private var strans_: some View {
        if c.e.categorie != "profesional" && c.obiective == nil && !c.nuSeMaiLeaga {
            let titlu = c.e.arie.flatMap { a in store.destinatie?.arii.first { $0.id == a }.map { $0.scurt ?? $0.titlu } }
            Text(c.e.categorie == "administrativ" || c.e.arie == nil ? "Administrativ" : "Personal · \(c.e.arie!)\(titlu.map { " \($0)" } ?? "")")
                .font(F.inter(16, 600)).foregroundStyle(C.text).lineLimit(2).padding(.top, 10)
        } else {
            ChipuriObiective(ob: c.nuSeMaiLeaga ? nil : c.obiective).padding(.top, 10)
            let t: String? = c.nuSeMaiLeaga || c.legatura == "deloc" ? "Nu se leagă de obiectivele tale."
                : c.principal.map { motiv($0) ?? store.obiectiv($0).scurt } ?? (c.obiective == nil ? "Neclasificat: Tudor îl leagă la ședință." : nil)
            if let t { Text(t).font(F.inter(16)).foregroundStyle(c.nuSeMaiLeaga ? C.text : C.muted).lineLimit(2).padding(.top, 8) }
        }
    }

    private func motiv(_ o: String) -> String? {
        if let r = c.rezerva {
            // rezerva vine din departament sau, pe un card de board fără departament cu obiective, din board (Health → N2)
            if r == c.e.sursa && c.e.sursa != "destinatie" { return "prin board-ul \(c.e.deUnde?.components(separatedBy: " › ").first ?? r), neverificat" }
            return "prin departamentul \(store.numeDepartament(r)), neverificat"
        }
        guard o == c.principal else { return nil }
        return c.e.deCe
    }

    private func rand(_ o: (String, String)) -> some View {
        VStack(alignment: .leading, spacing: 5) {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                ChipObiectiv(id: o.0, legatura: o.1)
                // numele scurt pe toată lățimea, cel mult 2 rânduri (obiectivele noi sunt propoziții), titlul întreg la tooltip
                Text(store.obiectiv(o.0).scurt).font(F.inter(17, 600)).foregroundStyle(C.text).lineLimit(2).minimumScaleFactor(0.85)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .help(store.obiectiv(o.0).titlu)
            }
            // tăria legăturii pe rândul motivului, la dreapta, ca numele să aibă toată lățimea (Ioana, 2026-12-23)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                if let m = motiv(o.0) { Text(m).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(2) }
                Spacer(minLength: 6)
                BareLegatura(legatura: o.1).fixedSize()
            }
        }
    }

    private var nuSeMaiLeaga: some View {
        let vechi = (c.e.obiective ?? []).filter { $0.1 == "deloc" }.map(\.0)
        return VStack(alignment: .leading, spacing: 10) {
            ChipuriObiective(ob: nil).padding(.top, 2)
            if !strans { Image(systemName: "circle.dashed").font(.system(size: 28)).foregroundStyle(C.muted).padding(.top, 8) }
            Text("Nu se leagă de obiectivele tale.").font(F.sora(strans ? 21 : 24, 300)).foregroundStyle(C.text).lineLimit(2).layoutPriority(1)
            Text(istoric(vechi)).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(strans ? 2 : 3)
            Text("Îl poți lăsa liniștit. ↓").font(F.inter(16, 600)).foregroundStyle(C.text)
        }
        .padding(.top, 10)
    }

    private func istoric(_ vechi: [String]) -> String {
        // cu obiective_noi, „deloc” înseamnă „nu se leagă de niciunul dintre obiectivele de acum” (nu „ajuta altădată”)
        if store.obiectiveActive.noi { return c.e.deCe ?? "Nu împinge niciunul dintre obiectivele de acum." }
        let a = vechi.isEmpty ? nil : "Când l-am pus, ajuta la \(vechi.joined(separator: ", "))."
        if let d = c.e.deCe { return [a, d].compactMap { $0 }.joined(separator: " ") }
        return a ?? "Poate a fost important altădată. Acum nu împinge nimic din destinație."
    }

    private var personal: some View {
        let arie = c.e.arie
        let titlu = arie.flatMap { a in store.destinatie?.arii.first { $0.id == a }?.scurt ?? store.destinatie?.arii.first { $0.id == a }?.titlu }
        return VStack(alignment: .leading, spacing: 8) {
            if c.e.categorie == "administrativ" || arie == nil {
                Text("Administrativ").font(F.inter(17, 600)).foregroundStyle(C.text)
            } else {
                HStack(spacing: 8) {
                    Text("Personal").font(F.inter(17, 600)).foregroundStyle(C.perText)
                    Chip(id: arie!)
                    if let titlu { Text(titlu).font(F.inter(17)).foregroundStyle(C.text).lineLimit(2) }
                }
            }
            if let d = c.e.deCe { Text(d).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(strans ? 2 : 4) }
        }
        .padding(.top, 14)
    }
}

/// Rândul celor cinci obiective (Ioana 3.4, punctul 2).
struct ChipuriObiective: View {
    @Environment(Store.self) private var store
    var ob: [(String, String)]?
    var body: some View {
        HStack(spacing: 6) {
            ForEach(store.obiectiveActive.lista.map(\.id), id: \.self) { o in
                ChipObiectiv(id: o, legatura: ob?.first { $0.0 == o }?.1 ?? "nelegat")
            }
        }
    }
}

struct ChipObiectiv: View {
    @Environment(Store.self) private var store
    var id: String
    var legatura: String
    var body: some View {
        let tare = legatura == "puternică", slab = legatura == "slabă"
        let o = store.obiectiv(id)
        Text(o.eticheta).font(F.inter(15, 700))
            .foregroundStyle(tare ? .white : slab ? C.pro : C.muted)
            .padding(.horizontal, 8).padding(.vertical, 3)
            .background(RoundedRectangle(cornerRadius: 7).fill(tare ? C.pro : slab ? C.pro.opacity(0.12) : .clear))
            .overlay { if !tare && !slab { RoundedRectangle(cornerRadius: 7).strokeBorder(C.text.opacity(0.2), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3])) } }
            .help("\(o.titlu): \(tare ? "legătură puternică" : slab ? "legătură slabă" : "nelegat")")
    }
}

/// Contorul legăturii: trei bare și cuvântul (cuvântul e mereu scris).
struct BareLegatura: View {
    var legatura: String
    var body: some View {
        let n = legatura == "puternică" ? 3 : 1
        HStack(spacing: 6) {
            HStack(spacing: 3) {
                ForEach(0..<3, id: \.self) { i in RoundedRectangle(cornerRadius: 2).fill(i < n ? C.pro : C.pro.opacity(0.15)).frame(width: 5, height: 14) }
            }
            Text(legatura == "puternică" ? "puternic" : "slab").font(F.inter(15, 600)).foregroundStyle(C.pro)
        }
        .fixedSize()
    }
}

// MARK: - Ceasul (Ioana 6.3)

struct CeasUnul: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var c: CardUnul
    var ceas: BaraUnul.Ceas
    /// Înălțimea coloanei (cardul fără margini): inelul se micșorează (200 → cel puțin 120 pt) ca să încapă alegerea blocului
    /// și „De ce contează” strâns dedesubt.
    var inalt: CGFloat = 468

    var body: some View {
        TimelineView(.periodic(from: .now, by: reduceMotion ? 1 : 0.5)) { tl in
            let s = nav.ceasTest?.id == c.id ? nav.ceasTest!.secunde : store.secundeAzi(c.id, acum: tl.date)
            let bloc = Double(nav.blocMin * 60)
            let tura = Int(s / bloc)
            let f = (s - Double(tura) * bloc) / bloc
            let complet = tura >= 1
            let halou = complet && s - bloc < 1.2 && !reduceMotion
            let umplere = c.decizie ? C.portocaliu : C.pro
            let alege = s < 60 && ceas == .merge
            // sub inel: alegerea blocului (30 + 12) și „De ce contează” strâns (~110: eticheta, chip-urile, două rânduri)
            let d = min(200, max(120, inalt - (alege ? 42 : 0) - 12 - 116))
            let k = d / 200
            VStack(alignment: .center, spacing: 12) {
                ZStack {
                    // pista: C.pro 12 % pe orice tip (Ioana 6.3: „pista C.pro 10 %”); portocaliul pal de 10 % nu se vedea
                    Circle().stroke(C.pro.opacity(0.12), lineWidth: 10 * max(0.8, k))
                    if complet { Circle().stroke(umplere.opacity(0.85), lineWidth: 4) }
                    Circle().trim(from: 0, to: complet ? f : max(0.002, f))
                        .stroke(umplere, style: StrokeStyle(lineWidth: complet ? 4 : 10 * max(0.8, k), lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .padding(complet ? -7 : 0)
                    if halou { Circle().stroke(C.piersica.opacity(0.35), lineWidth: 18).blur(radius: 6) }
                    // Peste o oră (h:mm:ss) cifrele sunt mai mici; timpul stă pe un rând și eticheta pe cel mult două, în cerc,
                    // la orice inel (120–200 pt). Alex, 2026-12-18: „1:14:4” + „5” se rupea pe două rânduri, peste inel.
                    let ore = s >= 3600
                    VStack(spacing: 4) {
                        Text(Timp.ceas(s)).font(F.sora(ore ? max(26, 40 * k) : max(34, 56 * k), 250)).monospacedDigit()
                            .foregroundStyle(ceas == .pauza ? C.muted : C.text)
                            .lineLimit(1).minimumScaleFactor(0.5).frame(maxWidth: d * 0.74)
                        Text(ceas == .pauza ? "în pauză" : complet ? "bloc complet" : "din blocul de \(nav.blocMin) min")
                            .font(F.inter(16)).foregroundStyle(C.muted).multilineTextAlignment(.center)
                            .lineLimit(2).minimumScaleFactor(0.85).frame(width: d * 0.62)
                    }
                    .help(complet && ceas != .pauza ? "Blocul e complet; continui cât vrei." : "")
                }
                .frame(width: d, height: d)
                .frame(maxWidth: .infinity)
                if alege {
                    HStack(spacing: 6) {
                        ForEach(Timp.blocuri, id: \.self) { b in
                            Button { nav.blocMin = b } label: {
                                Text("\(b)").font(F.inter(16, 600)).foregroundStyle(nav.blocMin == b ? .white : C.text)
                                    .frame(width: 44, height: 30).background(Capsule().fill(nav.blocMin == b ? C.text : C.text.opacity(0.06)))
                            }.buttonStyle(.plain)
                        }
                        Text("min").font(F.inter(16)).foregroundStyle(C.muted)
                    }
                    .frame(maxWidth: .infinity)
                }
                DeCeConteaza(c: c, compact: true).padding(.top, 6)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Ceasul: \(Int(s / 60)) minute\(ceas == .pauza ? ", în pauză" : "")")
        }
    }
}

// MARK: - Bara de acțiuni (Ioana, secțiunea 5 și 6.3)

struct BaraUnul: View {
    enum Ceas { case oprit, merge, pauza }
    var card: CardUnul
    var ceas: Ceas
    var decide: Bool
    var actiune: (UnulContinut.Actiune, CardUnul) -> Void
    private var dinDestinatie: Bool { card.e.sursa == "destinatie" }

    var body: some View {
        let c = card
        HStack(spacing: 14) {
            if ceas == .oprit {
                ButonUnul(text: "Nu acum", sageata: "←", tasta: "←", stil: .alb) { actiune(.nuAcum, c) }
                // „nu se mai leagă” și „Îl mai facem?” (de la 3 „Nu acum”): Renunț e butonul plin
                if c.nuSeMaiLeaga || c.ilMaiFacem {
                    ButonUnul(text: c.decizie ? "Decid acum" : "Încep", sageata: "▶", tasta: "spațiu", stil: .albPro) { actiune(.incep, c) }
                    if c.nuSeMaiLeaga { ButonUnul(text: "Îl păstrez", sageata: nil, tasta: "P", stil: .alb) { actiune(.pastrez, c) } }
                    if dinDestinatie { ButonUnul(text: "Renunț", sageata: "↓", tasta: "↓", stil: .plinText, latimeMin: 200) { actiune(.renunt, c) } }
                } else {
                    ButonUnul(text: c.decizie ? "Decid acum" : "Încep", sageata: "▶", tasta: "spațiu",
                              stil: c.decizie ? .plinPortocaliu : .plinPro, latimeMin: 220) { actiune(.incep, c) }
                    if dinDestinatie { ButonUnul(text: "Renunț", sageata: "↓", tasta: "↓", stil: .stins) { actiune(.renunt, c) } }
                    // un card de pe board nu se lasă de aici (Trello e sursa): Gata rămâne local, ședința îl mută
                    else { ButonUnul(text: "Gata", sageata: "→", tasta: "→", stil: .alb) { actiune(.gata, c) } }
                }
            } else {
                ButonUnul(text: ceas == .pauza ? "Continuă" : "Pauză", sageata: ceas == .pauza ? "▶" : "⏸", tasta: "spațiu", stil: .alb) {
                    actiune(ceas == .pauza ? .continua : .pauza, c)
                }
                ButonUnul(text: UnulContinut.numeGata(c), sageata: "✓", tasta: "→",
                          stil: c.decizie ? .plinPortocaliu : .plinPro, latimeMin: 220) { actiune(.gata, c) }
                ButonUnul(text: "Mai târziu", sageata: nil, tasta: "Esc", stil: .stins) { actiune(.maiTarziu, c) }
            }
        }
        .padding(6)
        .background(Capsule().fill(.white.opacity(0.35)))
        .background(.ultraThinMaterial, in: Capsule())
        .overlay(Capsule().strokeBorder(.white.opacity(0.7)))
        .opacity(decide ? 0.4 : 1)
        .allowsHitTesting(!decide)
    }
}

struct ButonUnul: View {
    enum Stil { case alb, albPro, stins, plinPro, plinPortocaliu, plinText }
    var text: String
    var sageata: String?
    var tasta: String
    var stil: Stil
    var latimeMin: CGFloat = 0
    var fa: () -> Void
    @State private var hover = false

    var body: some View {
        let (fundal, culoare, tastaCul): (Color, Color, Color) = {
            switch stil {
            case .alb: return (.white.opacity(0.96), C.text, C.muted)
            case .albPro: return (.white.opacity(0.96), C.pro, C.muted)
            case .stins: return (.white.opacity(0.96), hover ? C.text : C.muted, C.muted)
            case .plinPro: return (C.pro, .white, .white.opacity(0.75))
            case .plinPortocaliu: return (C.portocaliu, C.text, C.text.opacity(0.7))
            case .plinText: return (C.text, .white, .white.opacity(0.75))
            }
        }()
        Button(action: fa) {
            HStack(spacing: 8) {
                if let sageata { Text(sageata).font(F.inter(17, 600)) }
                Text(text).font(F.inter(18, 600))
                // tasta se scrie doar când nu e deja săgeata din față (← Nu acum, ↓ Renunț)
                if !tasta.isEmpty && tasta != sageata { Text(tasta).font(F.inter(15)).foregroundStyle(tastaCul) }
            }
            .foregroundStyle(culoare)
            .padding(.horizontal, 22).frame(minWidth: latimeMin).frame(height: 52)
            .background(Capsule().fill(fundal))
            .overlay { if stil == .alb || stil == .albPro || stil == .stins { Capsule().strokeBorder(C.linie) } }
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .accessibilityLabel(text)
    }
}

// MARK: - Pachet terminat (Ioana, secțiunea 7)

struct PachetTerminat: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var rezultate: [Nav.RezultatUnul]
    var nuAcumAzi: Int
    var elemente: [Element]
    var gol: Bool
    var ceAltceva: Int
    var gataAzi: Int? = nil              // cifra „gata azi” din antet (ce a făcut Alex azi, oriunde în aplicație)
    var departament: String? = nil       // numele departamentului ales în filtru
    @Environment(\.inCaptura) private var captura

    /// Titlul și rândul de sumar: dacă Alex a mai terminat ceva azi în afara trecerii (din Listă), cifra trecerii spune „aici”,
    /// ca să nu pară că se bate cap în cap cu „gata azi” din antet (Alex, 2026-12-18: „Cică gata 15 sau gata 9”).
    static func texteGata(aici: Int, azi: Int?) -> (titlu: String, rand: String) {
        let doarAici = azi.map { $0 != aici } ?? false
        return (doarAici ? "Ai trecut prin tot. Ai terminat \(aici) aici." : "Ai trecut prin tot. Ai terminat \(aici).",
                doarAici ? "Gata aici: \(aici)" : "Gata: \(aici)")
    }
    @State private var intrat = false

    var body: some View {
        let gata = rezultate.filter { $0.fel == .gata || $0.fel == .parteaMea }
        let minGata = gata.reduce(0) { $0 + $1.minute }
        let incepute = rezultate.filter { $0.fel == .maiTarziu && $0.minute > 0 }.count
        let lasate = rezultate.filter { $0.fel == .renuntat }.count
        let timp = rezultate.reduce(0) { $0 + $1.minute }
        let (fr, _) = CardVas.fractii(store: store, filtru: Filtru(), elemente: elemente)
        VStack(spacing: 14) {
            Vas(profesional: fr.0, personal: fr.1, administrativ: fr.2, diametru: 120)
                .scaleEffect(intrat || reduceMotion || captura ? 1 : 0.9).opacity(intrat || captura ? 1 : 0)
            Text(gol ? "Nimic nu așteaptă o alegere acum."
                 : !gata.isEmpty ? PachetTerminat.texteGata(aici: gata.count, azi: gataAzi).titlu
                 : timp > 0 ? "Ai trecut prin tot. Ai lucrat \(Timp.durata(timp))."
                 : "Ai trecut prin tot. Și a alege ce nu e acum e o alegere.")
                .font(F.sora(40, 300)).foregroundStyle(C.text).multilineTextAlignment(.center)
            if !gol { Text(departament.map { "Ai terminat \($0). Contează ritmul, nu perfecțiunea." } ?? "Contează ritmul, nu perfecțiunea.").font(F.inter(18)).foregroundStyle(C.muted) }
            else if let d = departament { Text("În \(d) nu e nimic acum.").font(F.inter(18)).foregroundStyle(C.muted) }
            if !gol {
                VStack(alignment: .leading, spacing: 8) {
                    if !gata.isEmpty { rand(.gata, PachetTerminat.texteGata(aici: gata.count, azi: gataAzi).rand + (minGata > 0 ? " · \(Timp.durata(minGata))" : "")) }
                    if incepute > 0 { rand(.curent, "Începute, de continuat: \(incepute)") }
                    if nuAcumAzi > 0 { rand(.nuAcum, "Pentru mai târziu: \(nuAcumAzi)") }
                    if lasate > 0 { rand(.renuntat, "Lăsate: \(lasate) (în „Închise”, se pot readuce)") }
                }
                .padding(.top, 6)
            }
            HStack(spacing: 14) {
                if nuAcumAzi > 0 {
                    ButonUnul(text: "Reia cele \(nuAcumAzi) pentru mai târziu", sageata: nil, tasta: "", stil: .plinPro) {
                        let z = store.aziText
                        nav.nuAcum = nav.nuAcum.filter { $0.value != z }
                        nav.trecere.removeAll { $0.fel == .nuAcum || $0.fel == .maiTarziu }
                        nav.cardUnul = nil
                    }
                }
                if ceAltceva > 0 {
                    ButonUnul(text: "Mai ai \(ceAltceva) personale ›", sageata: nil, tasta: "", stil: .alb) { nav.cePachet = .personal; nav.cardUnul = nil }
                }
                if departament != nil {
                    ButonUnul(text: "Toate departamentele", sageata: nil, tasta: "", stil: .alb) { nav.departamentUnul = nil; nav.cardUnul = nil }
                }
                ButonUnul(text: "Mergi la Acum", sageata: nil, tasta: "⌘1", stil: .alb) { nav.fataAcum = .lista }
            }
            .padding(6)
            .background(.ultraThinMaterial, in: Capsule())
            .padding(.top, 10)
        }
        .padding(.vertical, 40).padding(.horizontal, 36)
        .frame(maxWidth: .infinity)
        .background(RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.93)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 32))
        .overlay(RoundedRectangle(cornerRadius: 32).strokeBorder(.white.opacity(0.8)))
        .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
        .onAppear { withAnimation(.easeOut(duration: 0.4)) { intrat = true } }
    }

    private func rand(_ p: PuncteUnul.P, _ t: String) -> some View {
        HStack(spacing: 10) {
            PuncteUnul(rezultate: p == .gata ? [.init(id: "", fel: .gata)] : p == .nuAcum ? [.init(id: "", fel: .nuAcum)] : p == .renuntat ? [.init(id: "", fel: .renuntat)] : [],
                       curent: p == .curent, rest: 0)
            Text(t).font(F.inter(18)).foregroundStyle(C.text)
        }
    }
}

// MARK: - Captura fără ecran: `--ecran unul --captura <png>`

/// `--card <id>` pune un card pe masă; `--ce profesional|personal|toate`; `--ceas <id> --t <secunde>` (ceasul pornit, fără să scrie;
/// `--pauza` = în pauză); `--terminat` = pachetul trecut (o trecere simulată: 2 gata, 1 lăsat, restul „nu acum”); `--trage dx,dy`;
/// `--decide` deschide „Ce ai decis?”; `--latime`, `--inaltime` (implicit 1440 × 900); `--tot` (Azi / Tot), `--departament <id>`
/// (categoria se potrivește ca în aplicație), `--departamente-deschis` (lista departamentelor, sub buton).
enum UnulCaptura {
    @MainActor
    static func captura(store: Store, nav: Nav, cale: String) {
        let v = FaraFereastra.valoare
        let a = FaraFereastra.args
        let w = CGFloat(Double(v("--latime") ?? "") ?? 1440), h = CGFloat(Double(v("--inaltime") ?? "") ?? 900)
        nav.ecran = .acum; nav.fataAcum = .unul
        nav.nuAcum = [:]
        if let c = v("--ce").flatMap(CePachet.init(rawValue:)) { nav.cePachet = c } else { nav.cePachet = .profesional }
        nav.totUnul = a.contains("--tot")
        nav.departamentUnul = v("--departament")
        if nav.departamentUnul != nil { nav.cePachet = store.ceCuDepartament(nav.filtruUnul) }
        nav.departamenteDeschis = a.contains("--departamente-deschis")
        nav.cardUnul = v("--card")
        if let id = v("--ceas") {
            nav.ceasTest = (id, Double(v("--t") ?? "754") ?? 754)
            if a.contains("--pauza") { nav.pauza = id }
        }
        if a.contains("--terminat") {
            let z = store.aziText
            let p = store.pachet(nav.filtruUnul)
            for (i, c) in p.enumerated() {
                switch i {
                case 0: nav.noteaza(.init(id: c.id, fel: .gata, minute: 32), azi: z)
                case 1: nav.noteaza(.init(id: c.id, fel: .gata, minute: 25), azi: z)
                case 2: nav.noteaza(.init(id: c.id, fel: .renuntat), azi: z)
                default: nav.nuAcum[c.id] = z; nav.noteaza(.init(id: c.id, fel: i == 3 ? .maiTarziu : .nuAcum, minute: i == 3 ? 12 : 0), azi: z)
                }
            }
            // în captură, cele „gata” și „lăsate” sunt încă în date: le scoatem din pachet ca pe cele „nu acum”
            // (PachetTerminat nu le numără la „Pentru mai târziu”, fiindcă au alt rezultat în trecere)
            for c in p.prefix(3) { nav.nuAcum[c.id] = z }
        }
        var trage: CGSize?
        if let t = v("--trage") {
            let p = t.split(separator: ",").compactMap { Double($0) }
            if p.count == 2 { trage = CGSize(width: p[0], height: p[1]) }
        }
        // --timp [saptamana|luna] [--inapoi N]: vederea „Timp” deschisă; --istoric <id>: panoul „Tot textul” cu sesiunile pasului
        // (popover-ul nu se desenează fără ecran, așa că apare ca un panou peste pagină)
        if let t = v("--timp") { nav.timpDeschis = true; nav.timpPerioada = .init(luna: t == "luna", inapoi: Int(v("--inapoi") ?? "0") ?? 0) }
        let istoric = v("--istoric").flatMap { id in store.elemente().first { $0.id == id } }
        let cel = Celebrare()
        // --cu-bara: și bara de sus a ferestrei (Comutator), cu „Focus mode” aprins, ca în aplicație
        let bara: CGFloat = a.contains("--cu-bara") ? 52 : 0
        let vw = ZStack(alignment: .topLeading) {
            Fundal()
            VStack(spacing: 0) {
                if bara > 0 { Comutator().frame(width: w, height: bara) }
                UnulContinut(cel: cel, dragTest: trage, decideTest: a.contains("--decide"))
            }
            if nav.timpDeschis {
                // ca în aplicație (PanouTimp): voalul și panoul de sus, cum îl arată ScrollView-ul înainte de derulare
                ZStack(alignment: .top) { C.bg.opacity(PanouTimp.voal); VedereTimp().padding(.vertical, 30) }.frame(width: w, height: h, alignment: .top)
            }
            if let e = istoric {
                VStack(alignment: .leading, spacing: 0) { DetaliuElement(e: e, motive: []); IstoricPas(id: e.id) }
                    .background(RoundedRectangle(cornerRadius: 14).fill(.white))
                    .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(C.linie))
                    .shadow(color: .black.opacity(0.15), radius: 18, y: 6)
                    .padding(.leading, w * 0.18).padding(.top, h * 0.42)
            }
        }
        .frame(width: w, height: h).clipped()
        .coordinateSpace(.named("acum"))
        .environment(store).environment(nav)
        .environment(\.inCaptura, true)
        .environment(\.colorScheme, .light)
        let r = ImageRenderer(content: vw)
        r.scale = 2
        if let img = r.cgImage, let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: cale))
        }
    }
}

/// Titlul cardului din Focus mode se vede mereu întreg (Alex, 2026-12-22: „nu pot vedea tot titlul”): cea mai mare mărime, de la
/// cea de bază în jos (34, strâns 28; pași de 2, cel puțin 22), la care încape în 3 rânduri pe lățimea coloanei din stânga. Dacă nici
/// la 22 nu încape, rămâne 22 și textul se rupe pe câte rânduri are nevoie (vizualul are `fixedSize` vertical). Niciodată „…”.
/// Măsurarea e cu CoreText, pe fontul real; `--titlu-cifre` o arată testelor.
enum TitluUnul {
    static let maxRanduri = 3, minim: CGFloat = 22

    /// Lățimea coloanei din stânga a cardului (CardMasa: banda 6, marginile, 2 × 28 + linia, dreapta = 42% din rest).
    static func latimeColoana(lat: CGFloat, strans: Bool) -> CGFloat {
        let m: CGFloat = strans ? 26 : 36
        let interior = lat - 6 - 2 * m
        return interior - 57 - (interior - 29) * 0.42
    }

    static func randuri(_ text: String, marime: CGFloat, latime: CGFloat) -> Int {
        guard let f = F.ctSora(marime) else { return 1 }
        let fs = CTFramesetterCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: f]))
        // 4 pt de siguranță: SwiftUI rupe uneori rândul puțin mai devreme decât CoreText
        let fr = CTFramesetterCreateFrame(fs, CFRange(location: 0, length: 0), CGPath(rect: CGRect(x: 0, y: 0, width: max(40, latime - 4), height: 100_000), transform: nil), nil)
        return max(1, (CTFrameGetLines(fr) as? [CTLine])?.count ?? 1)
    }

    static func marime(_ text: String, latime: CGFloat, strans: Bool) -> (marime: CGFloat, randuri: Int) {
        var m: CGFloat = strans ? 28 : 34
        while true {
            let r = randuri(text, marime: m, latime: latime)
            if r <= maxRanduri || m <= minim { return (m, r) }
            m -= 2
        }
    }

    /// Ce arată cardul la „Ce e de făcut” dintr-un text pe mai multe rânduri (descrierea unui card de board): rândul „Ce: …”,
    /// dacă există (cardurile scrise de echipă au Sursa / Ce / Responsabil / Termen); altfel rândurile legate cu spațiu.
    /// Textul întreg e la „Tot textul ↑”.
    static func deFacut(_ t: String) -> String {
        let r = t.split(separator: "\n").map { $0.trimmingCharacters(in: .whitespaces) }
        if r.count > 1, let ce = r.first(where: { $0.lowercased().hasPrefix("ce:") }) {
            let s = ce.dropFirst(3).trimmingCharacters(in: .whitespaces)
            if !s.isEmpty { return s.prefix(1).uppercased() + s.dropFirst() }
        }
        return r.joined(separator: " ")
    }

    /// „acum o zi”, „acum 5 zile”, „acum 33 de zile” (româna: „de” de la 20, afară de 101–119 etc.).
    static func acum(_ n: Int) -> String {
        if n == 1 { return "acum o zi" }
        let r = n % 100
        return n < 20 || (r >= 1 && r < 20) ? "acum \(n) zile" : "acum \(n) de zile"
    }
}

/// Textele cardului care țin de „Nu acum” (Alex, 2026-12-18).
enum UnulCarte {
    /// „„Nu acum” o dată”, „„Nu acum” de 3 ori”
    static func textNuAcum(_ n: Int) -> String { n == 1 ? "„Nu acum” o dată" : "„Nu acum” de \(n) ori" }
}
