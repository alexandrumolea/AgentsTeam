import SwiftUI
import AppKit

/// Ceasul din „Unul câte unul” în bara de meniu a Mac-ului (Alex, 2026-12-18): „▶ 12:34” cât merge, „⏸ 12:34” în pauză.
/// Același ceas ca pe card și în pastila din bara ferestrei: timpul vine din `timp/AAAA-LL.json` (Store.secundeAzi),
/// iar comenzile scriu prin aceleași funcții (Store.opresteCeasul, continua, gataUnul), sub lacătul lui `dest`.
/// Merge și cu fereastra închisă sau minimizată, cât timp aplicația rulează. Dispare când ceasul se oprește.
@MainActor
enum CeasBara {
    /// Pasul de pe ceas: sesiunea deschisă, altfel cel pus pe pauză.
    static func id(store: Store, nav: Nav) -> String? { store.sesiuneDeschisa?.id ?? nav.pauza }

    /// Apare în bară doar cât merge ceasul sau e în pauză; niciodată în rulările fără ecran și în proba live.
    static func arata(store: Store, nav: Nav) -> Bool {
        !FaraFereastra.ceruta && !ProbaLive.activ && id(store: store, nav: nav) != nil
    }

    static func element(store: Store, nav: Nav) -> Element? {
        guard let i = id(store: store, nav: nav) else { return nil }
        return store.elemente().first { $0.id == i && $0.stare != "gata" }
    }

    /// „Deschide Destinație” pe „Unul câte unul”: aduce fereastra (și din Dock, dacă e minimizată) sau deschide una nouă.
    static func deschide(nav: Nav, openWindow: OpenWindowAction) {
        nav.ecran = .acum
        nav.fataAcum = .unul
        NSApp.activate(ignoringOtherApps: true)
        if let w = NSApp.windows.first(where: { $0.canBecomeMain && ($0.isVisible || $0.isMiniaturized) }) {
            if w.isMiniaturized { w.deminiaturize(nil) }
            w.makeKeyAndOrderFront(nil)
        } else {
            openWindow(id: "main")
        }
    }

    static func pauza(store: Store, nav: Nav, openWindow: OpenWindowAction) {
        guard let i = store.sesiuneDeschisa?.id else { return }
        // ceasul uitat cere întâi „Cât ai lucrat de fapt?”, care stă pe card
        if store.minuteCeasUitat != nil { deschide(nav: nav, openWindow: openWindow); return }
        do { try store.opresteCeasul(); nav.pauza = i } catch { NSSound.beep() }
    }

    static func continua(store: Store, nav: Nav) {
        guard let i = nav.pauza, store.sesiuneDeschisa == nil else { return }
        do { try store.continua(i); nav.pauza = nil } catch { NSSound.beep() }
    }

    /// Gata din bară. La o decizie (care întreabă „Ce ai decis?”) și la ceasul uitat, deschide cardul și cere acolo Gata,
    /// ca să rămână un singur drum. Altfel scrie direct, ca butonul de pe card: bifa, toast-ul cu ⌘Z, rezultatul trecerii.
    static func gata(store: Store, nav: Nav, openWindow: OpenWindowAction) {
        guard let e = element(store: store, nav: nav) else { return }
        if e.ceCere == "decizie" || store.minuteCeasUitat != nil {
            deschide(nav: nav, openWindow: openWindow)
            nav.cardUnul = e.id
            nav.cerereUnul = .gata
            return
        }
        do {
            if store.sesiuneDeschisa?.id == e.id { try store.opresteCeasul() }
            let minute = store.minuteLucrate(e.id)
            let a = try store.gataUnul(e, decis: nil)
            nav.anulari.append(a)
            let t = AntetAcum.scurt(e.sensibil ? "Pas de sănătate" : e.text)
            nav.arataToast(e.parteaMea ? "Ai făcut partea ta: \(t)" : "Gata: \(t)" + (minute > 0 ? " · \(Timp.durata(minute))" : ""), a)
            nav.noteaza(.init(id: e.id, fel: e.parteaMea ? .parteaMea : .gata, minute: minute), azi: store.aziText)
            nav.pauza = nil
            nav.cardUnul = nil
        } catch { NSSound.beep() }
    }

