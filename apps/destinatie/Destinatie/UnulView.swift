import SwiftUI
import AppKit

/// „Unul câte unul” (I-041), pe ecran „Focus mode” (Alex, 2026-12-19: buton propriu în bara de sus, ⇧⌘1). Un singur card pe masă: ce e, ce e de făcut, dacă e o decizie
/// sau ceva de făcut și de ce contează; ceasul, Nu acum, Renunț, Gata. Logica: Unul.swift (Radu); designul:
/// team/ioana/documente/destinatie-unul-cate-unul-v1.md (secțiunile citate în comentarii sunt ale ei).
struct UnulView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @State private var cel = Celebrare()

    var body: some View {
        ZStack(alignment: .topLeading) {
            UnulContinut(cel: cel)
            StratPicaturi(cel: cel)
            if nav.timpDeschis { PanouTimp().transition(.opacity) }
        }
        .animation(.easeOut(duration: 0.2), value: nav.timpDeschis)
        .overlay(alignment: .bottom) {
            if let t = nav.toast { ToastAcumView(t: t).padding(.bottom, 18).transition(.move(edge: .bottom).combined(with: .opacity)) }
        }
        .animation(.easeOut(duration: 0.22), value: nav.toast)
        .coordinateSpace(.named("acum"))
    }
}

/// Mărimea cardului de pe masă din mărimea paginii (aceeași în vedere, în captură și în `--titlu-cifre`).
enum UnulMasa {
    static func latCard(_ w: CGFloat) -> CGFloat { min(1040, max(760, w - 280)) }
    static func inaltCard(_ h: CGFloat) -> CGFloat { min(540, max(330, h - 350)) }
}

/// Pastila ceasului din bara ferestrei, pe orice alt ecran (Ioana 6.3): punctul, timpul, titlul scurt. Clic = înapoi pe card.
/// Sub 1280 pt lățime de fereastră rămân punctul și timpul (titlul e în `.help` și în VoiceOver), ca bara cu 8 butoane să încapă.
struct PastilaCeas: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if let id = store.sesiuneDeschisa?.id ?? nav.pauza {
            let e = store.elemente().first { $0.id == id }
            let titlu = e.map { AntetAcum.scurt($0.text) } ?? id
            Button { nav.ecran = .acum; nav.fataAcum = .unul } label: {
                TimelineView(.periodic(from: .now, by: 1)) { tl in
                    let s = store.secundeAzi(id, acum: tl.date)
                    HStack(spacing: 7) {
                        Circle().fill(nav.pauza == id ? C.muted : C.pro).frame(width: 8, height: 8)
                            .opacity(reduceMotion || nav.pauza == id ? 1 : 0.55 + 0.45 * abs(sin(tl.date.timeIntervalSinceReferenceDate * .pi / 2)))
                        Text(Timp.ceas(s)).font(F.inter(16, 600)).monospacedDigit().foregroundStyle(C.text)
                        if nav.latime >= 1280 { Text(String(titlu.prefix(24))).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(1) }
                    }
                    .padding(.horizontal, 12).frame(height: 30)
                    .background(Capsule().fill(.white.opacity(0.9)))
                    .overlay(Capsule().strokeBorder(C.linie))
                    .contentShape(Capsule())
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel("\(Timp.ceas(s)), \(e?.text ?? id)")
                }
            }
            .buttonStyle(.plain)
            .help("\(e?.text ?? id)\nCeasul merge: înapoi la Focus mode (⇧⌘1)")
            .padding(.trailing, 6)
        }
    }
}

// MARK: - Conținutul (separat, ca să-l poată desena și captura fără ecran)

