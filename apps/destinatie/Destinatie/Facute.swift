import SwiftUI
import AppKit
import ImageIO
import UniformTypeIdentifiers

// Rândul „Făcute” din Harta lunii (specificația Ioanei, destinatie-facute-v1.md):
// pașii gata coboară din rândurile ariilor în celula săptămânii lor.
// Mișcarea e un strat peste Grid: cardul zboară între dreptunghiul de unde pleacă și cel unde aterizează.
// Așa se poate desena și cadru cu cadru, fără animații (`--zbor`), exact cu același cod.

/// Timpii mișcării, într-un singur loc.
enum Miscare {
    /// Bifa se desenează pe loc, apoi pornește coborârea.
    static let coborare = 0.35
    /// Cât durează zborul; aterizarea (pop, licăr, numărul) vine după.
    static let zbor = 0.7
    static var aterizare: Double { coborare + zbor }
    static let resort = Spring(duration: 0.7, bounce: 0.18)
    static let arc = Animation.spring(duration: 0.7, bounce: 0.18)
    /// Mai mulți pași deodată pleacă pe rând, la 0,15 s unul de altul.
    static let intrePasi = 0.15
    /// Când rândul „Făcute” devine vizibil, mișcarea pornește după 0,4 s.
    static let dupaVizibil = 0.4

    /// Pop-ul bifei la aterizare: 1 → 1,25 în 0,12 s, apoi înapoi cu un arc.
    static func pop() -> KeyframeTimeline<Double> {
        KeyframeTimeline(initialValue: 1.0) {
            LinearKeyframe(1.25, duration: 0.12, timingCurve: .easeOut)
            SpringKeyframe(1.0, duration: 0.3, spring: Spring(duration: 0.3, bounce: 0.4))
        }
    }
    /// Licărul celulei: aprins pe loc, stins în 1 s (0,6 s cu Reduce Motion).
    static func licar(_ durata: Double) -> KeyframeTimeline<Double> {
        KeyframeTimeline(initialValue: 0.0) {
            MoveKeyframe(1.0)
            LinearKeyframe(0.0, duration: durata, timingCurve: .easeOut)
        }
    }
}

/// Un card în drum între rânduri. `spre` e cheia cadrului de destinație („f:id” jos, „s:id” sus).
struct Zbor: Equatable {
    var de: CGRect
    var spre: String
    var progres: Double
    var inSus: Bool { spre.hasPrefix("s:") }
}

/// Cadrele cardurilor din hartă, în spațiul „harta”. Cheia: „s:id” în rândul ariei, „f:id” în „Făcute”.
struct CadrePas: PreferenceKey {
    static let defaultValue: [String: CGRect] = [:]
    static func reduce(value: inout [String: CGRect], nextValue: () -> [String: CGRect]) {
        value.merge(nextValue()) { $1 }
    }
}

/// Ultimele cadre văzute; nu redesenează nimic (se citesc doar când pornește un zbor).
final class CutieCadre {
    var r: [String: CGRect] = [:]
}

extension View {
    func cadruPas(_ cheie: String) -> some View {
        background(GeometryReader { g in
            Color.clear.preference(key: CadrePas.self, value: [cheie: g.frame(in: .named("harta"))])
        })
    }
}

/// Pecetea: cerc albastru cu bifă albă. În „Azi” e pătratul pe care îl apeși; aici e cercul.
struct Bifa: View {
    /// true: bifa se desenează singură când apare (pe cardul care urmează să coboare).
    var deseneaza = false
    @State private var desenat = false

    var body: some View {
        ZStack {
            Circle().fill(C.pro)
            if !deseneaza || desenat {
                Image(systemName: "checkmark")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundStyle(.white)
                    .transition(.symbolEffect(.drawOn))
            }
        }
        .frame(width: 18, height: 18)
        .shadow(color: C.pro.opacity(0.25), radius: 3, y: 1)
        .accessibilityHidden(true)
        .onAppear { if deseneaza { withAnimation(.easeOut(duration: 0.3)) { desenat = true } } }
    }
}

/// Un pas făcut, în rândul „Făcute”: bifa, textul netăiat, aria, ownerul și data.
struct CardFacut: View {
    var pas: Pas
    var stins: Bool
    /// Crește la fiecare aterizare: pornește pop-ul bifei.
    var pop = 0
    /// Doar la `--zbor`: scara bifei la momentul cadrului.
    var popTest: Double? = nil
    /// Panoul „Făcute” al departamentului: ziua terminării (`gata_la`), sau termenul cu „≈” dacă ziua nu e notată;
    /// fără termen, `aproxText` (titlul săptămânii). nil = ca pe Harta lunii (termenul).
    var data: String? = nil
    var aproximativ = false
    var aproxText: String? = nil

