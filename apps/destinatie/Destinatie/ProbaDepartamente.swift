import AppKit
import SwiftUI

/// Tabul Departamente, fără ecran (specificația Ioanei, v2, secțiunea 8):
/// - `--ecran departamente --captura <png>`: fereastra întreagă, cu bara de sus (implicit 1440 × 900; `--latime`, `--inaltime`),
///   cu `--departament <id>` (implicit primul), `--plan-deschis`, `--surse`, `--ceas <id>` (pastila ceasului în bară, fără să scrie);
///   `--lista <dep>` (și `--mod mai-tarziu|in-asteptare`) sau `--fisa <slug>` pun panoul peste ea.
/// - `--departamente-ecran-cifre`: ce arată pagina fiecărui departament (numele, principiile citite, în ordinea de pe ecran, rândul „Planul și oamenii”), ca JSON.
/// - `--reia-cifre '<json>'`: ecranul și departamentul reluate dintr-o listă de stări salvate la repornire (Actualizare.Stare).
/// - `DESTINATIE_PROBA=departamente` (pe o copie a datelor): fereastra reală, transparentă; scrie în stderr dacă bara de sus încape
///   și ce fac tastele. Derularea animată la plan nu se vede aici: macOS nu desenează cadre într-o fereastră invizibilă.
enum ProbaDepartamente {
    static var ceruta: Bool { ["--departamente-ecran-cifre", "--reia-cifre"].contains { FaraFereastra.args.contains($0) } }

    @MainActor
    static func ruleaza(store: Store) -> Bool {
        let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
        func scrie<T: Encodable>(_ v: T) { FileHandle.standardOutput.write(((try? e.encode(v)) ?? Data()) + Data("\n".utf8)) }
        if FaraFereastra.args.contains("--departamente-ecran-cifre") {
            struct P: Encodable { var numar: Int?; var marime_titlu: Int; var categorie, titlu, afisat, cum, exemplu, sursa: String?; var propunere: Bool; var eticheta: String }
            struct D: Encodable { var id, nume, plan: String; var business: Bool; var principii: [P]; var sus, jos: String? }
            struct R: Encodable { var departamente: [D]; var lipsa: String?; var erori: [String] }
            let l = store.departamenteInOrdine.map { d in
                D(id: d.id, nume: store.numeDepartament(d), plan: store.cifrePlan(d.id).text, business: d.eBusiness,
                  principii: (d.principii?.grupuri ?? []).flatMap { g in g.principii.map { (g, $0.nr, $0.p) } }.map { g, nr, p in
                      P(numar: nr, marime_titlu: Int(g.marimeTitlu), categorie: p.categorie, titlu: p.titlu, afisat: p.titlu?.cuCratimaLegata, cum: p.cum, exemplu: p.exemplu, sursa: p.sursaText(azi: store.aziText), propunere: p.ePropunere, eticheta: p.eticheta(nr))
                  }, sus: store.departamentVecin(d.id, -1), jos: store.departamentVecin(d.id, 1))
            }
            scrie(R(departamente: l, lipsa: store.departamentDeschis("nu-exista")?.id, erori: store.erori))
            return true
        }
        if let j = FaraFereastra.valoare("--reia-cifre") {
            struct R: Encodable { var ecran, departament: String? }
            do {
                scrie(try JSONDecoder().decode([Actualizare.Stare].self, from: Data(j.utf8)).map {
                    R(ecran: $0.ecranDeReluat.map(Actualizare.cheie), departament: $0.departament)
                })
            } catch { FileHandle.standardError.write("EROARE --reia-cifre: \(error)\n".data(using: .utf8)!) }
            return true
        }
        return false
    }