struct UnulContinut: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.inCaptura) private var captura
    var cel: Celebrare

    @FocusState private var focus: Bool
    @State private var drag: CGSize = .zero
    @State private var iesire: CGSize = .zero
    @State private var rotIesire: Double = 0
    @State private var opIesire: Double = 1
    @State private var intrare: CGFloat = 1
    /// „Ce ai decis?” e deschisă (starea și textul stau în `nav.decis`)
    private var decide: Bool { nav.decis.deschisa }
    private var textDecis: Binding<String> { Binding(get: { nav.decis.text }, set: { nav.decis.text = $0 }) }
    @State private var corectura: String?          // „Cât ai lucrat de fapt?”: minutele propuse
    @State private var dupaCorectura: (() -> Void)?
    @State private var detaliu = false
    @State private var inchisIntreTimp = false
    @State private var glisare = MonitorGlisare()       // două degete pe trackpad (GlisareUnul.swift)

    /// Doar la capturi: cât e tras cardul (`--trage dx,dy`) și „Ce ai decis?” deschis (`--decide`).
    var dragTest: CGSize? = nil
    var decideTest = false

    var body: some View {
        let el = store.elemente()
        let z = store.aziText
        // „Nu acum” de azi: din date (nu_acum_la) sau, pe un card de board, din preferința aplicației
        let tot = store.pachet(nav.filtruUnul, elemente: el, cuNuAcumAzi: true)
        let nuAzi = { (c: CardUnul) in nav.nuAcum[c.id] == z || c.e.nuAcumLa == z }
        let filtre = ContoareUnul.calculeaza(store: store, nav: nav, elemente: el)
        let pachet = tot.filter { !nuAzi($0) || $0.id == ceasId }
        let curent = alegeCurent(pachet, el)
        let rest = pachet.filter { $0.id != curent?.id }
        let rez = nav.rezultate(azi: z)
        GeometryReader { g in
            // Masa (Ioana, secțiunea 2): lățimea − 2 × 140 pentru indicii, cel mult 1040. Cu ceasul pornit indiciile ies din rând
            // și cardul crește până la 1040, cât încape. Înălțimea: ce rămâne după antet și bară (~350 pt), între 330 și 540;
            // sub ~470 cardul trece pe „strâns” (CardMasa.strans), ca nimic să nu fie tăiat la 1100 × 720 (fereastra minimă).
            let latCard = UnulMasa.latCard(g.size.width)
            let latCeas = min(1040, max(latCard, g.size.width - 80))
            let inaltCard = UnulMasa.inaltCard(g.size.height)
            VStack(spacing: 0) {
                Orizont()
                AntetUnul(curent: curent, rest: rest.count, rezultate: rez, cel: cel, elemente: el, ceasPornit: ceasId != nil, filtre: filtre)
                    .padding(.horizontal, 28).padding(.top, 18)
                    .zIndex(2)          // lista departamentelor (în captură) trece peste masă
                Spacer(minLength: 14)
                if let c = curent {
                    masa(c, rest: rest, lat: latCard, latCeas: latCeas, inalt: inaltCard)
                    if inchisIntreTimp {
                        Text("S-a închis între timp. Ăsta e următorul.").font(F.inter(15)).foregroundStyle(C.muted).padding(.top, 8)
                    }
                    BaraUnul(card: c, ceas: stareCeas(c), decide: decide || decideTest, actiune: actiune)
                        .padding(.top, 22)
                        .opacity(nav.timpDeschis ? 0 : 1).allowsHitTesting(!nav.timpDeschis)   // ascunsă sub vederea „Timp”
                } else {
                    PachetTerminat(rezultate: rez, nuAcumAzi: tot.filter { c in nuAzi(c) && !rez.contains { $0.id == c.id && $0.fel != .nuAcum && $0.fel != .maiTarziu } }.count, elemente: el, gol: tot.isEmpty && rez.isEmpty,
                                   ceAltceva: nav.cePachet == .profesional ? store.pachet(FiltruUnul(ce: .personal, departament: nav.departamentUnul, tot: nav.totUnul), elemente: el).filter { nav.nuAcum[$0.id] != z }.count : 0,
                                   gataAzi: store.facute(Filtru(), perioada: "azi", elemente: el).aleTale,
                                   departament: nav.departamentUnul.map { store.numeDepartamentUnul($0) })
                        .frame(width: latCard)
                }
                Spacer(minLength: 20)
            }
            .frame(width: g.size.width, height: g.size.height)
            // clic în afara ferestrei „Ce ai decis?” (oriunde pe pagină, nu pe card): o închide fără să scrie
            .background { if decide { Color.white.opacity(0.001).contentShape(Rectangle()).onTapGesture { nav.decis.anuleaza() } } }
            .background { if ceasId != nil, store.sesiuneDeschisa != nil || nav.ceasTest != nil, !reduceMotion, !captura { Respiratie() } }
        }
        .focusable()
        .focusEffectDisabled()
        .focused($focus)
        .onAppear {
            focus = true
            if nav.cardUnul == nil { nav.cardUnul = curent?.id }
            // departamentul ținut minte: dacă azi nu mai are carduri, Focus mode pornește pe toate; altfel categoria îl cuprinde
            if let d = nav.departamentUnul, !captura {
                if store.pachet(FiltruUnul(ce: .toate, departament: d, tot: nav.totUnul), elemente: el, cuNuAcumAzi: true).isEmpty { nav.departamentUnul = nil }
                else { nav.cePachet = store.ceCuDepartament(nav.filtruUnul) }
            }
        }
        .onKeyPress(phases: .down) { k in taste(k, curent) }
        .onChange(of: curent?.id) { _, id in
            if let id, nav.cardUnul == nil || nav.cardUnul == id { nav.cardUnul = id }
            nav.decis.cardCurent(id)
        }
        .onChange(of: nav.cerereUnul) { _, c in raspunde(c, curent) }
        .onAppear { raspunde(nav.cerereUnul, curent) }
        .onDisappear { glisare.opreste() }
        .onAppear { if !captura { pornesteGlisarea() } }
    }

    /// Cererile venite din afara paginii: Esc (RootView) și „Am decis…” / „Gata” din bara de meniu (CeasBara.swift),
    /// care deschid aici câmpul „Ce ai decis?” sau „Cât ai lucrat de fapt?”, ca să rămână un singur drum.
    private func raspunde(_ c: Nav.CerereUnul?, _ curent: CardUnul?) {
        guard let c else { return }
        nav.cerereUnul = nil
        if c == .esc && nav.timpDeschis { nav.timpDeschis = false; return }
        if c == .amDecis { if decide { termina(curent, cuText: true) }; return }
        if c == .dreapta || c == .stanga {
            guard let k = curent, !decide, corectura == nil, !nav.timpDeschis, !detaliu else { drag = .zero; return }
            if c == .dreapta { actiune(.gata, k) } else { actiune(stareCeas(k) == .oprit ? .nuAcum : .maiTarziu, k) }
            return
        }
        if c == .gata {
            if let k = curent, ceasId == k.id, !decide { actiune(.gata, k) }
            return
        }
        if decide { termina(curent, cuText: false) }
        else if corectura != nil { corectura = nil; dupaCorectura = nil }
        else if let c = curent, ceasId == c.id { actiune(.maiTarziu, c) }
        else { nav.fataAcum = .lista }
    }

    // MARK: Cardul curent

    private var ceasId: String? { nav.ceasTest?.id ?? store.sesiuneDeschisa?.id ?? nav.pauza }

    /// Ceasul are întâietate; apoi cardul ținut pe masă; altfel primul din pachet (Radu, secțiunea 2).
    private func alegeCurent(_ pachet: [CardUnul], _ el: [Element]) -> CardUnul? {
        if let id = ceasId {
            if let c = pachet.first(where: { $0.id == id }) { return c }
            if let c = store.pachet(FiltruUnul(ce: .toate, tot: true), elemente: el).first(where: { $0.id == id }) { return c }
        }
        if let id = nav.cardUnul, let c = pachet.first(where: { $0.id == id }) { return c }
        return pachet.first
    }

    private func stareCeas(_ c: CardUnul) -> BaraUnul.Ceas {
        guard ceasId == c.id else { return .oprit }
        return nav.pauza == c.id ? .pauza : .merge
    }

    // MARK: Masa: indiciile, pachetul din spate, cardul

    @ViewBuilder
    private func masa(_ c: CardUnul, rest: [CardUnul], lat: CGFloat, latCeas: CGFloat, inalt: CGFloat) -> some View {
        let ceas = stareCeas(c) != .oprit
        let latime = ceas ? latCeas : lat
        let d = dragTest ?? drag
        let prag: CGFloat = 140
        let p = min(1, abs(d.width) / prag)
        HStack(spacing: 0) {
            if !ceas { Indiciu(sus: "‹", text: "Nu acum", tasta: "←") { actiune(.nuAcum, c) }.transition(.opacity) }
            ZStack {
                if !ceas {
                    ForEach(Array([2, 1].filter { rest.count >= $0 }), id: \.self) { i in
                        let k = CGFloat(i) - (i == 1 ? CGFloat(p) : 0)
                        RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.97))
                            .overlay(RoundedRectangle(cornerRadius: 32).strokeBorder(.white.opacity(0.8)))
                            .scaleEffect(1 - 0.04 * k)
                            .offset(y: (inalt * 0.02 + 14) * k)   // marginea de jos iese ~14 pt pe carte
                            .opacity(i == 2 ? 0.45 : 0.75 + 0.25 * Double(p))
                    }
                    .transition(.opacity.combined(with: .offset(y: 30)))
                }
                CardMasa(c: c, ceas: stareCeas(c), lat: latime, inalt: inalt,
                         detaliu: $detaliu, decide: decide || decideTest, textDecis: textDecis, corectura: $corectura,
                         salveazaDecis: { termina(c, cuText: true) }, sariDecis: { termina(c, cuText: false) },
                         anuleazaDecis: { nav.decis.anuleaza() },
                         confirmaCorectura: confirmaCorectura, actiune: actiune)
                    .overlay(alignment: .top) { stampila(d, c) }
                    .scaleEffect(intrare * (ceas ? 1 : 1))
                    .rotationEffect(.degrees(reduceMotion ? 0 : rotIesire + Double(max(-8, min(8, d.width / 22)))), anchor: .bottom)
                    .offset(x: d.width + iesire.width, y: max(d.height, d.height * 0.2) + iesire.height + (1 - intrare) * 350)
                    .opacity(opIesire)
                    .gesture(ceas || decide ? nil : tras(c))
                    .background(Cadru(id: "rand-\(c.id)"))
            }
            .frame(width: latime, height: inalt)
            .animation(.spring(response: 0.45, dampingFraction: 0.88), value: ceas)
            // dreapta = Gata (Alex, 2026-12-18: „stânga = Nu acum, dreapta = done”); ceasul a rămas pe spațiu și pe butonul lui
            if !ceas { Indiciu(sus: "›", text: UnulContinut.numeGata(c), tasta: "→", culoare: c.decizie ? C.portocaliu : C.pro) { actiune(.gata, c) }.transition(.opacity) }
        }
    }

    /// „Gata”, „Am decis” sau „Am făcut partea mea”, după tipul cardului (indiciul din dreapta, butonul cu ceasul pornit).
    static func numeGata(_ c: CardUnul) -> String { c.e.parteaMea ? "Am făcut partea mea" : c.decizie ? "Am decis" : "Gata" }

    /// Ștampilele de gest (Ioana, secțiunea 4): doar cât tragi cardul.
    @ViewBuilder private func stampila(_ d: CGSize, _ c: CardUnul) -> some View {
        if !reduceMotion, d != .zero {
            let jos = d.height > 1.4 * abs(d.width) && d.height > 0
            let (t, col, rot, al): (String, Color, Double, Alignment) =
                jos ? ("RENUNȚ", C.text, 0, .top)
                : d.width > 0 ? (UnulContinut.numeGata(c).uppercased(), c.decizie ? C.portocaliu : C.pro, -8, .topLeading)
                : ("NU ACUM", C.text, 8, .topTrailing)
            let op = min(1, (jos ? d.height / 130 : abs(d.width) / 140))
            Text(t).font(F.inter(18, 700)).tracking(1.2).foregroundStyle(col)
                .padding(.horizontal, 16).frame(height: 44)
                .background(Capsule().fill(.white.opacity(0.85)))
                .background(.thinMaterial, in: Capsule())
                .overlay(Capsule().strokeBorder(.white))
                .rotationEffect(.degrees(rot))
                .padding(28)
                .frame(maxWidth: .infinity, alignment: al)
                .opacity(op)
                .allowsHitTesting(false)
        }
    }

    private func tras(_ c: CardUnul) -> some Gesture {
        DragGesture(minimumDistance: 6)
            .onChanged { v in
                drag = CGSize(width: v.translation.width, height: v.translation.height > 0 ? v.translation.height : v.translation.height * 0.2)
            }
            .onEnded { v in
                let dx = v.translation.width, dy = v.translation.height
                let vx = v.predictedEndTranslation.width - dx
                if dy > 130 && dy > 1.4 * abs(dx) { actiune(.renunt, c) }
                else if dx > 140 || vx > 260 { withAnimation(.spring(response: 0.35, dampingFraction: 0.72)) { drag = .zero }; actiune(.gata, c) }
                else if dx < -140 || vx < -260 { actiune(.nuAcum, c) }
                else { withAnimation(.spring(response: 0.35, dampingFraction: 0.72)) { drag = .zero } }
            }
    }

    /// Două degete pe trackpad (Alex, 2026-12-18): cardul urmărește degetele ca la tragerea cu mouse-ul; la ridicare, peste prag,
    /// același drum ca → / ← (`raspunde`, cererile .dreapta / .stanga), deci și cu ceasul pornit (→ = Gata, ← = Mai târziu).
    /// Nu face nimic cât e deschisă „Ce ai decis?”, „Cât ai lucrat de fapt?”, „Timp” sau „Tot textul”; derularea verticală trece mai departe.
    private func pornesteGlisarea() {
        let arc = Animation.spring(response: 0.35, dampingFraction: 0.72)
        glisare.porneste(
            activ: { nav.ecran == .acum && nav.fataAcum == .unul && !nav.cos && !decide && corectura == nil && !nav.timpDeschis && !detaliu },
            urmareste: { x in drag = CGSize(width: x, height: 0) },
            revine: { withAnimation(arc) { drag = .zero } },
            directie: { dreapta in
                if dreapta { withAnimation(arc) { drag = .zero } }
                nav.cerereUnul = dreapta ? .dreapta : .stanga
            })
    }

    // MARK: Tastele (Ioana, secțiunea 8)

    private func taste(_ k: KeyPress, _ c: CardUnul?) -> KeyPress.Result {
        guard let c, !decide, corectura == nil else { return .ignored }
        let ceas = stareCeas(c)
        switch k.key {
        case .rightArrow: actiune(.gata, c); return .handled      // dreapta = Gata, cu ceasul oprit sau pornit
        case .space:
            if ceas == .oprit { actiune(.incep, c) } else { actiune(ceas == .pauza ? .continua : .pauza, c) }
            return .handled
        case .leftArrow: actiune(ceas == .oprit ? .nuAcum : .maiTarziu, c); return .handled
        case .downArrow: if ceas == .oprit { actiune(.renunt, c); return .handled }; return .ignored
        case .return: actiune(.gata, c); return .handled
        case .upArrow: detaliu = true; return .handled
        default:
            if k.characters == "p", c.nuSeMaiLeaga, ceas == .oprit { actiune(.pastrez, c); return .handled }
        }
        return .ignored
    }

    // MARK: Acțiunile (Radu, secțiunea 5)

    enum Actiune { case incep, pauza, continua, gata, nuAcum, maiTarziu, renunt, pastrez, amana }

    private func actiune(_ a: Actiune, _ c: CardUnul) {
        let e = c.e
        let z = store.aziText
        inchisIntreTimp = false
        switch a {
        case .incep:
            guard ceasId == nil else { NSSound.beep(); return }
            do {
                let an = try store.incep(e)
                nav.anulari.append(an)
                AccessibilityNotification.Announcement("Ceasul a pornit: \(textCard(e))").post()
            } catch { NSSound.beep() }
        case .pauza:
            opreste(c) { nav.pauza = e.id }
        case .continua:
            do { try store.continua(e.id); nav.pauza = nil } catch { NSSound.beep() }
        case .gata:
            // o decizie întreabă întâi „Ce ai decis?”; fereastra scrie apoi direct (termina → faGata), nu mai trece pe aici
            if c.decizie { nav.decis.deschide(e.id); nav.cardUnul = e.id; return }
            faGata(c, decis: "")
        case .nuAcum, .maiTarziu:
            let dupa = {
                let min = store.minuteLucrate(e.id)
                nav.pauza = nil
                pleaca(dx: -1, dy: 0) {
                    // „Nu acum” se scrie în date (nu_acum, nu_acum_la; Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”);
                    // „Mai târziu” (Esc cu ceasul pornit, după ce ai lucrat) rămâne doar pentru azi, în preferința aplicației
                    var an = Scrieri.Anulare(id: e.id, fel: .nuAcum, stareDinainte: "", rand: nil, text: e.text)
                    if a == .nuAcum { do { if let w = try store.nuAcum(e) { an = w } } catch { NSSound.beep() } }
                    nav.nuAcum[e.id] = z
                    nav.noteaza(.init(id: e.id, fel: a == .maiTarziu ? .maiTarziu : .nuAcum, minute: min), azi: z)
                    nav.anulari.append(an)
                }
            }
            if store.sesiuneDeschisa?.id == e.id { opreste(c, dupa) } else { dupa() }
        case .renunt:
            guard ceasId != e.id else { return }
            // un card de pe board se lasă pe Trello (ședința), nu aici
            guard e.sursa == "destinatie" else { NSSound.beep(); return }
            pleaca(dx: 0, dy: 1) {
                do {
                    let an = try store.lasa(e, nota: Scrieri.notaRenunt + (c.nuSeMaiLeaga ? "; nu se mai leagă de obiective" : ""))
                    nav.anulari.append(an)
                    nav.arataToast("Lăsat", an)
                    nav.noteaza(.init(id: e.id, fel: .renuntat), azi: z)
                    AccessibilityNotification.Announcement("Lăsat: \(textCard(e))").post()
                } catch { NSSound.beep() }
            }
        case .pastrez:
            do {
                let an = try store.pastreaza(e)
                nav.anulari.append(an)
                nav.cardUnul = nil
                nav.arataToast("Îl păstrezi", an)
            } catch { NSSound.beep() }
        case .amana:
            guard e.sursa == "destinatie" else { NSSound.beep(); return }
            pleaca(dx: -1, dy: 0) { ActiuniAcum.amana(e, store: store, nav: nav, reduceMotion: reduceMotion) }
        }
        anuntaUrmatorul()
    }

    private func textCard(_ e: Element) -> String { e.text }

    /// Oprirea ceasului; ceasul uitat (peste 3 h sau din altă zi) cere întâi „Cât ai lucrat de fapt?”.
    private func opreste(_ c: CardUnul, pastreazaScurt: Bool = false, _ apoi: @escaping () -> Void) {
        if let m = store.minuteCeasUitat {
            corectura = String(m)
            dupaCorectura = apoi
            return
        }
        do { try store.opresteCeasul(pastreazaScurt: pastreazaScurt); apoi() } catch { NSSound.beep() }
    }
    private func confirmaCorectura() {
        guard let m = corectura.flatMap({ Int($0.trimmingCharacters(in: .whitespaces)) }) else { NSSound.beep(); return }
        do { try store.opresteCeasul(minute: m) } catch { NSSound.beep(); return }
        corectura = nil
        dupaCorectura?(); dupaCorectura = nil
    }

    /// „Ce ai decis?”: ↩ / „Am decis” salvează textul, Esc / „Sari peste” fără text; apoi Gata, direct (nu prin `actiune(.gata)`,
    /// care la o decizie ar redeschide fereastra goală: bugul din 2026-12-18). O a doua apăsare nu mai face nimic.
    private func termina(_ c: CardUnul?, cuText: Bool) {
        guard let c, nav.decis.id == c.id else { nav.decis.anuleaza(); return }
        guard let t = cuText ? nav.decis.amDecis() : nav.decis.sariPeste() else { return }
        faGata(c, decis: t)
        anuntaUrmatorul()
    }

    /// Gata (sau „Am făcut partea mea”), cu textul deciziei; oprește întâi ceasul, dacă merge pe card.
    private func faGata(_ c: CardUnul, decis: String) {
        let e = c.e
        let min0 = store.minuteLucrate(e.id)
        let fa = {
            let min = store.minuteLucrate(e.id)
            nav.pauza = nil
            pleacaInVas(c, decis: decis, minute: max(min, min0))
        }
        if store.sesiuneDeschisa?.id == e.id { opreste(c, pastreazaScurt: c.decizie, fa) } else { fa() }
    }

    /// Cardul pleacă (stânga = Nu acum, jos = Renunț), apoi se scrie, apoi următorul urcă din pachet.
    private func pleaca(dx: CGFloat, dy: CGFloat, _ scrie: @escaping () -> Void) {
        let durata = reduceMotion ? 0.2 : 0.3
        withAnimation(.easeIn(duration: durata)) {
            if reduceMotion { opIesire = 0 }
            else if dy > 0 { iesire = CGSize(width: drag.width, height: 160); opIesire = 0; intrare = 0.92 }
            else { iesire = CGSize(width: dx * 1500, height: drag.height); rotIesire = Double(dx) * 12 }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + durata) {
            scrie()
            urmatorul()
        }
    }

    private func urmatorul() {
        var t = Transaction(); t.disablesAnimations = true
        withTransaction(t) { drag = .zero; iesire = .zero; rotIesire = 0; nav.cardUnul = nil; intrare = reduceMotion ? 1 : 0.96; opIesire = reduceMotion ? 0 : 1 }
        withAnimation(reduceMotion ? .easeOut(duration: 0.2) : .spring(response: 0.42, dampingFraction: 0.86)) { intrare = 1; opIesire = 1 }
    }

    /// Gata (Ioana 6.4): bifa, picătura spre vasul mic din antet, valul, toast-ul; apoi următorul card.
    private func pleacaInVas(_ c: CardUnul, decis: String, minute: Int) {
        let e = c.e
        let z = store.aziText
        let scrie: () -> Void = {
            do {
                let an = try store.gataUnul(e, decis: c.decizie ? decis : nil)
                nav.anulari.append(an)
                let t = AntetAcum.scurt(textCard(e))
                nav.arataToast(e.parteaMea ? "Ai făcut partea ta: \(t)" : "Gata: \(t)" + (minute > 0 ? " · \(Timp.durata(minute))" : ""), an)
                nav.noteaza(.init(id: e.id, fel: e.parteaMea ? .parteaMea : .gata, minute: minute), azi: z)
                AccessibilityNotification.Announcement("Făcut: \(textCard(e))").post()
            } catch { NSSound.beep() }
        }
        if reduceMotion || e.parteaMea {
            withAnimation(.easeOut(duration: 0.25)) { opIesire = 0 }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { scrie(); urmatorul() }
            return
        }
        withAnimation(.easeOut(duration: 0.3)) { cel.inCurs.insert(e.id) }
        DispatchQueue.main.asyncAfter(deadline: .now() + Celebrare.umplere) {
            let de = CadreAcum.r["rand-\(e.id)"].map { CGPoint(x: $0.midX, y: $0.midY) } ?? .zero
            if cel.nivelVechi == nil { cel.nivelVechi = CardVas.fractii(store: store, filtru: Filtru()).0 }
            cel.inZbor += 1
            cel.picaturi.append(.init(id: e.id, de: de, culoare: Celebrare.culoare(e.categorie), start: Date()))
            withAnimation(.easeIn(duration: 0.25)) { intrare = 0.2; opIesire = 0 }
            scrie()
            cel.inCurs.remove(e.id)
            DispatchQueue.main.asyncAfter(deadline: .now() + Celebrare.zbor) {
                cel.picaturi.removeAll { $0.id == e.id }
                cel.inZbor -= 1
                NSHapticFeedbackManager.defaultPerformer.perform(.levelChange, performanceTime: .now)
                withAnimation(.easeOut(duration: 0.4)) { cel.aterizare = Date(); if cel.inZbor == 0 { cel.nivelVechi = nil } }
                urmatorul()
            }
        }
    }

    private func anuntaUrmatorul() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
            let z = store.aziText
            let p = store.pachet(nav.filtruUnul).filter { nav.nuAcum[$0.id] != z }
            guard let c = p.first(where: { $0.id == nav.cardUnul }) ?? p.first else { return }
            let n = nav.rezultate(azi: z).count
            AccessibilityNotification.Announcement("Următorul: \(textCard(c.e)). \(n + 1) din \(n + p.count).").post()
        }
    }
}