    /// Textul din bară, în cifre de lățime fixă (ca să nu sară la fiecare secundă), desenat ca imagine-șablon:
    /// macOS îl colorează singur pe bara deschisă sau închisă.
    static func imagine(_ text: String) -> NSImage {
        let atr: [NSAttributedString.Key: Any] = [.font: NSFont.monospacedDigitSystemFont(ofSize: 13, weight: .medium), .foregroundColor: NSColor.black]
        // U+FE0E: ▶ și ⏸ ca simboluri de text, nu ca emoji colorate
        let s = NSAttributedString(string: text.replacingOccurrences(of: "▶", with: "▶\u{FE0E}").replacingOccurrences(of: "⏸", with: "⏸\u{FE0E}"), attributes: atr)
        let m = s.size()
        // lățime fixă pe format (mm:ss sau h:mm:ss, până la 99 h), ca bara să nu sară la fiecare cifră sau la trecerea orei
        let sablon = text.split(separator: ":").count > 2 ? "▶\u{FE0E} 00:00:00" : "▶\u{FE0E} 00:00"
        let w = max(m.width, NSAttributedString(string: sablon, attributes: atr).size().width)
        let img = NSImage(size: NSSize(width: ceil(w), height: 16), flipped: false) { r in
            s.draw(at: NSPoint(x: 0, y: (r.height - m.height) / 2))
            return true
        }
        img.isTemplate = true
        return img
    }

    static func text(secunde: Double, pauza: Bool) -> String { (pauza ? "⏸ " : "▶ ") + Timp.ceas(secunde) }
}

/// Bifa de secundă pentru eticheta din bară (o singură sursă de „acum”; timpul vine tot din timp/).
@MainActor @Observable
final class TicCeas {
    static let shared = TicCeas()
    var acum = Date()
    private var timer: Timer?
    private init() {
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
            Task { @MainActor in TicCeas.shared.acum = Date() }
        }
    }
}

struct CeasBaraEticheta: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var body: some View {
        let _ = TicCeas.shared.acum   // redesenează în fiecare secundă; ora vine din Timp.acum() (DESTINATIE_ACUM la teste)
        let id = CeasBara.id(store: store, nav: nav)
        let s = id.map { store.secundeAzi($0, acum: Timp.acum()) } ?? 0
        let p = store.sesiuneDeschisa == nil && nav.pauza != nil
        Image(nsImage: CeasBara.imagine(CeasBara.text(secunde: s, pauza: p)))
            .accessibilityLabel(p ? "Ceasul Destinație, în pauză, \(Int(s / 60)) minute" : "Ceasul Destinație, \(Int(s / 60)) minute")
    }
}

/// Meniul de la clic: titlul pasului, Pauză / Continuă, Gata (sau Am decis… / Am făcut partea mea), Deschide Destinație.
struct CeasBaraMeniu: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.openWindow) private var openWindow
    var body: some View {
        let e = CeasBara.element(store: store, nav: nav)
        let p = store.sesiuneDeschisa == nil && nav.pauza != nil
        if let e {
            Text(e.sensibil ? "Pas de sănătate" : AntetAcum.scurt(e.text))
            let m = store.minuteLucrate(e.id)
            if m > 0 { Text("\(Timp.durata(m)) până acum") }
            Divider()
            if p { Button("Continuă") { CeasBara.continua(store: store, nav: nav) } }
            else { Button("Pauză") { CeasBara.pauza(store: store, nav: nav, openWindow: openWindow) } }
            Button(e.ceCere == "decizie" ? "Am decis…" : e.parteaMea ? "Am făcut partea mea" : "Gata") {
                CeasBara.gata(store: store, nav: nav, openWindow: openWindow)
            }
            Divider()
        }
        Button("Deschide Destinație") { CeasBara.deschide(nav: nav, openWindow: openWindow) }
    }
}
