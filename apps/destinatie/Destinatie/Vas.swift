import SwiftUI
import AppKit

/// Vasul (Ioana, destinatie-acum-v1.md, secțiunea 5): cerc de sticlă umplut cu cât s-a făcut din luna asta, pe arie
/// (nu pe înălțime), în trei straturi de jos în sus: profesional, personal, administrativ. Nu se golește în luna curentă.
struct Vas: View {
    var profesional: Double         // fracțiile din tot (făcute + deschise), cumulate de jos în sus
    var personal: Double
    var administrativ: Double
    var diametru: CGFloat = 84
    /// Amplitudinea valului (0 = suprafață liniștită, cu un val static de 2 pt) și faza lui.
    var val: Double = 0
    var faza: Double = 0

    /// Înălțimea (de la fund) la care aria segmentului circular e `f` din aria cercului: căutare binară.
    static func inaltime(_ f: Double, r: Double) -> Double {
        let f = min(1, max(0, f))
        var lo = 0.0, hi = 2 * r
        for _ in 0..<40 {
            let h = (lo + hi) / 2
            let a = r * r * acos((r - h) / r) - (r - h) * sqrt(max(0, 2 * r * h - h * h))
            if a / (Double.pi * r * r) < f { lo = h } else { hi = h }
        }
        return (lo + hi) / 2
    }

    var body: some View {
        let r = Double(diametru / 2)
        let total = profesional + personal + administrativ
        let straturi: [(Double, Color)] = [(total, C.lavanda), (profesional + personal, C.per), (profesional, C.pro)]
        ZStack {
            Circle().fill(.white.opacity(0.55))
            ForEach(0..<3, id: \.self) { i in
                let (f, c) = straturi[i]
                if f > 0.001 {
                    let h = Vas.inaltime(f, r: r)
                    Val(nivel: CGFloat(2 * r - h), amplitudine: CGFloat(2 + val * 4), faza: faza + Double(i) * 0.8)
                        .fill(c.opacity(i == 2 ? 0.92 : 0.85))
                }
            }
            // reflexul de sticlă, sus-stânga
            Circle().trim(from: 0.58, to: 0.72).stroke(.white.opacity(0.9), style: StrokeStyle(lineWidth: diametru * 0.035, lineCap: .round))
                .padding(diametru * 0.12)
            Circle().strokeBorder(LinearGradient(colors: [.white, C.pro.opacity(0.25)], startPoint: .topLeading, endPoint: .bottomTrailing), lineWidth: 1.5)
        }
        .clipShape(Circle())
        .frame(width: diametru, height: diametru)
        .shadow(color: C.pro.opacity(0.18), radius: diametru * 0.12, y: diametru * 0.05)
        .accessibilityElement()
        .accessibilityLabel("Vasul lunii: \(Int((total * 100).rounded())) la sută făcut")
    }
}

/// Suprafața lichidului, de la `nivel` (de sus) până jos, cu un val.
struct Val: Shape {
    var nivel: CGFloat
    var amplitudine: CGFloat
    var faza: Double
    func path(in r: CGRect) -> Path {
        var p = Path()
        let y0 = r.minY + nivel
        p.move(to: CGPoint(x: r.minX, y: r.maxY))
        p.addLine(to: CGPoint(x: r.minX, y: y0))
        let pasi = 24
        for i in 0...pasi {
            let x = r.minX + r.width * CGFloat(i) / CGFloat(pasi)
            let y = y0 + amplitudine * CGFloat(sin(Double(i) / Double(pasi) * 2 * .pi * 1.3 + faza)) * 0.5
            p.addLine(to: CGPoint(x: x, y: y))
        }
        p.addLine(to: CGPoint(x: r.maxX, y: r.maxY))
        p.closeSubpath()
        return p
    }
}

