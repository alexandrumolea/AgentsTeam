import SwiftUI
import CoreGraphics

/// ⌘3 de la zero (Alex, 2026-12-19): „Viziune și misiune” și obiectivele confirmate, din destinatie.json › obiective_noi.
/// Designul: team/ioana/documente/destinatie-obiective-2026-12/spec.md, cu ce a cerut Alex după schiță:
/// cele trei idei stau în trei carduri separate, pe un rând (nu un singur panou), fără bulinele colorate din stânga.
/// Fiecare card are toate trei luminile (cer, piersică, lavandă), așezate puțin diferit; „Fac” e în albastru.
/// Planșa e 1440 × 848 și se scalează cu fereastra (s), ca DestinatieView. Totul se calculează din t (secunde de la intrare),
/// ca să meargă cadru cu cadru în capturi (DESTINATIE_CADRU=<t>).
struct ObiectiveView: View {
    @Environment(Store.self) private var store
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @State private var start = Date()
    @State private var introGata = false
    @State private var vazute: Set<String>?
    @State private var noi: Set<String> = []

    /// Sfârșitul intrării (spec 9: totul se termină sub 1,5 s).
    static let final = 1.5
    /// t fixat: în capturi (starea finală sau DESTINATIE_CADRU) și cu DESTINATIE_CADRU în aplicație.
    static var tFix: Double? {
        if let c = ProcessInfo.processInfo.environment["DESTINATIE_CADRU"], let v = Double(c) { return v }
        return FaraFereastra.captura != nil ? final : nil
    }
    /// Captură: `--obiectiv-nou <nr>` desenează cardul cu numărul acela cu conturul de „tocmai adăugat”.
    static var nouCaptura: Int? { FaraFereastra.valoare("--obiectiv-nou").flatMap { Int($0) } }

    /// Captură: `--fara-transparenta` desenează ca sub Reduce Transparency (lumini la 35 %, voal alb 92 %, fără granulație).
    static var faraTransparentaCaptura: Bool { FaraFereastra.args.contains("--fara-transparenta") }

    static func cheie(_ o: ObiectiveNoi.Obiectiv) -> String { o.id ?? o.titlu }

    var body: some View {
        GeometryReader { g in
            let s = min(g.size.width / 1440, g.size.height / 848)
            if let o = store.destinatie?.obiective_noi {
                let fix = ObiectiveView.tFix ?? (reduceMotion ? ObiectiveView.final : nil)
                TimelineView(.animation(minimumInterval: 1 / 60, paused: fix != nil || introGata)) { ctx in
                    let t = fix ?? (introGata ? ObiectiveView.final : ctx.date.timeIntervalSince(start))
                    PaginaObiective(o: o, s: s, marime: g.size, t: t, noi: noiAfisate(o),
                                    transparenta: !(reduceTransparency || ObiectiveView.faraTransparentaCaptura), respira: fix == nil)
                }
            }
        }
        .onAppear {
            start = Date()
            vazute = Set(chei)
            DispatchQueue.main.asyncAfter(deadline: .now() + ObiectiveView.final + 0.1) { introGata = true }
        }
        .onChange(of: chei) { _, nou in
            // Un obiectiv scris de Tudor apare singur (Store citește discul la 1,5 s), cu conturul albastru 2,5 s.
            let deja = vazute ?? Set(nou)
            let adaugate = Set(nou).subtracting(deja)
            vazute = deja.union(nou)
            guard !adaugate.isEmpty else { return }
            noi.formUnion(adaugate)
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) {
                withAnimation(.easeOut(duration: 0.6)) { noi.subtract(adaugate) }
            }
        }
    }

    private var chei: [String] { (store.destinatie?.obiective_noi?.obiective ?? []).map(ObiectiveView.cheie) }

    private func noiAfisate(_ o: ObiectiveNoi) -> Set<String> {
        if let n = ObiectiveView.nouCaptura, n >= 1, n <= o.obiective.count { return [ObiectiveView.cheie(o.obiective[n - 1])] }
        return noi
    }

    /// easeOut între `intarziere` și `intarziere + durata`.
    static func p(_ t: Double, _ intarziere: Double, _ durata: Double) -> Double {
        let x = min(1, max(0, (t - intarziere) / durata))
        return 1 - pow(1 - x, 3)
    }
}