// MARK: - Antetul: eticheta, propoziția, vasul mic, contorul cu puncte

struct AntetUnul: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var curent: CardUnul?
    var rest: Int
    var rezultate: [Nav.RezultatUnul]
    var cel: Celebrare
    var elemente: [Element]
    var ceasPornit: Bool
    var filtre: ContoareUnul

    var body: some View {
        HStack(alignment: .top, spacing: 24) {
            // Ioana (2026-12-20): rândul 1 = filtrele și Timp, rândul 2 = propoziția; data stă sub „1 din N”
            VStack(alignment: .leading, spacing: 10) {
                // Azi / Tot × categoria × departamentul (Alex, 2026-12-20), cu numerele lor; în fereastra îngustă întâi doar numărul
                // celui ales, apoi niciunul, ca rândul să nu împingă antetul afară din ecran
                ViewThatFits(in: .horizontal) {
                    randFiltre(.toate)
                    randFiltre(.ales)
                    randFiltre(.niciunul)
                }
                .zIndex(1)      // lista departamentelor (în captură) trece peste propoziție
                Text(propozitie).font(F.sora(nav.totUnul ? 30 : 40, 300)).foregroundStyle(C.text).lineLimit(1).minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            contor.fixedSize()
        }
    }

    private func randFiltre(_ numere: Numere) -> some View {
        HStack(spacing: 10) {
            ComutatorScop(filtre: filtre, numere: numere)
            ComutatorPachet(filtre: filtre, numere: numere)
            FiltruDepartament(filtre: filtre, numere: numere)
            Button { nav.timpDeschis = true } label: {
                HStack(spacing: 6) {
                    Image(systemName: "clock").font(.system(size: 15, weight: .medium))
                    Text("Timp").font(F.inter(15, 600))
                }
                .foregroundStyle(C.pro).padding(.horizontal, 12).frame(height: 36)
                .background(Capsule().fill(C.pro.opacity(0.08))).contentShape(Capsule())
            }
            .buttonStyle(.plain)
            .help("Unde s-a dus timpul: săptămâna, luna, pe obiective și pe task-uri")
        }
        .fixedSize()
    }

    private var total: Int { rezultate.count + rest + (curent == nil ? 0 : 1) }

    /// „duminică, 20.12”
    private var ziua: String {
        let z = store.aziText
        return "\((Zile.ziua(z).components(separatedBy: ",").first ?? "").lowercased()), \(Zile.scurt(z))"
    }

    /// Ioana 2.1
    private var propozitie: String {
        if ceasPornit { return "Lucrezi la unul. Restul așteaptă." }
        if total == 0 { return "Nimic nu așteaptă o alegere acum." }
        if curent == nil { return "Ai trecut prin tot." }
        let n = rest + 1
        if nav.totUnul { return n == 1 ? "Un pas deschis. Alege-l." : "\(n) pași deschiși. Alege unul." }
        if rezultate.isEmpty { return n == 1 ? "Un pas așteaptă o alegere. Începe cu el." : "\(n) pași așteaptă o alegere. Începe cu unul." }
        return n == 1 ? "Mai e unul. Unul câte unul." : "Mai sunt \(n). Unul câte unul."
    }

    private var contor: some View {
        let (fr, _) = CardVas.fractii(store: store, filtru: Filtru(), elemente: elemente)
        var arata = fr
        // ce a făcut Alex azi, pe toate categoriile (nu pașii închiși de agenți), oricare ar fi comutatorul
        let azi = store.facute(Filtru(), perioada: "azi", elemente: elemente).aleTale
        var gata = azi
        if let v = cel.nivelVechi { arata = v; gata = azi - cel.inZbor }
        return VStack(alignment: .trailing, spacing: 8) {
            HStack(alignment: .center, spacing: 12) {
                VasViu(fr: arata, cel: cel, diametru: 56).fixedSize().background(Cadru(id: "vas"))
                Text("\(gata)").font(F.sora(32, 250)).monospacedDigit().foregroundStyle(C.pro)
                    .contentTransition(reduceMotion ? .identity : .numericText(value: Double(gata)))
                Text("gata azi").font(F.inter(16)).foregroundStyle(C.muted)
            }
            if total > 0 {
                HStack(spacing: 10) {
                    Text("\(min(total, rezultate.count + 1)) din \(total)").font(F.inter(16)).monospacedDigit().foregroundStyle(C.text)
                    PuncteUnul(rezultate: rezultate, curent: curent != nil, rest: rest)
                }
            }
            Text(ziua).font(F.inter(15)).foregroundStyle(C.muted)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(gata) gata azi. \(min(total, rezultate.count + 1)) din \(total).")
    }
}

/// Profesional · Personal · Toate (Radu, secțiunea 1), ținut minte în preferințe.
struct ComutatorPachet: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var filtre: ContoareUnul
    var numere: Numere = .toate
    var body: some View {
        Segmente(optiuni: CePachet.allCases.map { ($0, $0.eticheta, filtre.ce[$0] ?? 0) }, ales: nav.cePachet, numere: numere) { c in
            nav.cePachet = c; nav.cardUnul = nil
            // un departament care nu are carduri în categoria nouă nu mai rămâne ales
            if let d = nav.departamentUnul, store.pachet(FiltruUnul(ce: c, departament: d, tot: nav.totUnul), cuNuAcumAzi: true).isEmpty { nav.departamentUnul = nil }
        }
    }
}