/// Celebrarea „În vas” (Ioana, secțiunea 4, varianta A): bifa se umple (0–0,3 s), rândul se strânge și o picătură zboară
/// pe un arc în vas (0,35–0,9 s), apoi nivelul crește cu un val (0,9–1,4 s). Totul e o funcție de timp, ca să se poată desena
/// și cadru cu cadru (`--celebrare`). Cu Reduce Motion: fără zbor și val.
@Observable
final class Celebrare {
    struct Picatura: Identifiable {
        var id: String
        var de: CGPoint
        var culoare: Color
        var start: Date
    }
    static let umplere = 0.35, zbor = 0.55, val = 0.5
    var picaturi: [Picatura] = []
    /// Rândurile cu bifa desenată, încă în listă.
    var inCurs: Set<String> = []
    /// Ultima aterizare: valul din vas se stinge în 0,5 s.
    var aterizare: Date?
    /// Câte fracții vechi ține vasul până aterizează picăturile (nivelul crește abia la aterizare).
    var nivelVechi: (Double, Double, Double)?
    var inZbor = 0
    /// „+1 deblocat”, 2 s, după „am făcut partea mea”.
    var deblocat: Date?

    /// Doar la `--celebrare`: momentul cadrului (secunde de la bifă) și rândul.
    var testT: Double?
    var testId: String?

    static func culoare(_ categorie: String) -> Color {
        categorie == "personal" ? C.per : categorie == "administrativ" ? C.lavanda : C.pro
    }

    /// Poziția picăturii: curbă Bézier, cu vârful arcului la 120 pt deasupra liniei drepte.
    static func punct(_ a: CGPoint, _ b: CGPoint, _ p: Double) -> CGPoint {
        let t = CGFloat(min(1, max(0, p)))
        let c = CGPoint(x: (a.x + b.x) / 2, y: min(a.y, b.y) - 120)
        let u = 1 - t
        return CGPoint(x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y)
    }
    /// ease-in-out, ca picătura să pornească și să intre lin.
    static func usor(_ p: Double) -> Double { let x = min(1, max(0, p)); return x * x * (3 - 2 * x) }
}

/// Cadrele rândurilor și al vasului, în spațiul „acum”. Nu redesenează nimic: se citesc doar când pornește o picătură.
enum CadreAcum {
    nonisolated(unsafe) static var r: [String: CGRect] = [:]
}

/// Notează cadrul unui rând (sau al vasului) în CadreAcum, la fiecare desenare (merge și în ImageRenderer).
struct Cadru: View {
    var id: String
    var body: some View {
        GeometryReader { g in
            let _ = { CadreAcum.r[id] = g.frame(in: .named("acum")) }()
            Color.clear
        }
    }
}

/// Picăturile în zbor, peste tot ecranul ACUM.
struct StratPicaturi: View {
    var cel: Celebrare
    var body: some View {
        if let t = cel.testT {
            Canvas { ctx, _ in deseneaza(&ctx, acum: t) }.allowsHitTesting(false)
        } else if !cel.picaturi.isEmpty {
            TimelineView(.animation) { tl in
                Canvas { ctx, _ in deseneaza(&ctx, acum: nil, data: tl.date) }
            }
            .allowsHitTesting(false)
        }
    }

    private func deseneaza(_ ctx: inout GraphicsContext, acum t: Double?, data: Date = Date()) {
        let tinta = CadreAcum.r["vas"].map { CGPoint(x: $0.midX, y: $0.midY - $0.height * 0.1) } ?? .zero
        for p in cel.picaturi {
            let trecut = t.map { $0 - Celebrare.umplere } ?? data.timeIntervalSince(p.start)
            let pr = trecut / Celebrare.zbor
            guard pr >= 0, pr <= 1.02 else { continue }
            let q = Celebrare.punct(p.de, tinta, Celebrare.usor(pr))
            let d: CGFloat = 14 * (1 - 0.3 * CGFloat(max(0, pr - 0.8) / 0.2))
            ctx.fill(Path(ellipseIn: CGRect(x: q.x - d / 2, y: q.y - d / 2, width: d, height: d)), with: .color(p.culoare))
            ctx.fill(Path(ellipseIn: CGRect(x: q.x - d / 2 - 4, y: q.y - d / 2 - 4, width: d + 8, height: d + 8)), with: .color(p.culoare.opacity(0.18)))
        }
    }
}