/// Cele trei așezări după numărul de obiective (spec 4), cu viziunea în trei carduri.
struct AsezareObiective: Equatable {
    var tip: Int            // 0 = fără obiective, 1 = un rând (1–4), 2 = compact (5+)
    var font: CGFloat       // textul viziunii
    var pad: CGFloat        // spațiul din cardul viziunii
    var raza: CGFloat       // raza luminii
    var titlu: CGFloat      // titlul obiectivului
    var compact: Bool { tip == 2 }

    init(_ n: Int, propozitii: Int) {
        switch n {
        case 0: self = AsezareObiective(tip: 0, font: 38, pad: 40, raza: 260, titlu: 24)
        case 1...4: self = AsezareObiective(tip: 1, font: 31, pad: 34, raza: 225, titlu: 24)
        default: self = AsezareObiective(tip: 2, font: 26, pad: 28, raza: 195, titlu: 21)
        }
        // patru idei pe un rând: cardurile sunt mai înguste, deci textul scade
        if propozitii >= 4 { font *= 0.84; pad *= 0.85 }
    }
    private init(tip: Int, font: CGFloat, pad: CGFloat, raza: CGFloat, titlu: CGFloat) {
        self.tip = tip; self.font = font; self.pad = pad; self.raza = raza; self.titlu = titlu
    }
}

struct PaginaObiective: View {
    var o: ObiectiveNoi
    var s: CGFloat
    var marime: CGSize
    var t: Double
    var noi: Set<String>
    var transparenta: Bool
    var respira: Bool

    var body: some View {
        let n = o.obiective.count
        let A = AsezareObiective(n, propozitii: o.viziune.count)
        let latime = marime.width - 190 * s
        let continut = VStack(alignment: .leading, spacing: 0) {
            eticheta
            if A.tip == 0 { Spacer(minLength: 16 * s) }
            viziune(A).padding(.top, 16 * s)
            if A.tip == 0 {
                Text("Obiectivele apar aici pe rând, pe măsură ce le confirmi.")
                    .font(F.inter(17 * s)).foregroundStyle(C.muted)
                    .padding(.top, 26 * s)
                    .opacity(ObiectiveView.p(t, 0.5, 0.45))
                Spacer(minLength: 16 * s)
            } else {
                obiective(A, latime: latime).padding(.top, (A.compact ? 28 : 36) * s)
            }
        }
        .padding(.leading, 100 * s).padding(.trailing, 90 * s)
        .padding(.top, 26 * s).padding(.bottom, 34 * s)

        Group {
            if n >= 7 {
                ScrollView { continut.frame(width: marime.width, alignment: .topLeading) }
            } else {
                // Dacă textul nu încape (fereastră foarte joasă), pagina se derulează în loc să taie.
                ViewThatFits(in: .vertical) {
                    continut.frame(width: marime.width, height: marime.height, alignment: .topLeading)
                    ScrollView { continut.frame(width: marime.width, alignment: .topLeading) }
                }
            }
        }
        .id(A.tip)
        .transition(.opacity)
        .animation(.easeInOut(duration: 0.35), value: A.tip)
    }

    // MARK: Eticheta: „Viziune și misiune · revizuită pe 19 decembrie 2026”

    private var eticheta: some View {
        HStack(spacing: 0) {
            Lab(text: "Viziune și misiune", color: C.text)
            if let r = o.revizuit { Lab(text: " · revizuită pe \(Zile.lung(r))") }
        }
        .scaleEffect(max(s, 0.85), anchor: .leading)
        .accessibilityElement(children: .combine)
    }

    // MARK: Viziune și misiune: trei carduri de sticlă, fiecare cu toate trei luminile