/// Azi (pachetul de acum, ce stă la Alex) / Tot (tot ce e deschis, al oricui, din toate lunile și de pe board-uri).
struct ComutatorScop: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var filtre: ContoareUnul
    var numere: Numere = .toate
    var body: some View {
        Segmente(optiuni: [(false, "Azi", filtre.azi), (true, "Tot", filtre.tot)], ales: nav.totUnul, numere: numere) { t in
            nav.totUnul = t; nav.cardUnul = nil
            if let d = nav.departamentUnul, store.pachet(FiltruUnul(ce: .toate, departament: d, tot: t), cuNuAcumAzi: true).isEmpty { nav.departamentUnul = nil }
            else if nav.departamentUnul != nil { nav.cePachet = store.ceCuDepartament(nav.filtruUnul) }
        }
        .help("Azi: ce e la tine acum. Tot: tot ce e deschis, al oricui, din toate lunile, de pe board-uri și din planul de social media.")
    }
}

/// Câte numere arată rândul filtrelor (treptele din ViewThatFits, Ioana): toate, doar al celui ales, niciunul.
enum Numere { case toate, ales, niciunul
    func arata(_ ales: Bool) -> Bool { self == .toate || (self == .ales && ales) }
}

/// Un comutator în capsulă, cu numărul de carduri lângă fiecare opțiune.
struct Segmente<T: Hashable>: View {
    var optiuni: [(T, String, Int)]
    var ales: T
    var numere: Numere = .toate
    var alege: (T) -> Void
    var body: some View {
        HStack(spacing: 2) {
            ForEach(optiuni, id: \.0) { o in
                let on = ales == o.0
                Button { alege(o.0) } label: {
                    HStack(spacing: 6) {
                        Text(o.1).font(F.inter(15, on ? 650 : 500)).foregroundStyle(on ? C.text : C.muted)
                        if numere.arata(on) { Text("\(o.2)").font(F.inter(14, 500)).monospacedDigit().foregroundStyle(C.muted.opacity(on ? 1 : 0.8)) }
                    }
                    .padding(.horizontal, 12).frame(height: 30)
                    .background { if on { Capsule().fill(.white).shadow(color: .black.opacity(0.08), radius: 3, y: 1) } }
                    .contentShape(Capsule())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(3)
        .background(Capsule().fill(C.text.opacity(0.05)))
        .fixedSize()
    }
}

/// Numerele de pe filtre, calculate o dată pe pagină: Azi / Tot (cu categoria și departamentul alese), categoriile (cu Azi/Tot și
/// departamentul), departamentele (cu Azi/Tot, pe toate categoriile, ca `departamenteUnul` din acum.mjs). Fără „Nu acum” de azi.
struct ContoareUnul {
    var azi = 0, tot = 0
    var ce: [CePachet: Int] = [:]
    var departamente: [Store.DepartamentUnul] = []
    var totalDepartamente = 0

    @MainActor
    static func calculeaza(store: Store, nav: Nav, elemente el: [Element]) -> ContoareUnul {
        let z = store.aziText
        let f = nav.filtruUnul
        let vazut = { (c: CardUnul) in nav.nuAcum[c.id] != z }
        let baza = store.pachet(FiltruUnul(ce: .toate, tot: f.tot), elemente: el).filter(vazut)
        let alt = store.pachet(FiltruUnul(ce: f.ce, departament: f.departament, tot: !f.tot), elemente: el).filter(vazut).count
        var r = ContoareUnul()
        let inDep = baza.filter { f.departament == nil || $0.e.departament == f.departament }
        for c in CePachet.allCases { r.ce[c] = inDep.filter { c.categorii.contains($0.e.categorie) }.count }
        let acum = r.ce[f.ce] ?? 0
        (r.azi, r.tot) = f.tot ? (alt, acum) : (acum, alt)
        // lista: doar departamentele categoriei alese (Ioana: pe Profesional, „Personal” nu apare)
        let inCe = baza.filter { f.ce.categorii.contains($0.e.categorie) }
        r.departamente = store.departamenteUnul(inCe)
        r.totalDepartamente = inCe.count
        return r
    }
}

/// Departamentul (Alex, 2026-12-20: „Dacă vreau să lucrez doar la task-uri dintr-un anumit domeniu”): un buton cu lista
/// departamentelor care au carduri acum, cu numărul lor. Ales: cardurile lui; dacă are și din altă categorie, categoria trece pe Toate.
struct FiltruDepartament: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var filtre: ContoareUnul
    var numere: Numere = .toate

    var body: some View {
        @Bindable var nav = nav
        let d = nav.departamentUnul
        Button { nav.departamenteDeschis.toggle() } label: {
            HStack(spacing: 6) {
                Text(d.map { store.numeDepartamentUnul($0) } ?? "Departament").font(F.inter(15, d == nil ? 500 : 650))
                    .foregroundStyle(d == nil ? C.muted : C.text)
                if let d, numere != .niciunul { Text("\(filtre.departamente.first { $0.id == d }?.n ?? 0)").font(F.inter(14, 500)).monospacedDigit().foregroundStyle(C.muted) }
                Image(systemName: "chevron.down").font(.system(size: 11, weight: .semibold)).foregroundStyle(C.muted)
            }
            .padding(.horizontal, 14).frame(height: 36)
            .background(Capsule().fill(d == nil ? C.text.opacity(0.05) : .white))
            .overlay { if d != nil { Capsule().strokeBorder(C.pro.opacity(0.35)) } }
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .fixedSize()
        .help("Lucrezi doar pe un departament")
        .popover(isPresented: captura ? .constant(false) : $nav.departamenteDeschis, arrowEdge: .bottom) { lista }
        // fără ecran, popover-ul nu se desenează: în captură, lista stă sub buton
        .overlay(alignment: .topLeading) { if captura && nav.departamenteDeschis { lista.background(panou).offset(y: 44).fixedSize() } }
    }

    private var panou: some View {
        RoundedRectangle(cornerRadius: 14).fill(.white).shadow(color: .black.opacity(0.12), radius: 14, y: 6)
    }

    /// Departamentele cu carduri; cel ales rămâne în listă și cu zero carduri.
    private var randuri: [Store.DepartamentUnul] {
        guard let d = nav.departamentUnul, !filtre.departamente.contains(where: { $0.id == d }) else { return filtre.departamente }
        return filtre.departamente + [Store.DepartamentUnul(id: d, nume: store.numeDepartamentUnul(d), n: 0)]
    }

    private var lista: some View {
        VStack(alignment: .leading, spacing: 2) {
            let business = Set(store.businessuri.map(\.id))
            let randuri = self.randuri
            rand(nil, "Toate", filtre.totalDepartamente)
            Divider().padding(.vertical, 4)
            ForEach(Array(randuri.enumerated()), id: \.element.id) { i, x in
                // o linie înainte de primul business și una după ultimul
                if i > 0, business.contains(x.id) != business.contains(randuri[i - 1].id) { Divider().padding(.vertical, 4) }
                rand(x.id, x.nume, x.n)
            }
        }
        .padding(8)
        .frame(width: 300)
    }

    private func rand(_ id: String?, _ nume: String, _ n: Int) -> some View {
        let on = nav.departamentUnul == id
        return Button {
            nav.departamentUnul = id
            if id != nil { nav.cePachet = store.ceCuDepartament(nav.filtruUnul) }
            nav.cardUnul = nil
            nav.departamenteDeschis = false
        } label: {
            HStack(spacing: 10) {
                Image(systemName: "checkmark").font(.system(size: 12, weight: .bold)).foregroundStyle(C.pro).opacity(on ? 1 : 0)
                Text(nume).font(F.inter(15, on ? 650 : 450)).foregroundStyle(C.text).lineLimit(1)
                Spacer(minLength: 12)
                Text("\(n)").font(F.inter(14, 500)).monospacedDigit().foregroundStyle(C.muted)
            }
            .padding(.horizontal, 10).frame(height: 32)
            .background(RoundedRectangle(cornerRadius: 8).fill(on ? C.pro.opacity(0.07) : .clear))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// Punctele pachetului (Ioana 2.1): rezultatele trecerii, cardul curent, cele de văzut. Peste 24, o bară de 160 pt, umplută cât e gata.
struct PuncteUnul: View {
    var rezultate: [Nav.RezultatUnul]
    var curent: Bool
    var rest: Int

    enum P { case vazut, curent, gata, nuAcum, renuntat }
    private var puncte: [P] {
        rezultate.map { r -> P in
            switch r.fel { case .gata, .parteaMea: .gata; case .nuAcum, .maiTarziu: .nuAcum; case .renuntat: .renuntat }
        } + (curent ? [.curent] : []) + Array(repeating: .vazut, count: rest)
    }

    var body: some View {
        let p = puncte
        if p.count > 24 {
            // peste 24 (Ioana, 2026-12-20): o bară fixă, umplută cât e gata din total
            let gata = CGFloat(p.filter { $0 == .gata }.count) / CGFloat(p.count)
            Capsule().fill(C.text.opacity(0.08)).frame(width: 160, height: 4)
                .overlay(alignment: .leading) { Capsule().fill(C.pro).frame(width: 160 * gata, height: 4) }
        } else {
            HStack(spacing: 5) { ForEach(Array(p.enumerated()), id: \.offset) { _, x in punct(x) } }
        }
    }

    private func culoare(_ x: P) -> Color {
        switch x { case .vazut: C.pro.opacity(0.18); case .curent, .gata: C.pro; case .nuAcum: C.muted.opacity(0.35); case .renuntat: C.muted.opacity(0.2) }
    }

    @ViewBuilder private func punct(_ x: P) -> some View {
        switch x {
        case .vazut: Circle().strokeBorder(C.pro.opacity(0.35), lineWidth: 1.5).frame(width: 10, height: 10)
        case .curent: Circle().fill(C.pro).frame(width: 10, height: 10).background(Circle().stroke(C.pro.opacity(0.3), lineWidth: 3))
        case .gata: Circle().fill(C.pro).frame(width: 10, height: 10)
        case .nuAcum: Circle().fill(C.muted.opacity(0.35)).frame(width: 10, height: 10)
        case .renuntat: Capsule().fill(C.muted.opacity(0.5)).frame(width: 10, height: 2.5).frame(height: 10)
        }
    }
}

/// Indiciile laterale (Ioana, secțiunea 4): butoane cu țintă de 120 × 160.
struct Indiciu: View {
    var sus: String
    var text: String
    var tasta: String
    var culoare: Color = C.muted
    var fa: () -> Void
    var body: some View {
        Button(action: fa) {
            VStack(spacing: 6) {
                Text(sus).font(F.sora(40, 200)).foregroundStyle(culoare.opacity(0.5))
                Text(text).font(F.inter(16, culoare == C.muted ? 400 : 600)).foregroundStyle(culoare).multilineTextAlignment(.center)
                Text(tasta).font(F.inter(15)).foregroundStyle(C.muted.opacity(0.7))
                    .padding(.horizontal, 8).padding(.vertical, 2).background(Capsule().fill(C.text.opacity(0.06)))
            }
            .frame(width: 120, height: 160)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .frame(width: 140)
    }
}

/// Fundalul care respiră cât merge ceasul (Ioana 6.3, punctul 5): ±6 %, perioadă 8 s. Oprit la Reduce Motion.
struct Respiratie: View {
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 20)) { tl in
            let f = 0.5 + 0.5 * sin(tl.date.timeIntervalSinceReferenceDate * 2 * .pi / 8)
            ZStack {
                RadialGradient(colors: [C.cer.opacity(0.06 + 0.06 * f), .clear], center: .topTrailing, startRadius: 0, endRadius: 620)
                RadialGradient(colors: [C.piersica.opacity(0.06 + 0.06 * (1 - f)), .clear], center: .bottomLeading, startRadius: 0, endRadius: 640)
            }
            .allowsHitTesting(false)
        }
        .ignoresSafeArea()
    }
}

/// Vederea „Timp” peste pagină: un voal deschis la culoare și panoul centrat. Clic pe voal sau Esc o închide.
/// Voalul acoperă aproape tot (Ioana: cardul și bara de acțiuni nu se mai citesc de sub panou), iar bara se ascunde.
struct PanouTimp: View {
    @Environment(Nav.self) private var nav
    static let voal = 0.9
    var body: some View {
        ZStack {
            C.bg.opacity(PanouTimp.voal).ignoresSafeArea().contentShape(Rectangle()).onTapGesture { nav.timpDeschis = false }
            ScrollView { VedereTimp().padding(.vertical, 30) }.scrollIndicators(.hidden).frame(maxWidth: .infinity)
        }
    }
}