    private var textData: String? {
        if let d = data { return (aproximativ ? "≈ " : "") + Zile.scurt(d) }
        if aproximativ, let t = aproxText { return "≈ " + t }
        return pas.termen.map { Zile.scurt($0) }
    }

    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            if let s = popTest {
                Bifa().scaleEffect(s)
            } else {
                // aceleași valori ca Miscare.pop() (acolo pentru cadrele de test)
                Bifa().keyframeAnimator(initialValue: 1.0, trigger: pop) { c, s in c.scaleEffect(s) } keyframes: { _ in
                    LinearKeyframe(1.25, duration: 0.12, timingCurve: .easeOut)
                    SpringKeyframe(1.0, duration: 0.3, spring: Spring(duration: 0.3, bounce: 0.4))
                }
            }
            VStack(alignment: .leading, spacing: 4) {
                Text(pas.text).font(F.inter(15)).foregroundStyle(C.text)
                    .lineLimit(3)
                    .fixedSize(horizontal: false, vertical: true)
                HStack(spacing: 8) {
                    if let a = pas.arie, !a.isEmpty { Chip(id: a) }
                    if !pas.owner.isEmpty { Text(pas.owner) }
                    if let t = textData {
                        Text(t).help(aproximativ ? "Ziua în care s-a terminat nu e notată; e termenul planificat." : "")
                    }
                    if let e = pas.extern { SemnBoard(extern: e) }
                }
                .font(F.inter(14)).foregroundStyle(C.muted)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 9).padding(.vertical, 7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 9).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 9).strokeBorder(C.pro.opacity(0.14), lineWidth: 1))
        .opacity(stins ? 0.25 : 1)
        .help(pas.text)
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Făcut: \(pas.text)")
        .accessibilityValue(valoare)
    }

    private var valoare: String {
        guard data != nil || aproximativ else { return [pas.owner, Zile.scurt(pas.termen)].filter { !$0.isEmpty }.joined(separator: ", ") }
        let zi = data.map { Zile.lung($0).replacingOccurrences(of: " " + String($0.prefix(4)), with: "") } ?? aproxText ?? ""
        return "\(pas.owner), \(aproximativ ? "cam pe" : "terminat pe") \(zi)"
    }
}

/// Licărul cald al celulei la aterizare.
struct Licar: View {
    var trigger: Int
    var durata: Double
    var test: Double?

    var body: some View {
        let strat = RoundedRectangle(cornerRadius: 12).fill(C.piersica.opacity(0.35)).padding(3)
        if let v = test {
            strat.opacity(v)
        } else {
            // aceleași valori ca Miscare.licar() (acolo pentru cadrele de test)
            strat.keyframeAnimator(initialValue: 0.0, trigger: trigger) { c, v in c.opacity(v) } keyframes: { _ in
                MoveKeyframe(1.0)
                LinearKeyframe(0.0, duration: durata, timingCurve: .easeOut)
            }
        }
    }
}

/// Cardul în zbor: poziția și lățimea se interpolează între cele două cadre, cu arcul.
struct CardInZbor<Continut: View>: View, Animatable {
    var progres: Double
    var de: CGRect
    var la: CGRect
    @ViewBuilder var continut: Continut

    var animatableData: Double {
        get { progres }
        set { progres = newValue }
    }

    var body: some View {
        let p = CGFloat(progres)
        let x = de.minX + (la.minX - de.minX) * p
        let y = de.minY + (la.minY - de.minY) * p
        let w = max(40, de.width + (la.width - de.width) * p)
        // umbra crește pe drum și se stinge la aterizare: cardul „se ridică” din rând
        let umbra = 0.20 * sin(Double.pi * min(1, max(0, progres)))
        continut
            .frame(width: w, alignment: .topLeading)
            .shadow(color: C.pro.opacity(umbra), radius: 12, y: 6)
            .offset(x: x, y: y)
    }
}

/// Un cadru de test al mișcării (`--zbor`): starea la momentul `t` (secunde de la bifare), fără animații.
struct ZborTest {
    var id: String
    var t: Double
    /// Cadrul cardului înainte să plece; nil la prima trecere, când îl măsurăm.
    var de: CGRect?
    /// Scrise de trecerile de măsurare, citite de cadre (doar la `--zbor`).
    @MainActor static var sursa: CGRect?
    @MainActor static var tinta: CGRect?
    @MainActor static var origine: CGPoint = .zero
    @MainActor static func masoara(sursa s: CGRect?, tinta d: CGRect?, origine o: CGPoint) {
        if let s { sursa = s }
        if let d { tinta = d }
        origine = o
    }
}