    private func viziune(_ A: AsezareObiective) -> some View {
        HStack(alignment: .top, spacing: 18 * s) {
            ForEach(Array(o.viziune.prefix(4).enumerated()), id: \.offset) { i, fraza in
                CardViziune(fraza: fraza, i: i, s: s, A: A, t: t, transparenta: transparenta, respira: respira)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .fixedSize(horizontal: false, vertical: true)
    }

    // MARK: Cum ajung acolo

    @ViewBuilder
    private func obiective(_ A: AsezareObiective, latime: CGFloat) -> some View {
        let n = o.obiective.count
        let gap = (A.compact ? 16 : 18) * s
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 0) {
                Lab(text: "Cum ajung acolo · ")
                Lab(text: n == 1 ? "1 obiectiv" : "\(n) obiective", color: C.text)
            }
            .scaleEffect(max(s, 0.85), anchor: .leading)
            .accessibilityElement(children: .combine)
            let coloane = A.compact ? 3 : n
            let col: CGFloat = A.compact || n == 4 ? (latime - gap * CGFloat(coloane - 1)) / CGFloat(coloane)
                : min(400 * s, (latime - gap * CGFloat(coloane - 1)) / CGFloat(coloane))
            let randuri = stride(from: 0, to: n, by: coloane).map { Array($0..<min(n, $0 + coloane)) }
            VStack(alignment: .leading, spacing: gap) {
                ForEach(randuri, id: \.self) { r in
                    HStack(alignment: .top, spacing: gap) {
                        ForEach(r, id: \.self) { i in
                            let ob = o.obiective[i]
                            CardObiectiv(ob: ob, nr: i + 1, s: s, A: A, nou: noi.contains(ObiectiveView.cheie(ob)))
                                .frame(width: col)
                                .frame(maxHeight: .infinity)
                                .opacity(ObiectiveView.p(t, 0.5 + 0.06 * Double(min(i, 8)), 0.45))
                                .offset(y: 12 * s * (1 - ObiectiveView.p(t, 0.5 + 0.06 * Double(min(i, 8)), 0.45)))
                                .transition(.asymmetric(
                                    insertion: .scale(scale: 0.96).combined(with: .opacity).combined(with: .offset(y: 12 * s)),
                                    removal: .opacity.animation(.easeOut(duration: 0.3))))
                        }
                    }
                    .fixedSize(horizontal: false, vertical: true)
                }
            }
            .padding(.top, 14 * s)
            .animation(.spring(response: 0.5, dampingFraction: 0.85), value: o.obiective.map(ObiectiveView.cheie))
        }
    }
}

/// Un card „Viziune și misiune”: sticlă albă, o lumină în dreapta, voal alb sub text, granulație fină.
struct CardViziune: View {
    var fraza: String
    var i: Int
    var s: CGFloat
    var A: AsezareObiective
    var t: Double
    var transparenta: Bool
    var respira: Bool

    /// Toate trei luminile pe fiecare card (Alex, 2026-12-19: „fiecare card să aibă acel background cu toate cele 3 culori”),
    /// în aceeași ordine de sus în jos ca panoul din schiță (cer, piersică, lavandă), deci cele trei carduri se citesc ca un set.
    static let lumini = [C.cer, C.piersica, C.lavanda]
    /// Locul fiecărei lumini (x, y din card), puțin altfel pe fiecare card, ca să nu fie trei copii identice.
    /// Toate stau în dreapta (x ≥ 0,6), unde voalul e subțire; textul rămâne pe partea deschisă.
    static let locuri: [[(CGFloat, CGFloat)]] = [
        [(0.70, 0.16), (0.84, 0.54), (0.93, 0.94)],
        [(0.80, 0.10), (0.66, 0.50), (0.90, 0.88)],
        [(0.74, 0.24), (0.93, 0.50), (0.72, 0.96)],
    ]
    /// Perioadele respirației (spec 9): nu se sincronizează niciodată.
    static let perioade: [Double] = [23, 29, 31, 37]

