import SwiftUI
import AppKit

/// Glisarea cu două degete pe trackpad în „Unul câte unul” (Alex, 2026-12-18: „să pot da swipe fără să trebuiască să apăs pe
/// touchpad. Să meargă cu 2 degete”). Regulile stau aici, fără AppKit, ca proba `--glisare-cifre` să le verifice pe secvențe
/// sintetice; `MonitorGlisare` doar traduce evenimentele `scrollWheel` și trimite rezultatul aceluiași drum ca ← / →.
struct GlisareDouaDegete: Equatable {
    /// Faza unui eveniment: `phase` de la trackpad; `inertie` = `momentumPhase` (după ridicarea degetelor); `fara` = rotița unui mouse.
    enum Faza: String, Codable { case incepe, schimba, sfarsit, anulat, inertie, fara }
    struct Ev: Codable, Equatable {
        var faza: Faza
        var dx: Double                  // scrollingDeltaX, așa cum vine
        var dy: Double
        var t: Double = 0               // secunde (timestamp-ul evenimentului)
        var precis = true               // hasPreciseScrollingDeltas (trackpad)
        var inversat = true             // isDirectionInvertedFromDevice („natural scrolling”)
    }
    enum Rezultat: String, Codable, Equatable { case nimic, urmareste, stanga, dreapta, revine }

    static let prag: Double = 120       // ca tragerea cu mouse-ul (140), puțin mai mic: degetele fac drumuri mai scurte
    static let pragAruncare: Double = 40, vitezaAruncare: Double = 800   // o glisare scurtă și rapidă (pt / s)
    static let decide: Double = 8       // după câte puncte se hotărăște: orizontal (cardul) sau vertical (derularea)

    private(set) var x: Double = 0      // drumul degetelor: pozitiv = spre dreapta, oricum ar fi setată derularea
    private(set) var y: Double = 0
    private(set) var orizontal = false
    private(set) var vertical = false
    private var urme: [(t: Double, x: Double)] = []

    static func == (a: Self, b: Self) -> Bool { a.x == b.x && a.y == b.y && a.orizontal == b.orizontal && a.vertical == b.vertical }

    /// Un eveniment: ce face cardul și dacă evenimentul e consumat (altfel merge mai departe, la derulare).
    mutating func eveniment(_ e: Ev) -> (Rezultat, consumat: Bool) {
        guard e.precis else { return (.nimic, false) }
        switch e.faza {
        case .fara: return (.nimic, false)
        case .inertie: return (.nimic, orizontal)                  // inerția nu declanșează a doua oară
        case .incepe:
            self = GlisareDouaDegete()
            return (.nimic, false)
        case .schimba:
            if vertical { return (.nimic, false) }
            x += e.inversat ? e.dx : -e.dx
            y += e.inversat ? e.dy : -e.dy
            urme.append((e.t, x)); urme.removeAll { $0.t < e.t - 0.1 }
            if !orizontal {
                guard abs(x) + abs(y) >= Self.decide else { return (.nimic, false) }
                if abs(x) > abs(y) * 1.2 { orizontal = true } else { vertical = true; return (.nimic, false) }
            }
            return (.urmareste, true)
        case .sfarsit, .anulat:
            guard orizontal else { self = GlisareDouaDegete(); return (.nimic, false) }
            let v = urme.count > 1 ? (urme.last!.x - urme.first!.x) / max(0.016, urme.last!.t - urme.first!.t) : 0
            let r: Rezultat
            if e.faza == .anulat { r = .revine }
            else if x >= Self.prag || (x >= Self.pragAruncare && v >= Self.vitezaAruncare) { r = .dreapta }
            else if x <= -Self.prag || (x <= -Self.pragAruncare && v <= -Self.vitezaAruncare) { r = .stanga }
            else { r = .revine }
            let ramas = orizontal
            self = GlisareDouaDegete(); orizontal = ramas         // ține minte, ca inerția de după să fie consumată
            return (r, true)
        }
    }
}

/// Monitorul local pentru `scrollWheel`: doar în fereastra aplicației, pe fața „Unul câte unul”, cât nu e deschis nimic peste card.
@MainActor
final class MonitorGlisare {
    private var m: Any?
    private var g = GlisareDouaDegete()

    /// `activ`: pagina poate primi gestul acum; `urmareste`: cât e tras cardul; `gata`: ← / → la ridicarea degetelor.
    func porneste(activ: @escaping () -> Bool, urmareste: @escaping (Double) -> Void, revine: @escaping () -> Void,
                  directie: @escaping (Bool) -> Void) {
        guard m == nil else { return }
        m = NSEvent.addLocalMonitorForEvents(matching: .scrollWheel) { [weak self] ev in
            // proba live (ProbaGlisare) pune evenimente sintetice fără fereastră; în aplicație, doar fereastra principală
            let fereastra = MonitorGlisare.fereastraPrincipala(ev.window) || (ProbaLive.activ && ev.window == nil)
            guard let self, fereastra, activ() else { return ev }
            let faza: GlisareDouaDegete.Faza =
                ev.momentumPhase != [] ? .inertie
                : ev.phase.contains(.began) ? .incepe
                : ev.phase.contains(.changed) ? .schimba
                : ev.phase.contains(.ended) ? .sfarsit
                : ev.phase.contains(.cancelled) ? .anulat : .fara
            let (r, consumat) = self.g.eveniment(.init(faza: faza, dx: ev.scrollingDeltaX, dy: ev.scrollingDeltaY, t: ev.timestamp,
                                                       precis: ev.hasPreciseScrollingDeltas, inversat: ev.isDirectionInvertedFromDevice))
            switch r {
            case .urmareste: urmareste(self.g.x)
            case .dreapta: directie(true)
            case .stanga: directie(false)
            case .revine: revine()
            case .nimic: break
            }
            return consumat ? nil : ev
        }
    }

    /// Fereastra aplicației (minim 1100 pt lățime), nu un popover („Tot textul”) sau fereastra din bara de meniu. Nu cerem să fie
    /// fereastra activă: derularea ajunge la fereastra de sub cursor și când Destinație nu e în față.
    static func fereastraPrincipala(_ w: NSWindow?) -> Bool {
        guard let w, !(w is NSPanel), w.frame.width >= 1000 else { return false }
        let n = String(describing: type(of: w))
        return !n.contains("Popover") && !n.contains("StatusBar") && !n.contains("MenuBarExtra")
    }

    func opreste() {
        if let m { NSEvent.removeMonitor(m) }
        m = nil
        g = GlisareDouaDegete()
    }
}