    @MainActor
    static func captura(store: Store, nav: Nav, cale: String) {
        let w = CGFloat(Double(FaraFereastra.valoare("--latime") ?? "") ?? 1440), h = CGFloat(Double(FaraFereastra.valoare("--inaltime") ?? "") ?? 900)
        nav.ecran = .departamente
        nav.latime = w
        nav.departament = FaraFereastra.valoare("--departament") ?? FaraFereastra.lista
        nav.planDeschis = FaraFereastra.args.contains("--plan-deschis")
        nav.surse = FaraFereastra.args.contains("--surse")
        if let id = FaraFereastra.valoare("--ceas") { nav.pauza = id }
        let zona = CGSize(width: w, height: h - 52)
        let v = VStack(spacing: 0) {
            Comutator().frame(width: w, height: 52)
            ZStack(alignment: .topLeading) {
                DepartamenteContinut(marime: zona).blur(radius: nav.facute == nil && nav.fisa == nil ? 0 : 6)
                FacuteStrat(marime: zona)
                FisaStrat(marime: zona)
            }
        }
        .frame(width: w, height: h).clipped()
        .background(Fundal())
        .environment(store).environment(nav)
        .environment(\.inCaptura, true)
        .environment(\.colorScheme, .light)
        let r = ImageRenderer(content: v)
        r.scale = 2
        if let img = r.cgImage, let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: cale))
        }
    }

    // MARK: - Proba live

    @MainActor
    static func live(store: Store, nav: Nav) async {
        nav.ecran = .departamente
        nav.departament = nil
        for w in NSApp.windows { w.alphaValue = 0; w.ignoresMouseEvents = true }
        guard let w = NSApp.windows.first(where: { $0.toolbar != nil }) else { ProbaLive.jurnal("n-am găsit fereastra"); NSApp.terminate(nil); return }
        func bara(_ ce: String) {
            // un buton ajuns în meniul „»” nu mai e printre elementele vizibile ale barei
            let t = w.toolbar
            let ascunse = (t?.items.count ?? 0) - (t?.visibleItems?.count ?? 0)
            let lat = t?.visibleItems?.compactMap { $0.view?.frame.width }.max() ?? 0
            ProbaLive.jurnal("bara \(ce): fereastra \(Int(w.frame.width)) × \(Int(w.frame.height)), elemente \(t?.items.count ?? 0), în „»” \(ascunse), lățimea butoanelor \(Int(lat)), aspect \(w.effectiveAppearance.name.rawValue)")
        }
        for (lat, inalt) in [(1100.0, 720.0), (1279, 800), (1280, 800), (1440, 900)] {
            w.setFrame(NSRect(x: 0, y: 0, width: lat, height: inalt), display: true)
            nav.pauza = nil
            try? await Task.sleep(for: .milliseconds(700))
            bara("fără ceas")
            nav.pauza = store.elemente().first?.id
            try? await Task.sleep(for: .milliseconds(700))
            bara("cu ceasul")
        }
        nav.pauza = nil
        w.setFrame(NSRect(x: 0, y: 0, width: 1100, height: 720), display: true)

        func stare(_ ce: String) {
            func sv(_ v: NSView?) -> [NSScrollView] { guard let v else { return [] }; return ((v as? NSScrollView).map { [$0] } ?? []) + v.subviews.flatMap { sv($0) } }
            let p = sv(w.contentView).max { ($0.documentView?.frame.height ?? 0) < ($1.documentView?.frame.height ?? 0) }
            let der = p.map { "derulat \(Int($0.contentView.bounds.origin.y + $0.contentInsets.top)) din \(Int($0.documentView?.frame.height ?? 0)), vizibil \(Int($0.contentView.bounds.height))" } ?? "fără derulare"
            ProbaLive.jurnal("\(ce): ecran \(Actualizare.cheie(nav.ecran)), departament \(store.departamentDeschis(nav.departament)?.id ?? "-"), plan \(nav.planDeschis ? "deschis" : "închis"), panou \(nav.facute.map { "\($0.dep) \($0.luna)" } ?? "-"), \(der)")
        }
        /// O tastă ca de la tastatură (caracterele le pune macOS, după aranjamentul ales), prin scurtăturile ferestrei, apoi ale meniului.
        func apasa(_ nume: String, _ cod: CGKeyCode, _ m: CGEventFlags = []) async {
            if let cg = CGEvent(keyboardEventSource: nil, virtualKey: cod, keyDown: true) {
                cg.flags = m
                if let ev = NSEvent(cgEvent: cg) {
                    let f = w.performKeyEquivalent(with: ev), meniu = !f && NSApp.mainMenu?.performKeyEquivalent(with: ev) == true
                    ProbaLive.jurnal("  „\(ev.charactersIgnoringModifiers ?? "")”: \(f ? "fereastra" : meniu ? "meniul" : "nimeni")")
                }
            }
            try? await Task.sleep(for: .milliseconds(700))
            stare(nume)
        }
        let fn: CGEventFlags = [.maskSecondaryFn, .maskNumericPad]
        try? await Task.sleep(for: .milliseconds(700))
        stare("pornit")
        await apasa("↑ la primul", 126, fn)
        await apasa("↓", 125, fn)
        await apasa("→", 124, fn)
        await apasa("↓ cu planul deschis", 125, fn)
        nav.facute = FacuteDep(dep: store.departamentDeschis(nav.departament)?.id ?? "", luna: store.lunaCurenta)
        try? await Task.sleep(for: .milliseconds(500))
        await apasa("← în panoul „Făcute”", 123, fn)
        await apasa("↓ în panoul „Făcute”", 125, fn)
        await apasa("Esc", 53)
        await apasa("←", 123, fn)
        for _ in 0..<8 { nav.departament = store.departamentVecin(nav.departament, 1) }
        await apasa("↓ la ultimul", 125, fn)
        nav.ecran = .acum
        await apasa("⇧⌘6 din Acum", 22, [.maskCommand, .maskShift])
        await apasa("⌘6", 22, .maskCommand)
        await apasa("⇧⌘6", 22, [.maskCommand, .maskShift])
        await apasa("⌘4", 21, .maskCommand)
        await apasa("⌘5", 23, .maskCommand)
        await apasa("Esc fără panou", 53)
        ProbaLive.jurnal("gata")
        NSApp.terminate(nil)
    }
}