/// `Destinatie --zbor <idPas> --captura <fisier.gif>`: desenează coborârea unui pas, cadru cu cadru,
/// pe datele din folderul curent (fără să scrie în ele) și le pune într-un GIF.
enum ProbaZbor {
    @MainActor
    static func gif(store: Store, nav: Nav, id: String, cale: String) {
        let luna = ProcessInfo.processInfo.environment["DESTINATIE_LUNA"] ?? store.lunaCurenta
        guard let l = store.luni[luna], let p = l.pasi.first(where: { $0.id == id }) else {
            FileHandle.standardError.write("--zbor: pasul \(id) nu e în luna \(luna)\n".data(using: .utf8)!)
            return
        }
        if store.stare(p) == .gata {
            FileHandle.standardError.write("--zbor: pasul \(id) e deja gata; alege unul deschis\n".data(using: .utf8)!)
            return
        }
        @MainActor func vedere(_ t: Double, _ de: CGRect?) -> some View {
            Harta(luna: l, filtru: .constant("Toți"), test: ZborTest(id: id, t: t, de: de))
                .padding(.horizontal, 52).padding(.vertical, 28)
                .frame(width: 1440)
                .background(Fundal())
                .environment(store).environment(nav)
                .environment(\.colorScheme, .light)
        }
        // 1. de unde pleacă cardul (cu bifa deja pe el)
        ZborTest.sursa = nil
        _ = ImageRenderer(content: vedere(0, nil)).cgImage
        guard let de = ZborTest.sursa else {
            FileHandle.standardError.write("--zbor: n-am găsit cardul pasului pe hartă\n".data(using: .utf8)!)
            return
        }
        // 2. unde aterizează, ca să decupăm doar zona drumului
        ZborTest.tinta = nil
        _ = ImageRenderer(content: vedere(Miscare.aterizare + 5, de)).cgImage
        let la = ZborTest.tinta ?? de
        let scara: CGFloat = 0.75
        let o = ZborTest.origine
        let y0 = max(0, o.y + min(de.minY, la.minY) - 160), y1 = o.y + max(de.maxY, la.maxY) + 140
        let decupaj = CGRect(x: 0, y: y0 * scara, width: 1440 * scara, height: (y1 - y0) * scara).integral
        // 3. cadrele: puțin înainte de bifare, până după licăr
        let fps = 20.0
        let timpi = stride(from: -0.2, through: Miscare.aterizare + 1.1, by: 1 / fps).map { $0 }
        let url = URL(fileURLWithPath: cale) as CFURL
        guard let dest = CGImageDestinationCreateWithURL(url, UTType.gif.identifier as CFString, timpi.count, nil) else { return }
        CGImageDestinationSetProperties(dest, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
        var scrise = 0
        for (i, t) in timpi.enumerated() {
            let r = ImageRenderer(content: vedere(t, de))
            r.scale = scara
            guard let tot = r.cgImage, let img = tot.cropping(to: decupaj) else { continue }
            // primul și ultimul cadru stau mai mult, ca să se vadă „înainte” și „după”
            let pauza = i == 0 ? 1.0 : (i == timpi.count - 1 ? 2.0 : 1 / fps)
            CGImageDestinationAddImage(dest, img, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFDelayTime: pauza]] as CFDictionary)
            scrise += 1
        }
        CGImageDestinationFinalize(dest)
        FileHandle.standardOutput.write("--zbor: \(scrise) cadre, de la \(Int(de.minX)),\(Int(de.minY))\n".data(using: .utf8)!)
    }
}

/// Proba live, pentru agenți (DESTINATIE_PROBA=1, pe o copie a datelor): fereastra stă transparentă și nu primește clicuri,
/// aplicația nu apare în Dock; se deschide ACUM (ecranul lunii nu mai există), după 5 s derulează cea mai lungă listă până la capăt, după 12 s se închide.
/// Harta scrie în stderr ce face (pași în așteptare, vizibilitate, zbor, aterizare), ca să se poată verifica fără ecran.
enum ProbaLive {
    static let activ = ProcessInfo.processInfo.environment["DESTINATIE_PROBA"] != nil

    static func jurnal(_ s: String) {
        guard activ else { return }
        let t = String(format: "%.2f", Date().timeIntervalSince(start))
        let linie = "[proba \(t)] \(s)\n".data(using: .utf8)!
        FileHandle.standardError.write(linie)
        // Instanța pornită de repornire (Actualizare.swift) nu are stderr-ul nostru: scrie și în DESTINATIE_JURNAL.
        if let f = ProcessInfo.processInfo.environment["DESTINATIE_JURNAL"], let h = FileHandle(forWritingAtPath: f) ?? {
            FileManager.default.createFile(atPath: f, contents: nil); return FileHandle(forWritingAtPath: f) }() {
            h.seekToEndOfFile(); h.write(linie); try? h.close()
        }
    }
    nonisolated(unsafe) static var start = Date()