    var body: some View {
        let rr = RoundedRectangle(cornerRadius: 32 * s, style: .continuous)
        let pText = ObiectiveView.p(t, 0.15 + 0.1 * Double(i), 0.5)
        CardViziune.text(fraza, A.font * s)
            .lineSpacing(0)
            .fixedSize(horizontal: false, vertical: true)
            .opacity(pText)
            .offset(y: 8 * s * (1 - pText))
            .padding(.horizontal, A.pad * s).padding(.top, A.pad * s * 0.9).padding(.bottom, A.pad * s)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background { lumina }
            .clipShape(rr)
            .overlay(rr.strokeBorder(.white.opacity(0.85), lineWidth: 1.5))
            .background(
                rr.fill(.white.opacity(0.62))
                    .shadow(color: C.pro.opacity(0.10), radius: 30 * s, y: 24 * s)
                    .shadow(color: C.text.opacity(0.04), radius: 3 * s, y: 2 * s)
            )
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(fraza)
            .accessibilityAddTraits(i == 0 ? .isHeader : [])
    }

    /// Textul: Sora 300; primul cuvânt „Fac” în Sora 500, albastru (doar dacă propoziția începe cu el).
    static func text(_ t: String, _ marime: CGFloat) -> Text {
        let k = -0.01 * marime
        if t == "Fac" || t.hasPrefix("Fac ") {
            return Text("Fac").font(F.sora(marime, 500)).foregroundColor(C.pro).kerning(k)
                + Text(t.dropFirst(3)).font(F.sora(marime, 300)).foregroundColor(C.text).kerning(k)
        }
        return Text(t).font(F.sora(marime, 300)).foregroundColor(C.text).kerning(k)
    }

    private var lumina: some View {
        GeometryReader { g in
            ZStack {
                TimelineView(.animation(minimumInterval: 1 / 20, paused: !respira)) { ctx in
                    // respirația: ceasul de perete de la pornirea aplicației (continuă, deci nu sare la schimbarea ecranului)
                    let tb = respira ? ctx.date.timeIntervalSince(CardViziune.pornire) : 0
                    let r = A.raza * s * 0.68
                    ZStack {
                        ForEach(0..<3, id: \.self) { j in
                            let pL = ObiectiveView.p(t, 0.12 * Double(j) + 0.04 * Double(i), 1.2)
                            let per = CardViziune.perioade[(i + j) % 4]
                            let dx = 18 * s * sin(2 * .pi * tb / per), dy = 10 * s * sin(2 * .pi * tb / (per * 1.13))
                            let c = CardViziune.lumini[j]
                            let (x, y) = CardViziune.locuri[i % 3][j]
                            RadialGradient(stops: [.init(color: c, location: 0), .init(color: c.opacity(0.8), location: 0.3),
                                                   .init(color: c.opacity(0), location: 0.7)],
                                           center: .center, startRadius: 0, endRadius: r * 1.4142)
                                .frame(width: 2 * r, height: 2 * r)
                                .clipShape(Circle())
                                .blur(radius: 8 * s)
                                .scaleEffect(0.9 + 0.1 * pL)
                                .opacity((transparenta ? 1 : 0.35) * pL)
                                .position(x: g.size.width * x + dx, y: g.size.height * y + 40 * s * (1 - pL) + dy)
                        }
                    }
                }
                LinearGradient(stops: transparenta
                               ? [.init(color: .white.opacity(0.78), location: 0), .init(color: .white.opacity(0.55), location: 0.45),
                                  .init(color: .white.opacity(0), location: 0.8)]
                               : [.init(color: .white.opacity(0.92), location: 0), .init(color: .white.opacity(0.92), location: 1)],
                               startPoint: .leading, endPoint: .trailing)
                if transparenta, let gr = CardViziune.granulatie {
                    Image(decorative: gr, scale: 1).resizable(resizingMode: .tile)
                        .opacity(0.07).blendMode(.multiply)
                }
            }
        }
        .accessibilityHidden(true)
    }

