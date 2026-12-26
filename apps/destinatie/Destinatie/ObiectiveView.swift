import SwiftUI
import CoreGraphics

/// ⌘3 (Alex, 2026-12-19): „Viziune și misiune” și obiectivele confirmate, din destinatie.json › obiective_noi.
/// Designul: propunerea 2 a Ioanei, „Orizontul”, aleasă de Alex: planșa unui peisaj în zori, desenat cu linii fine.
/// Fiecare idee din viziune stă pe o placă albă, legată printr-o linie de cotă punctată de vârful ei; obiectivele
/// stau jos, pe drumul care urcă spre orizont. Plăcile urmează ordinea din date: prima la stânga, a doua în mijloc,
/// pe vârful cel mai înalt, a treia la dreapta. Niciun text nu e scris în cod.
/// Strategiile (Alex, 2026-12-26) stau jos, într-o bandă fixă pe toată lățimea: pământul de unde pleacă drumul. Se văd
/// mereu; obiectivele se derulează deasupra ei, iar peisajul se strânge, ca titlurile obiectivelor să rămână pe primul ecran.
/// Planșa e 1440 × 848 (sub bara de sus); desenul se scalează cu fereastra (sx, sy), textul cu s = min(sx, sy).
/// Totul se calculează din t (secunde de la intrare), ca să meargă cadru cu cadru în capturi (DESTINATIE_CADRU=<t>).
struct ObiectiveView: View {
    @Environment(Store.self) private var store
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @State private var start = Date()
    @State private var introGata = false
    @State private var vazute: Set<String>?
    @State private var noi: Set<String> = []

    /// Sfârșitul intrării: lumina zorilor urcă lent, în 2,4 s; plăcile și obiectivele sunt gata înainte.
    static let final = 2.4
    /// t fixat: în capturi (starea finală sau DESTINATIE_CADRU) și cu DESTINATIE_CADRU în aplicație.
    static var tFix: Double? {
        if let c = ProcessInfo.processInfo.environment["DESTINATIE_CADRU"], let v = Double(c) { return v }
        return FaraFereastra.captura != nil ? final : nil
    }
    /// Captură: `--obiectiv-nou <nr>` desenează cardul cu numărul acela cu conturul de „tocmai adăugat”.
    static var nouCaptura: Int? { FaraFereastra.valoare("--obiectiv-nou").flatMap { Int($0) } }
    /// Captură: `--fara-transparenta` desenează ca sub Reduce Transparency (plăci albe pline, fără granulație).
    static var faraTransparentaCaptura: Bool { FaraFereastra.args.contains("--fara-transparenta") }
    /// Culoarea cerului de sus: trece și sub bara ferestrei, ca planșa să înceapă de sus.
    static let cerSus = Color(hex: 0xDDEFFB)

    static func cheie(_ o: ObiectiveNoi.Obiectiv) -> String { o.id ?? o.titlu }