    @MainActor
    static func ruleaza(store: Store, nav: Nav) async {
        start = Date()
        if let v = ProcessInfo.processInfo.environment["DESTINATIE_PROBA"], v.hasPrefix("acum-") {
            await ProbaAcum.live(store: store, nav: nav, cerere: v); return
        }
        if ProcessInfo.processInfo.environment["DESTINATIE_PROBA"] == "unul-decis" { await ProbaDecis.live(store: store, nav: nav); return }
        if ProcessInfo.processInfo.environment["DESTINATIE_PROBA"] == "unul-glisare" { await ProbaGlisare.live(store: store, nav: nav); return }
        if ProcessInfo.processInfo.environment["DESTINATIE_PROBA"] == "departamente" { await ProbaDepartamente.live(store: store, nav: nav); return }
        if let v = ProcessInfo.processInfo.environment["DESTINATIE_PROBA"], v.hasPrefix("actualizare") {
            await actualizare(nav: nav, cuToast: v == "actualizare-toast"); return
        }
        nav.ecran = .acum; nav.fataAcum = .lista
        for w in NSApp.windows {
            w.alphaValue = 0
            w.ignoresMouseEvents = true
            w.setFrame(NSRect(x: 0, y: 0, width: 1440, height: 900), display: false)
        }
        jurnal("pornit, ACUM")
        try? await Task.sleep(for: .seconds(5))
        if let sv = NSApp.windows.flatMap({ scrolluri($0.contentView) }).max(by: { ($0.documentView?.frame.height ?? 0) < ($1.documentView?.frame.height ?? 0) }),
           let doc = sv.documentView {
            let y = doc.isFlipped ? doc.frame.height - sv.contentView.bounds.height : 0
            sv.contentView.scroll(to: NSPoint(x: 0, y: y))
            sv.reflectScrolledClipView(sv.contentView)
            jurnal("derulat la capăt (document \(Int(doc.frame.height)) pt)")
        } else {
            jurnal("n-am găsit derularea")
        }
        try? await Task.sleep(for: .seconds(7))
        jurnal("gata")
        NSApp.terminate(nil)
    }

    /// `DESTINATIE_PROBA=actualizare` (sau `actualizare-toast`), pornită de pe DESTINATIE_INSTALAT: prima instanță
    /// trece pe Departamente › Product, cu fereastra într-un loc anume, și așteaptă versiunea nouă (cu toast-ul „Anulează”
    /// deschis, la `actualizare-toast`). Instanța repornită notează ce a reluat, rămâne 10 s (ca să vedem că
    /// reîncarcă datele scrise între timp) și se închide.
    @MainActor
    private static func actualizare(nav: Nav, cuToast: Bool) async {
        for w in NSApp.windows { w.alphaValue = 0; w.ignoresMouseEvents = true }
        if Actualizare.reluat {
            try? await Task.sleep(for: .seconds(10))
            jurnal("gata, închid instanța repornită: ecran \(Actualizare.cheie(nav.ecran)), departamentul \(nav.departament ?? "-"), fereastra \(Actualizare.fereastra.map { NSStringFromRect($0.frame) } ?? "-")")
            NSApp.terminate(nil); return
        }
        nav.ecran = .departamente
        nav.departament = "product"
        try? await Task.sleep(for: .milliseconds(300))
        if let w = Actualizare.fereastra { w.setFrame(NSRect(x: 120, y: 140, width: 1280, height: 800), display: false) }
        jurnal("pornit v\(Actualizare.versiune) din \(Actualizare.pornitDin.path): ecran \(Actualizare.cheie(nav.ecran)), departamentul \(nav.departament ?? "-"), fereastra \(Actualizare.fereastra.map { NSStringFromRect($0.frame) } ?? "-")")
        if cuToast {
            nav.arataToast("Lăsat", .init(id: "proba", fel: .drop, stareDinainte: "", rand: nil, text: "proba"))
            jurnal("toast „Lăsat · Anulează” deschis (pleacă singur în 6 s)")
        }
        try? await Task.sleep(for: .seconds(240))
        jurnal("EROARE: nicio repornire în 4 minute")
        NSApp.terminate(nil)
    }

    private static func scrolluri(_ v: NSView?) -> [NSScrollView] {
        guard let v else { return [] }
        return (v as? NSScrollView).map { [$0] } ?? [] + v.subviews.flatMap { scrolluri($0) }
    }
}