    static let pornire = Date()

    /// Granulația: 180 × 180 px de zgomot gri (ca în schița Ioanei), făcută o singură dată.
    static let granulatie: CGImage? = {
        let w = 180
        var px = [UInt8](repeating: 255, count: w * w)
        var seed: UInt64 = 7
        for i in 0..<px.count {
            seed = (seed * 16807) % 2147483647
            px[i] = UInt8(90 + Double(seed) / 2147483647 * 165)
        }
        guard let prov = CGDataProvider(data: Data(px) as CFData) else { return nil }
        return CGImage(width: w, height: w, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: w,
                       space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGBitmapInfo(rawValue: 0),
                       provider: prov, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
    }()
}

/// Cardul unui obiectiv: alb solid, numărul de ordine, termenul, titlul și „Cum îl recunosc”. Nu se apasă.
struct CardObiectiv: View {
    var ob: ObiectiveNoi.Obiectiv
    var nr: Int
    var s: CGFloat
    var A: AsezareObiective
    var nou: Bool

    var body: some View {
        let compact = A.compact
        let rr = RoundedRectangle(cornerRadius: 24 * s, style: .continuous)
        let tf = A.titlu * s, rf: CGFloat = (compact ? 16 : 17) * s
        VStack(alignment: .leading, spacing: 0) {
            // termenul stă în dreapta numărului; pe ferestre înguste scade puțin (până la 80 %), dar nu se taie
            HStack(alignment: .center, spacing: 10 * s) {
                Chip(id: "\(nr)", neutruFortat: true)
                Spacer(minLength: 8 * s)
                termen.lineLimit(1).minimumScaleFactor(0.8)
            }
            Text(ob.titlu)
                .font(F.sora(tf, 400)).foregroundStyle(C.text).kerning(-0.005 * tf)
                .lineSpacing(0.02 * tf)   // fără limită de rânduri: textul lui Alex nu se taie (spec: 3; obiectivul real are 4)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.top, (compact ? 10 : 14) * s)
            if let r = ob.cum_il_recunosc {
                VStack(alignment: .leading, spacing: 5 * s) {
                    Lab(text: "Cum îl recunosc").scaleEffect(max(s, 0.85), anchor: .leading)
                    Text(r).font(F.inter(rf)).foregroundStyle(C.muted)
                        .lineSpacing(0.17 * rf)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .padding(.top, (compact ? 9 : 12) * s)
                .frame(maxWidth: .infinity, alignment: .leading)
                .overlay(alignment: .top) { Rectangle().fill(C.linie).frame(height: 1) }
                .padding(.top, (compact ? 10 : 14) * s)
            }
        }
        .padding(.top, (compact ? 18 : 22) * s).padding(.horizontal, (compact ? 22 : 24) * s).padding(.bottom, (compact ? 20 : 24) * s)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        // umbrele stau pe formă, nu pe tot cardul (altfel și literele primesc umbră)
        .background(rr.fill(.white)
            .shadow(color: C.text.opacity(0.05), radius: 12 * s, y: 8 * s)
            .shadow(color: C.pro.opacity(nou ? 0.16 : 0), radius: 15 * s, y: 10 * s))
        .overlay(rr.strokeBorder(nou ? C.pro.opacity(0.45) : C.linie, lineWidth: nou ? 2 : 1))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(eticheta)
    }

    @ViewBuilder private var termen: some View {
        if let t = ob.termen {
            Text("\(Text("până pe ").font(F.inter(16 * s, 450)).foregroundColor(C.muted))\(Text(Zile.lung(t)).font(F.inter(16 * s, 600)).foregroundColor(C.text))")
        }
    }

    private var eticheta: String {
        var e = "Obiectivul \(nr), \(ob.titlu)."
        if let t = ob.termen { e += " Până pe \(Zile.lung(t))." }
        if let r = ob.cum_il_recunosc { e += " Cum îl recunosc: \(r)" }
        return e
    }
}