    var body: some View {
        GeometryReader { g in
            if let o = store.destinatie?.obiective_noi {
                let fix = ObiectiveView.tFix ?? (reduceMotion ? ObiectiveView.final : nil)
                TimelineView(.animation(minimumInterval: 1 / 60, paused: fix != nil || introGata)) { ctx in
                    let t = fix ?? (introGata ? ObiectiveView.final : ctx.date.timeIntervalSince(start))
                    let sx = g.size.width / Plansa.latime, sy = Plansa.scaraY(g.size.height, strategii: o.strategii != nil)
                    // ZStack: altfel TimelineView le așază una sub alta și împinge pagina cu 8 pt în jos, sub marginea ferestrei
                    ZStack(alignment: .topLeading) {
                        // cerul și luminile trec și sub bara de sus a ferestrei, ca planșa să înceapă de la marginea ei
                        Canvas { c, size in
                            let dy = size.height - g.size.height
                            ScenaOrizont.cer(&c, CGRect(x: 0, y: -dy, width: size.width, height: size.height), dy: dy,
                                             sx: sx, sy: sy, zori: ScenaOrizont.zori(t))
                        }
                        .ignoresSafeArea(edges: .top)
                        .accessibilityHidden(true)
                        PaginaObiective(o: o, marime: g.size, t: t, noi: noiAfisate(o),
                                        transparenta: !(reduceTransparency || ObiectiveView.faraTransparentaCaptura))
                    }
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

/// Așezarea după numărul de obiective (și pentru `--obiective-cifre`): 0 = fără obiective, 1 = un rând (1–4), 2 = rânduri de câte 3 (5+).
struct AsezareObiective: Equatable {
    var tip: Int
    var n: Int
    var compact: Bool { tip == 2 }
    /// Titlul obiectivului: mai mic pe măsură ce cardurile se îngustează (schița: 24 pentru unul, 19 pentru patru).
    var titlu: CGFloat { [24, 24, 22, 21, 19][min(n, 4)] }
    var coloane: Int { compact ? 3 : max(n, 1) }

    init(_ n: Int, propozitii: Int) {
        self.n = n
        tip = n == 0 ? 0 : (n <= 4 ? 1 : 2)
    }
}

/// Desenul planșei, în coordonatele schiței Ioanei (1440 × 848, sub bara de sus).
enum Plansa {
    static let latime: CGFloat = 1440
    static let inaltime: CGFloat = 848
    static let orizont: CGFloat = 534
    /// Fuga perspectivei (vârful drumului), pe orizont, sub vârful din mijloc.
    static let fuga = CGPoint(x: 720, y: 532)
    /// Unde încep obiectivele (eticheta „Cum ajung acolo”).
    static let obiectiveSus: CGFloat = 560

    /// Cât se strânge desenul pe verticală când jos stă banda strategiilor.
    static let strans: CGFloat = 0.82
    /// Scara verticală a desenului, aceeași pentru cerul de sub bara ferestrei și pentru planșă (altfel se vede cusătura).
    static func scaraY(_ h: CGFloat, strategii: Bool) -> CGFloat { h / inaltime * (strategii ? strans : 1) }

    /// Vârfurile lanțului din față (stânga, mijloc = cel mai înalt, dreapta) și unul din spate, pentru a patra idee.
    static let stanga = CGPoint(x: 308, y: 418), mijloc = CGPoint(x: 720, y: 320), dreapta = CGPoint(x: 1132, y: 418)
    static let spate = CGPoint(x: 1296, y: 431)

    /// Vârfurile pentru k idei, în ordinea din date, și care e placa principală (pe vârful cel mai înalt).
    static func varfuri(_ k: Int) -> (puncte: [CGPoint], principal: Int?) {
        switch k {
        case 0: return ([], nil)
        case 1: return ([mijloc], 0)
        case 2: return ([stanga, dreapta], nil)
        case 3: return ([stanga, mijloc, dreapta], 1)
        default: return ([stanga, mijloc, dreapta, spate], 1)
        }
    }

    /// Creasta: puncte fixe (din schița Ioanei), nu o curbă netedă.
    static let fata: [CGPoint] = puncte("0 585.2 12 585.7 24 585.4 36 581.6 48 578.0 60 568.4 72 560.1 84 561.5 96 559.5 108 562.8 120 574.3 132 577.9 144 582.8 156 586.7 168 586.8 180 585.4 192 580.3 204 572.6 216 559.9 228 549.9 240 538.7 252 521.3 264 513.2 276 502.2 288 488.1 300 472.4 308 470 324 482.0 336 493.2 348 505.1 360 514.2 372 525.3 384 530.4 396 541.0 408 547.5 420 559.8 432 570.3 444 559.3 456 549.6 468 542.1 480 553.7 492 559.6 504 567.9 516 570.8 528 559.6 540 546.9 552 534.3 564 524.3 576 513.6 588 505.7 600 494.0 612 484.8 624 473.8 636 463.9 648 450.0 660 431.9 672 423.3 684 414.5 696 403.9 708 389.5 720 372 732 385.1 744 400.8 756 412.7 768 422.0 780 430.4 792 448.4 804 465.6 816 471.9 828 487.9 840 498.6 852 507.5 864 519.3 876 536.1 888 552.3 900 558.8 912 570.6 924 558.9 936 555.8 948 547.1 960 544.6 972 554.4 984 557.9 996 567.3 1008 568.5 1020 556.9 1032 549.4 1044 535.3 1056 524.7 1068 516.6 1080 510.0 1092 497.6 1104 485.2 1116 482.1 1132 470 1140 481.2 1152 495.9 1164 504.3 1176 515.0 1188 526.8 1200 539.9 1212 552.1 1224 563.9 1236 576.3 1248 587.7 1260 587.1 1272 586.4 1284 585.9 1296 578.8 1308 570.5 1320 570.3 1332 565.2 1344 570.8 1356 571.2 1368 580.1 1380 585.7 1392 584.4 1404 585.4 1416 586.0 1428 584.7 1440 585.6")
    static let spateLant: [CGPoint] = puncte("0 571.9 12 571.6 24 568.9 36 564.2 48 554.5 60 549.9 72 547.9 84 537.8 96 533.1 108 528.4 120 518.6 132 513.0 144 509.8 156 503.5 168 508.3 180 512.2 192 518.0 204 523.4 216 532.6 228 544.4 240 551.7 252 560.4 264 564.7 276 572.4 288 571.5 300 571.2 312 571.9 324 570.1 336 562.8 348 552.1 360 544.3 372 536.3 384 529.1 396 526.2 408 516.7 420 513.6 432 508.8 444 496.4 456 488.7 468 482.1 480 471.5 492 465.5 504 462.9 516 452.1 528 455.8 540 459.6 552 468.2 564 478.5 576 481.8 588 484.9 600 488.0 612 483.5 624 473.8 636 465.6 648 461.1 660 458.9 672 450.7 684 442.7 696 437.0 708 426.3 720 420.9 732 425.9 744 435.3 756 446.6 768 449.0 780 457.4 792 465.7 804 469.9 816 476.2 828 488.7 840 498.6 852 487.0 864 482.0 876 478.3 888 467.8 900 461.8 912 451.0 924 444.5 936 447.9 948 457.1 960 467.5 972 471.6 984 479.5 996 491.7 1008 500.2 1020 507.6 1032 515.0 1044 527.4 1056 535.0 1068 538.4 1080 550.1 1092 556.7 1104 565.5 1116 571.1 1128 571.3 1140 571.2 1152 563.3 1164 555.7 1176 546.1 1188 542.9 1200 532.0 1212 528.7 1224 524.0 1236 515.8 1248 509.7 1260 499.5 1272 494.4 1284 486.0 1296 483.1 1308 493.6 1320 497.7 1332 502.4 1344 511.5 1356 515.5 1368 522.6 1380 525.3 1392 534.8 1404 538.1 1416 540.9 1428 552.3 1440 555.2")
    /// Curbele de nivel (planșa topografică).
    static let curbe: [[CGPoint]] = [
        "293 495.5 305 493.3 317 495.5 329 496.5",
        "261 522.6 273 516.7 285 512.7 297 512.9 309 507.9 321 513.2 333 517.9 345 520.3 357 521.1",
        "704 396.4 716 394.2 728 394.9 740 398.6",
        "671 428.5 683 421.4 695 416.6 707 416.7 719 413.5 731 417.8 743 423.1 755 426.8 767 427.5",
        "637 458.8 649 455.7 661 450.7 673 446.1 685 444.4 697 441.1 709 439.6 721 433.4 733 440.0 745 441.3 757 447.5 769 452.2 781 453.4 793 459.9",
        "652 477.0 664 471.0 676 465.7 688 461.2 700 459.9 712 456.4 724 454.8 736 460.3 748 466.8 760 472.3 772 474.6",
        "691 486.5 703 480.2 715 473.3 727 472.9 739 477.6",
        "1113 495.3 1125 490.9 1137 491.5 1149 492.4",
        "1077 524.4 1089 519.9 1101 519.9 1113 513.8 1125 512.7 1137 514.4 1149 517.2 1161 521.2 1173 522.8",
    ].map(puncte)
    /// Liniile de perspectivă: din punctul de fugă spre aceste x de la marginea de jos a planșei.
    static let razeX: [CGFloat] = [-400, -60, 250, 500, 720, 940, 1190, 1500, 1840]
    /// Liniile orizontale ale podelei.
    static let podeaY: [CGFloat] = [546, 564, 590, 628, 682, 760]

    /// Punctele schiței sunt pe pagina de 1440 × 900 (cu bara de 52 pt); aici le mut sub bară.
    private static func puncte(_ s: String) -> [CGPoint] {
        let n = s.split(separator: " ").compactMap { Double($0) }
        return stride(from: 0, to: n.count - 1, by: 2).map { CGPoint(x: n[$0], y: n[$0 + 1] - 52) }
    }

    /// Textul unei idei: Sora 300; „Fac” de la început în Sora 500, albastru.
    static func text(_ t0: String, _ marime: CGFloat) -> Text {
        // cuvintele cu cratimă („într-o”, „dintr-o”) nu se rup la capăt de rând: word joiner de o parte și de alta
        let t = t0.replacingOccurrences(of: "-", with: "\u{2060}-\u{2060}")
        let k = -0.01 * marime
        if t == "Fac" || t.hasPrefix("Fac ") {
            return Text("Fac").font(F.sora(marime, 500)).foregroundColor(C.pro).kerning(k)
                + Text(t.dropFirst(3)).font(F.sora(marime, 300)).foregroundColor(C.text).kerning(k)
        }
        return Text(t).font(F.sora(marime, 300)).foregroundColor(C.text).kerning(k)
    }

    /// Granulația: 180 × 180 px de zgomot gri (ca în schiță), făcută o singură dată.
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

struct PaginaObiective: View {
    var o: ObiectiveNoi
    var marime: CGSize
    var t: Double
    var noi: Set<String>
    var transparenta: Bool

    var body: some View {
        let sx = marime.width / Plansa.latime
        let s = min(sx, marime.height / Plansa.inaltime)   // textul nu se micșorează când se strânge desenul
        let sy = Plansa.scaraY(marime.height, strategii: o.strategii != nil)
        VStack(spacing: 0) {
            GeometryReader { g in plansa(g.size, sx: sx, sy: sy, s: s) }
            if let st = o.strategii {
                BandaStrategii(strategii: st, s: s, margine: 95 * sx)
                    .opacity(ObiectiveView.p(t, 1.1, 0.5))
                    .zIndex(1)   // umbra cade peste cardurile care trec pe sub ea
            }
        }
        .frame(width: marime.width, height: marime.height)
    }

    private func plansa(_ zona: CGSize, sx: CGFloat, sy: CGFloat, s: CGFloat) -> some View {
        let A = AsezareObiective(o.obiective.count, propozitii: o.viziune.count)
        let fraze = Array(o.viziune.prefix(4))
        let (vf, principal) = Plansa.varfuri(fraze.count)
        let varfuri = vf.map { CGPoint(x: $0.x * sx, y: $0.y * sy) }

        let continut = VStack(spacing: 0) {
            Color.clear.frame(height: Plansa.obiectiveSus * sy)
            obiective(A, s: s, sx: sx)
        }
        .frame(width: marime.width)
        .frame(minHeight: zona.height, alignment: .top)
        .background(alignment: .top) {
            ScenaOrizont(sx: sx, sy: sy, zori: ScenaOrizont.zori(t),
                         varfuri: varfuri, granulatie: transparenta)
        }
        .overlay(alignment: .top) {
            OrizontLayout(s: s, sx: sx, sy: sy, varfuri: varfuri, principal: principal) {
                eticheta(s)
                ForEach(Array(fraze.enumerated()), id: \.offset) { i, fraza in
                    let p = ObiectiveView.p(t, 0.2 + 0.12 * Double(i), 0.6)
                    PlacaViziune(fraza: fraza, centru: i == principal, s: s, transparenta: transparenta)
                        .opacity(p)
                        .offset(y: 10 * s * (1 - p))
                }
                ForEach(0..<fraze.count, id: \.self) { i in
                    LinieCota(progres: ObiectiveView.p(t, 0.7 + 0.12 * Double(i), 0.7))
                        .stroke(C.pro.opacity(0.45), style: StrokeStyle(lineWidth: 1, dash: [3, 5]))
                        .accessibilityHidden(true)
                }
            }
            .frame(width: marime.width, height: Plansa.obiectiveSus * sy)
        }

        // Dacă obiectivele nu încap (multe, sau fereastră foarte joasă), pagina se derulează în loc să taie.
        return ViewThatFits(in: .vertical) {
            continut
            // ImageRenderer desenează un ScrollView gol: în capturi apare partea de sus a paginii
            if FaraFereastra.captura != nil { continut } else { ScrollView { continut } }
        }
        .frame(width: marime.width, height: zona.height, alignment: .top)
        .clipped()
        .id(A.tip)
        .transition(.opacity)
        .animation(.easeInOut(duration: 0.35), value: A.tip)
    }

    // MARK: Eticheta: „Viziune și misiune · revizuită pe 19 decembrie 2026”

    private func eticheta(_ s: CGFloat) -> some View {
        HStack(spacing: 0) {
            Lab(text: "Viziune și misiune", color: C.text)
            if let r = o.revizuit { Lab(text: " · revizuită pe \(Zile.lung(r))") }
        }
        .scaleEffect(max(s, 0.85), anchor: .leading)
        .opacity(ObiectiveView.p(t, 0, 0.4))
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }

    // MARK: Cum ajung acolo: pe drum, sub orizont

    @ViewBuilder
    private func obiective(_ A: AsezareObiective, s: CGFloat, sx: CGFloat) -> some View {
        let n = o.obiective.count
        let gap = 18 * s
        let latime = marime.width - 190 * sx
        VStack(spacing: 14 * s) {
            HStack(spacing: 0) {
                Lab(text: "Cum ajung acolo", color: C.text)
                if n > 0 { Lab(text: n == 1 ? " · 1 obiectiv" : " · \(n) obiective") }
            }
            .scaleEffect(max(s, 0.85), anchor: .center)
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            .opacity(ObiectiveView.p(t, 0.8, 0.5))

            if n == 0 {
                Text("Obiectivele apar aici pe rând, pe măsură ce le confirmi.")
                    .font(F.inter(17 * s)).foregroundStyle(C.muted)
                    .opacity(ObiectiveView.p(t, 0.9, 0.5))
            } else {
                let c = A.coloane
                let col = min(600 * s, (latime - gap * CGFloat(c - 1)) / CGFloat(c))
                let randuri = stride(from: 0, to: n, by: c).map { Array($0..<min(n, $0 + c)) }
                VStack(spacing: gap) {
                    ForEach(randuri, id: \.self) { r in
                        HStack(alignment: .top, spacing: gap) {
                            ForEach(r, id: \.self) { i in
                                let ob = o.obiective[i]
                                let p = ObiectiveView.p(t, 0.9 + 0.06 * Double(min(i, 8)), 0.5)
                                CardObiectiv(ob: ob, nr: i + 1, s: s, A: A, nou: noi.contains(ObiectiveView.cheie(ob)))
                                    .frame(width: col)
                                    .frame(maxHeight: .infinity)
                                    .opacity(p)
                                    .offset(y: 12 * s * (1 - p))
                                    .transition(.asymmetric(
                                        insertion: .scale(scale: 0.96).combined(with: .opacity).combined(with: .offset(y: 12 * s)),
                                        removal: .opacity.animation(.easeOut(duration: 0.3))))
                            }
                        }
                        .fixedSize(horizontal: false, vertical: true)
                    }
                }
                .animation(.spring(response: 0.5, dampingFraction: 0.85), value: o.obiective.map(ObiectiveView.cheie))
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 26 * s)
    }
}

/// Strategiile: o singură bandă solidă, nu carduri, ca să nu semene cu obiectivele de deasupra și să nu pară perechi cu ele
/// (de aceea eticheta stă în stânga și coloanele nu cad sub carduri). Strategia lunii e pe o placă albă. Nu se apasă.
struct BandaStrategii: View {
    var strategii: [ObiectiveNoi.Strategie]
    var s: CGFloat
    var margine: CGFloat

    var body: some View {
        let c = min(max(strategii.count, 1), 4)
        let randuri = stride(from: 0, to: strategii.count, by: c).map { Array($0..<min(strategii.count, $0 + c)) }
        HStack(alignment: .top, spacing: 10 * s) {
            Lab(text: "Strategii", color: C.text)
                .fixedSize()
                .scaleEffect(max(s, 1), anchor: .topLeading)
                .padding(.trailing, 78 * (max(s, 1) - 1))   // cât crește eticheta pe ferestre mari
                .padding(.top, 13 * s)
                .accessibilityAddTraits(.isHeader)
            VStack(spacing: 4 * s) {
                ForEach(randuri, id: \.self) { r in
                    HStack(alignment: .top, spacing: 4 * s) {
                        ForEach(r, id: \.self) { celula(strategii[$0], $0 + 1) }
                        ForEach(0..<(c - r.count), id: \.self) { _ in Color.clear.frame(maxWidth: .infinity, maxHeight: 0) }
                    }
                    .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .padding(.horizontal, margine).padding(.vertical, 12 * s)
        .frame(maxWidth: .infinity)
        .background {
            Rectangle().fill(C.bg)
                .shadow(color: C.text.opacity(0.10), radius: 16 * s, y: -6 * s)
        }
        // aceeași linie ca orizontul
        .overlay(alignment: .top) { Rectangle().fill(C.pro.opacity(0.30)).frame(height: 1) }
    }

    private func celula(_ st: ObiectiveNoi.Strategie, _ nr: Int) -> some View {
        let m = max(16, 17 * s)
        let rr = RoundedRectangle(cornerRadius: 14 * s, style: .continuous)
        return HStack(alignment: .top, spacing: 8 * s) {
            Text("\(nr)").font(F.inter(m, 700)).foregroundStyle(C.pro)
            VStack(alignment: .leading, spacing: 4 * s) {
                Text(st.titlu).font(F.sora(m, 400)).foregroundStyle(C.text)
                    .fixedSize(horizontal: false, vertical: true)
                if let d = st.directia {
                    Text(d).font(F.inter(max(13, 14 * s), 600)).foregroundStyle(C.pro)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .padding(.horizontal, 12 * s).padding(.vertical, 11 * s)
        // strategia lunii primește puțin mai mult loc, pentru rândul ei în plus
        .frame(minWidth: st.directia == nil ? nil : 16.5 * m, maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background {
            if st.directia != nil {
                rr.fill(.white).shadow(color: C.pro.opacity(0.10), radius: 8 * s, y: 3 * s)
                    .overlay(rr.strokeBorder(C.pro.opacity(0.22)))
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Strategia \(nr), \(st.titlu)." + (st.directia.map { " \($0)." } ?? ""))
    }
}

/// Fundalul și desenul: cerul în zori, lanțul din spate, lanțul din față cu cele trei vârfuri, curbele de nivel,
/// orizontul, podeaua în perspectivă și drumul. Doar linii fine, ca o planșă tehnică.
struct ScenaOrizont: View {
    var sx: CGFloat
    var sy: CGFloat
    /// 0…1: lumina zorilor urcă de sub orizont la locul ei.
    var zori: Double
    /// Vârfurile care au o placă: primesc crucea de reper.
    var varfuri: [CGPoint]
    var granulatie: Bool

    var body: some View {
        Canvas { c, size in
            let P = { (p: CGPoint) in CGPoint(x: p.x * sx, y: p.y * sy) }
            let H = Plansa.inaltime * sy
            ScenaOrizont.cer(&c, CGRect(origin: .zero, size: size), dy: 0, sx: sx, sy: sy, zori: zori)

            let linie = { (pts: [CGPoint]) -> Path in
                var p = Path(); p.addLines(pts.map(P)); return p
            }
            // podeaua: razele spre punctul de fugă și liniile orizontale
            var podea = Path()
            let f = P(Plansa.fuga)
            for x in Plansa.razeX { podea.move(to: f); podea.addLine(to: prelungit(f, CGPoint(x: x * sx, y: H), pana: size.height)) }
            for y in Plansa.podeaY { podea.move(to: CGPoint(x: 0, y: y * sy)); podea.addLine(to: CGPoint(x: size.width, y: y * sy)) }
            c.stroke(podea, with: .color(C.pro.opacity(0.09)), lineWidth: 1)
            // drumul: două linii mai clare care urcă spre orizont
            var drum = Path()
            for (sus, jos) in [(CGPoint(x: 700, y: 534), CGPoint(x: 470, y: 848)), (CGPoint(x: 740, y: 534), CGPoint(x: 970, y: 848))] {
                drum.move(to: P(sus)); drum.addLine(to: prelungit(P(sus), P(jos), pana: size.height))
            }
            c.stroke(drum, with: .color(C.pro.opacity(0.22)), lineWidth: 1.4)
            // lanțul din spate
            let ySol = Plansa.orizont * sy
            let spate = linie(Plansa.spateLant)
            c.fill(inchis(spate, ySol, size.width), with: .linearGradient(
                Gradient(colors: [Color(hex: 0xE9E5F7), Color(hex: 0xF3F1FA)]),
                startPoint: CGPoint(x: 0, y: 368.9 * sy), endPoint: CGPoint(x: 0, y: ySol)))
            c.stroke(spate, with: .color(C.pro.opacity(0.22)), lineWidth: 1)
            // lanțul din față, cu cele trei vârfuri
            let fata = linie(Plansa.fata)
            c.fill(inchis(fata, ySol, size.width), with: .linearGradient(
                Gradient(colors: [Color(hex: 0xF1EEFA), Color(hex: 0xF6F4FA)]),
                startPoint: CGPoint(x: 0, y: 320 * sy), endPoint: CGPoint(x: 0, y: ySol)))
            c.stroke(fata, with: .color(C.pro.opacity(0.55)), style: StrokeStyle(lineWidth: 1.4, lineJoin: .round))
            // curbele de nivel
            var curbe = Path()
            for k in Plansa.curbe { curbe.addPath(linie(k)) }
            c.stroke(curbe, with: .color(C.pro.opacity(0.16)), lineWidth: 1)
            // orizontul
            var oriz = Path(); oriz.move(to: CGPoint(x: 0, y: ySol)); oriz.addLine(to: CGPoint(x: size.width, y: ySol))
            c.stroke(oriz, with: .color(C.pro.opacity(0.30)), lineWidth: 1)
            // crucile de reper, pe vârfurile cu o placă
            var cruci = Path()
            for v in varfuri {
                cruci.move(to: CGPoint(x: v.x - 7, y: v.y)); cruci.addLine(to: CGPoint(x: v.x + 7, y: v.y))
                cruci.move(to: CGPoint(x: v.x, y: v.y - 7)); cruci.addLine(to: CGPoint(x: v.x, y: v.y + 7))
            }
            c.stroke(cruci, with: .color(C.pro.opacity(0.6)), lineWidth: 1.3)
        }
        .overlay {
            if granulatie, let gr = Plansa.granulatie {
                Image(decorative: gr, scale: 1).resizable(resizingMode: .tile)
                    .opacity(0.07).blendMode(.multiply)
            }
        }
        .accessibilityHidden(true)
    }

    /// Lumina zorilor: urcă lent, pe toată intrarea (0…1).
    static func zori(_ t: Double) -> Double { ObiectiveView.p(t, 0.05, ObiectiveView.final - 0.05) }

    /// Cerul: albastru sus, piersică spre orizont, apoi podeaua; luminile: lavandă pe laterale, apoi zorii
    /// (piersică și portocaliu) care urcă din spatele vârfului din mijloc. `r` e zona de umplut, în coordonatele
    /// planșei (y = 0 la marginea de sus a paginii); `dy` e cât trece cerul deasupra ei, sub bara ferestrei.
    static func cer(_ c: inout GraphicsContext, _ r: CGRect, dy: CGFloat, sx: CGFloat, sy: CGFloat, zori: Double) {
        if dy != 0 { c.translateBy(x: 0, y: dy) }
        c.fill(Path(r), with: .linearGradient(
            Gradient(stops: [.init(color: ObiectiveView.cerSus, location: 0), .init(color: Color(hex: 0xEEF1FA), location: 0.30),
                             .init(color: Color(hex: 0xF9ECE6), location: 0.575), .init(color: C.bg, location: 0.586)]),
            startPoint: .zero, endPoint: CGPoint(x: 0, y: Plansa.inaltime * sy)))
        let urca = 90 * sy * CGFloat(1 - zori)
        let z = 0.15 + 0.85 * zori
        func halou(_ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat, _ culoare: Color, _ a: Double, _ capat: CGFloat, urca: CGFloat = 0) {
            // ca `radial-gradient(Wpx Hpx at x y, culoare, transparent capăt)` din schiță (x, y pe pagina de 900)
            let cx = x * sx, cy = (y - 52) * sy + urca, rX = rx * sx, rY = ry * sy, k = rX / rY
            var g = c
            g.translateBy(x: cx, y: cy)
            g.scaleBy(x: k, y: 1)
            g.fill(Path(CGRect(x: (r.minX - cx) / k, y: r.minY - cy, width: r.width / k, height: r.height)), with: .radialGradient(
                Gradient(stops: [.init(color: culoare.opacity(a), location: 0), .init(color: culoare.opacity(0), location: capat)]),
                center: .zero, startRadius: 0, endRadius: rY))
        }
        halou(1497.6, 254, 620, 520, C.lavanda, 0.38, 0.72)
        halou(-57.6, 218, 620, 520, C.lavanda, 0.42, 0.72)
        halou(720, 524, 980, 520, C.piersica, 0.62 * z, 0.70, urca: urca)
        halou(720, 497, 700, 360, C.portocaliu, 0.30 * z, 0.72, urca: urca)
    }

    /// Linia de la `a` prin `b`, prelungită până la `pana` (pe ferestre înalte sau cu derulare).
    private func prelungit(_ a: CGPoint, _ b: CGPoint, pana: CGFloat) -> CGPoint {
        guard b.y > a.y, pana > b.y else { return b }
        let k = (pana - a.y) / (b.y - a.y)
        return CGPoint(x: a.x + (b.x - a.x) * k, y: pana)
    }

    private func inchis(_ creasta: Path, _ ySol: CGFloat, _ w: CGFloat) -> Path {
        var p = creasta
        p.addLine(to: CGPoint(x: w, y: ySol)); p.addLine(to: CGPoint(x: 0, y: ySol)); p.closeSubpath()
        return p
    }
}

/// Linia de cotă: punctată, de sub placă până deasupra crucii de pe vârf. Se desenează de sus în jos (progres).
struct LinieCota: Shape {
    var progres: Double
    func path(in r: CGRect) -> Path {
        var p = Path()
        guard r.height > 0 else { return p }
        p.move(to: CGPoint(x: r.midX, y: r.minY))
        p.addLine(to: CGPoint(x: r.midX, y: r.minY + r.height * CGFloat(progres)))
        return p
    }
}

/// O placă a viziunii: albă, aproape opacă, cu „Fac” în albastru. Placa principală (vârful cel mai înalt) are textul centrat.
struct PlacaViziune: View {
    var fraza: String
    var centru: Bool
    var s: CGFloat
    var transparenta: Bool

    /// Mărimea textului: 25 pe laterale; pe placa principală 34 pentru o propoziție scurtă (schița), 28 pentru una lungă.
    var marime: CGFloat { (centru ? (fraza.count <= 28 ? 34 : 28) : 25) * s }

    var body: some View {
        let rr = RoundedRectangle(cornerRadius: 26 * s, style: .continuous)
        Plansa.text(fraza, marime)
            .lineSpacing(0.04 * marime)   // line-height 1,3 din schiță (Sora are 1,26)
            .multilineTextAlignment(centru ? .center : .leading)
            .fixedSize(horizontal: false, vertical: true)
            .padding(.top, 24 * s).padding(.horizontal, 28 * s).padding(.bottom, 26 * s)
            .frame(maxWidth: .infinity, alignment: centru ? .center : .leading)
            // umbrele stau pe formă, nu pe text
            .background(
                rr.fill(.white.opacity(transparenta ? 0.84 : 1))
                    .shadow(color: C.pro.opacity(0.12), radius: 25 * s, y: 22 * s)
                    .shadow(color: C.text.opacity(0.04), radius: 3 * s, y: 2 * s)
            )
            .overlay(rr.strokeBorder(.white.opacity(0.9), lineWidth: 1.5))
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(fraza)
    }
}

/// Așază eticheta, plăcile și liniile de cotă. Subview-urile: [eticheta, plăcile (k), liniile (k)].
/// Placa principală stă centrată pe vârful cel mai înalt, cât de lată îi trebuie (până la 470); celelalte iau
/// locul rămas spre margini și rămân deasupra vârfului lor. Lățimea și înălțimea vin din text, deci orice
/// propoziție încape, oricare ar fi ordinea din date.
struct OrizontLayout: Layout {
    var s: CGFloat
    var sx: CGFloat
    var sy: CGFloat
    var varfuri: [CGPoint]
    var principal: Int?

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        proposal.replacingUnspecifiedDimensions()
    }

    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let a = asezare(latime: b.width, subviews: subviews)
        func pune(_ i: Int, _ r: CGRect) {
            subviews[i].place(at: CGPoint(x: b.minX + r.minX, y: b.minY + r.minY), anchor: .topLeading,
                              proposal: ProposedViewSize(width: r.width, height: r.height))
        }
        pune(0, a.eticheta)
        for (i, r) in a.placi.enumerated() { pune(1 + i, r) }
        for (i, r) in a.linii.enumerated() { pune(1 + a.placi.count + i, r) }
    }

    func asezare(latime: CGFloat, subviews: Subviews) -> (eticheta: CGRect, placi: [CGRect], linii: [CGRect]) {
        let k = min(varfuri.count, (subviews.count - 1) / 2)
        let e = subviews[0].sizeThatFits(.unspecified)
        // cât se vede eticheta: scaleEffect o mărește (eticheta(s)) fără să-i schimbe mărimea din așezare
        let m0 = max(s, 0.85)
        let et = CGRect(x: 100 * sx, y: 26 * sy, width: e.width, height: e.height)
        let vazut = et.insetBy(dx: 0, dy: -e.height * (m0 - 1) / 2), dreaptaEt = et.minX + e.width * m0
        guard k > 0 else { return (et, [], []) }

        let L = 100 * sx, R = latime - 90 * sx, gap = 36 * s, minW = 200 * s
        var w = (0..<k).map { i in min(subviews[1 + i].sizeThatFits(.unspecified).width, (i == principal ? 470 : 420) * s) }
        var x = [CGFloat](repeating: 0, count: k)
        func cl(_ v: CGFloat, _ lo: CGFloat, _ hi: CGFloat) -> CGFloat { max(lo, min(v, hi)) }

        // stânga și dreapta plăcii principale (sau a mijlocului ferestrei, când nu e una)
        var limSt: CGFloat, limDr: CGFloat, stanga: [Int], dreapta: [Int]
        if let m = principal, m < k {
            x[m] = cl(varfuri[m].x - w[m] / 2, L, R - w[m])
            limSt = x[m] - gap; limDr = x[m] + w[m] + gap
            stanga = Array((0..<m).reversed()); dreapta = Array((m + 1)..<k)
        } else {
            limSt = latime / 2 - gap / 2; limDr = latime / 2 + gap / 2
            stanga = Array((0..<(k / 2)).reversed()); dreapta = Array((k / 2)..<k)
        }
        for i in stanga {
            let lo = L + CGFloat(i) * (minW + gap)
            w[i] = min(w[i], max(minW, limSt - lo))
            x[i] = cl(varfuri[i].x - w[i] / 2, lo, limSt - w[i])
            limSt = x[i] - gap
        }
        for i in dreapta {
            let hi = R - CGFloat(k - 1 - i) * (minW + gap)
            w[i] = min(w[i], max(minW, hi - limDr))
            x[i] = cl(varfuri[i].x - w[i] / 2, limDr, hi - w[i])
            limDr = x[i] + w[i] + gap
        }

        // sus: placa principală cât mai sus (sub etichetă, dacă s-ar atinge), celelalte puțin mai jos
        var sus = [CGFloat](repeating: 0, count: k)
        if let m = principal, m < k {
            let atinge = x[m] < dreaptaEt + 24 * s
            sus[m] = atinge ? max(et.maxY, vazut.maxY) + 18 * s : 34 * sy
            for i in 0..<k where i != m { sus[i] = max(68 * sy, sus[m] + 34 * s) }
        } else {
            for i in 0..<k { sus[i] = max(68 * sy, et.maxY + 26 * s) }
        }

        var placi: [CGRect] = [], linii: [CGRect] = []
        for i in 0..<k {
            let h = subviews[1 + i].sizeThatFits(ProposedViewSize(width: w[i], height: nil)).height
            let r = CGRect(x: x[i], y: sus[i], width: w[i], height: h)
            placi.append(r)
            let lx = cl(varfuri[i].x, r.minX + 28 * s, r.maxX - 28 * s)
            let y0 = r.maxY + 14 * s, y1 = varfuri[i].y - 9
            linii.append(y1 >= y0 + 8 ? CGRect(x: lx - 1, y: y0, width: 2, height: y1 - y0) : CGRect(x: lx, y: y0, width: 0, height: 0))
        }
        return (et, placi, linii)
    }
}

/// Cardul unui obiectiv: alb, numărul de ordine, termenul, titlul și „Cum îl recunosc”. Nu se apasă.
struct CardObiectiv: View {
    var ob: ObiectiveNoi.Obiectiv
    var nr: Int
    var s: CGFloat
    var A: AsezareObiective
    var nou: Bool

    var body: some View {
        let lat = A.n <= 2
        let rr = RoundedRectangle(cornerRadius: 22 * s, style: .continuous)
        let tf = A.titlu * s, rf: CGFloat = 15 * s
        VStack(alignment: .leading, spacing: 0) {
            // termenul stă în dreapta numărului; pe ferestre înguste scade puțin (până la 80 %), dar nu se taie
            HStack(alignment: .center, spacing: 10 * s) {
                Text("\(nr)").font(F.inter(15 * s, 700)).foregroundStyle(C.pro)
                    .padding(.horizontal, 8 * s).padding(.vertical, 3 * s)
                    .background(RoundedRectangle(cornerRadius: 7 * s).fill(C.pro.opacity(0.09)))
                Spacer(minLength: 8 * s)
                termen.lineLimit(1).minimumScaleFactor(0.8)
            }
            Text(ob.titlu)
                .font(F.sora(tf, 300)).foregroundStyle(C.text)
                .lineSpacing(0.04 * tf)   // fără limită de rânduri: textul lui Alex nu se taie
                .fixedSize(horizontal: false, vertical: true)
                .padding(.top, 10 * s)
            if let r = ob.cum_il_recunosc {
                VStack(alignment: .leading, spacing: 4 * s) {
                    Lab(text: "Cum îl recunosc").scaleEffect(max(s, 0.85), anchor: .leading)
                    Text(r).font(F.inter(rf)).foregroundStyle(C.muted)
                        .lineSpacing(0.15 * rf)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .padding(.top, 9 * s)
                .frame(maxWidth: .infinity, alignment: .leading)
                .overlay(alignment: .top) { Rectangle().fill(C.linie).frame(height: 1) }
                .padding(.top, 11 * s)
            }
        }
        .padding(.top, (lat ? 20 : 18) * s).padding(.horizontal, (lat ? 24 : 20) * s).padding(.bottom, (lat ? 22 : 20) * s)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        // umbrele stau pe formă, nu pe tot cardul (altfel și literele primesc umbră)
        .background(rr.fill(.white)
            .shadow(color: C.text.opacity(0.07), radius: 17 * s, y: 14 * s)
            .shadow(color: C.pro.opacity(nou ? 0.16 : 0), radius: 15 * s, y: 10 * s))
        .overlay(rr.strokeBorder(nou ? C.pro.opacity(0.45) : C.linie, lineWidth: nou ? 2 : 1))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(eticheta)
    }

    @ViewBuilder private var termen: some View {
        if let t = ob.termen {
            Text("\(Text("până pe ").font(F.inter(15 * s, 450)).foregroundColor(C.muted))\(Text(Zile.lung(t)).font(F.inter(15 * s, 600)).foregroundColor(C.text))")
        }
    }

    private var eticheta: String {
        var e = "Obiectivul \(nr), \(ob.titlu)."
        if let t = ob.termen { e += " Până pe \(Zile.lung(t))." }
        if let r = ob.cum_il_recunosc { e += " Cum îl recunosc: \(r)" }
        return e
    }
}
