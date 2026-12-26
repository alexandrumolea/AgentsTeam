import AppKit
import SwiftUI

/// Rulările fără ecran ale paginii „Unul câte unul” (I-041), pentru cli/teste/unul.test.mjs:
/// - `--pachet-cifre [--ce profesional|personal|toate] [--departament <id>] [--tot]`: pachetul, ca JSON (aceleași câmpuri ca `card`
///   din acum.mjs, plus de_unde și owner); cu departament, categoria se potrivește ca în aplicație (`ceCuDepartament`);
/// - `--departamente-unul-cifre [--ce …] [--tot]`: filtrul pe departament (id, nume, n), ca `dest pachet --departamente --json`;
/// - `--timp-cifre [--de-la AAAA-LL-ZZ]`: ca `dest timp --json`;
/// - scrierile, cu `DESTINATIE_ACUM=<ISO>` pentru ora: `--incep <id> [--anuleaza]`, `--opreste [--minute N] [--scurt]`,
///   `--continua <id>`, `--gata-unul <id> [--decis "<text>"] [--anuleaza]`, `--pastreaza <id> [--anuleaza]`,
///   `--renunt <id>` (Drop cu nota „Alex: renunț din Unul câte unul”), `--nu-acum-unul <id> [--anuleaza]` (ca `dest nu-acum <id>`).
/// Captura: `--ecran unul --captura <png>` (UnulCaptura, în UnulView.swift).
enum ProbaUnul {
    static let chei = ["--ceas-bara", "--pachet-cifre", "--departamente-unul-cifre", "--timp-cifre", "--incep", "--opreste", "--continua", "--gata-unul", "--pastreaza", "--renunt", "--nu-acum-unul", "--glisare-cifre", "--terminat-texte", "--obiective-cifre", "--titlu-cifre"]
    static var ceruta: Bool { chei.contains { FaraFereastra.args.contains($0) } }

    private static func scrie(_ s: String) { FileHandle.standardOutput.write((s + "\n").data(using: .utf8)!) }
    private static func eroare(_ s: String) { FileHandle.standardError.write(("EROARE " + s + "\n").data(using: .utf8)!) }

    @MainActor
    static func ruleaza(store: Store, nav: Nav) -> Bool {
        let a = FaraFereastra.args
        let v = FaraFereastra.valoare
        let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
        if a.contains("--obiective-cifre") {
            // Ce a citit aplicația din destinatie.json › obiective_noi (citirea tolerantă) și ce arată ⌘3 / ⌥⌘3,
            // pentru cli/teste/obiective-noi.test.mjs. null = cheia lipsește, deci ⌘3 arată ecranul vechi.
            struct O: Encodable { var ecran: String; var obiective_noi: ObiectiveNoi?; var asezare: Int?; var directia: [String]? }
            let o = store.destinatie?.obiective_noi
            let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
            let r = O(ecran: o == nil ? "arii" : "obiective", obiective_noi: o,
                      asezare: o.map { AsezareObiective($0.obiective.count, propozitii: $0.viziune.count).tip },
                      directia: o?.strategii?.compactMap(\.directia))   // ce scrie pe strategia lunii
            scrie(String(data: (try? e.encode(r)) ?? Data(), encoding: .utf8) ?? "")
            return true
        }
        if let t = v("--titlu-cifre") {
            // titlul cardului din Focus mode (TitluUnul): mărimea aleasă și pe câte rânduri, la fereastra dată
            // (`--latime`, `--inaltime`, ca la captură; cli/teste/titlu.test.mjs)
            let w = CGFloat(Double(v("--latime") ?? "") ?? 1440), h = CGFloat(Double(v("--inaltime") ?? "") ?? 900)
            let lat = UnulMasa.latCard(w), inalt = UnulMasa.inaltCard(h)
            let strans = inalt < 470
            let col = TitluUnul.latimeColoana(lat: lat, strans: strans)
            let (m, r) = TitluUnul.marime(t, latime: col, strans: strans)
            let o: [String: Any] = ["marime": Double(m), "randuri": r, "latime": Double(col), "strans": strans, "trunchiat": false]
            let d = (try? JSONSerialization.data(withJSONObject: o, options: [.sortedKeys])) ?? Data()
            FileHandle.standardOutput.write(d + Data("\n".utf8))
            return true
        }
        if let t = v("--terminat-texte") {
            // „aici,azi” → titlul și rândul cardului de final (cli/teste/gata-azi.test.mjs)
            let n = t.split(separator: ",").map { Int($0) }
            let r = PachetTerminat.texteGata(aici: n.first.flatMap { $0 } ?? 0, azi: n.count > 1 ? n[1] : nil)
            scrie("\(r.titlu)|\(r.rand)")
            return true
        }
        if let j = v("--glisare-cifre") {
            // secvențe sintetice de evenimente (cli/teste/glisare.test.mjs): pentru fiecare, rezultatele și dacă s-au consumat
            let secv = (try? JSONDecoder().decode([[GlisareDouaDegete.Ev]].self, from: Data(j.utf8))) ?? []
            let out = secv.map { s -> [[String: Any]] in
                var g = GlisareDouaDegete()
                return s.map { e in let (r, c) = g.eveniment(e); return ["r": r.rawValue, "c": c] }
            }
            let d = (try? JSONSerialization.data(withJSONObject: out)) ?? Data()
            FileHandle.standardOutput.write(d + Data("\n".utf8))
            return true
        }
        if a.contains("--departamente-unul-cifre") {
            struct D: Encodable { var id, nume: String; var n: Int }
            let ce = v("--ce").flatMap(CePachet.init(rawValue:)) ?? .toate
            let l = store.departamenteUnul(store.pachet(FiltruUnul(ce: ce, tot: a.contains("--tot")))).map { D(id: $0.id, nume: $0.nume, n: $0.n) }
            scrie(String(data: (try? e.encode(l)) ?? Data(), encoding: .utf8) ?? "")
            return true
        }
        if a.contains("--pachet-cifre") {
            struct C: Encodable {
                var id, tip: String; var legatura, rezerva, principal, ce_e_de_facut, recomandare: String?
                var obiective: [String: String]?; var nu_se_mai_leaga: Bool; var nu_acum: Int; var motive: [String]; var banda: String
                var de_unde, owner: String?
            }
            var f = FiltruUnul(ce: v("--ce").flatMap(CePachet.init(rawValue:)) ?? .profesional, departament: v("--departament"), tot: a.contains("--tot"))
            f.ce = store.ceCuDepartament(f)
            let l = store.pachet(f).map { c in
                C(id: c.id, tip: c.tip, legatura: c.legatura, rezerva: c.rezerva, principal: c.principal, ce_e_de_facut: c.ceEDeFacut,
                  recomandare: c.recomandare, obiective: c.obiective.map { Dictionary($0, uniquingKeysWith: { x, _ in x }) },
                  nu_se_mai_leaga: c.nuSeMaiLeaga, nu_acum: c.nuAcum, motive: c.motive, banda: c.banda, de_unde: c.e.deUnde, owner: c.e.owner)
            }
            scrie(String(data: (try? e.encode(l)) ?? Data(), encoding: .utf8) ?? "")
            return true
        }
        // eticheta din bara de meniu: textul („▶ 12:34” / „⏸ 12:34” / gol când nu apare); cu --captura-bara <png>, și imaginea ei
        // pe o bară deschisă la culoare, de două ori mai mare (meniul în sine se vede doar în aplicația pornită)
        if a.contains("--ceas-bara") {
            if let i = v("--pauza-pe") { nav.pauza = i }   // pauza ține doar cât rulează aplicația: aici o pune proba
            let id = CeasBara.id(store: store, nav: nav)
            let p = store.sesiuneDeschisa == nil && nav.pauza != nil
            let t = id.map { CeasBara.text(secunde: store.secundeAzi($0, acum: Timp.acum()), pauza: p) } ?? ""
            scrie(t)
            if let cale = v("--captura-bara"), !t.isEmpty {
                let titlu = CeasBara.element(store: store, nav: nav).map { AntetAcum.scurt($0.text) } ?? ""
                let vw = VStack(alignment: .trailing, spacing: 0) {
                    HStack(spacing: 18) {
                        Image(systemName: "wifi").font(.system(size: 14))
                        Image(nsImage: CeasBara.imagine(t)).renderingMode(.template)
                        Text("Vin. 18 dec. 17:05").font(.system(size: 13, weight: .medium))
                    }
                    .foregroundStyle(.black).padding(.horizontal, 14).frame(height: 24)
                    .frame(maxWidth: .infinity, alignment: .trailing).background(Color(white: 0.93))
                    VStack(alignment: .leading, spacing: 6) {
                        Text(titlu).foregroundStyle(.secondary)
                        Divider()
                        Text(p ? "Continuă" : "Pauză")
                        Text(CeasBara.element(store: store, nav: nav)?.ceCere == "decizie" ? "Am decis…" : "Gata")
                        Divider()
                        Text("Deschide Destinație")
                    }
                    .font(.system(size: 13)).padding(10).frame(width: 240, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 8).fill(.white).shadow(radius: 4))
                    .padding(.trailing, 120).padding(.top, 4)
                }
                .frame(width: 520, height: 190, alignment: .top).background(Color(white: 0.85))
                .environment(\.colorScheme, .light)
                let r = ImageRenderer(content: vw)
                r.scale = 2
                if let img = r.cgImage, let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
                    try? png.write(to: URL(fileURLWithPath: cale))
                }
            }
            return true
        }
        if a.contains("--timp-cifre") {
            var p: (de_la: String?, pana_la: String?) = (v("--de-la"), v("--pana-la"))
            if let f = v("--perioada") { let x = Store.perioadaTimp(store.aziText, luna: f == "luna", inapoi: Int(v("--inapoi") ?? "0") ?? 0); p = (x.de_la, x.pana_la) }
            scrie(String(data: (try? e.encode(store.timpCifre(deLa: p.de_la, panaLa: p.pana_la))) ?? Data(), encoding: .utf8) ?? "")
            return true
        }
        func element(_ id: String) -> Element? {
            guard let x = store.elemente(tot: true).first(where: { $0.id == id && $0.stare != "gata" }) else { eroare("\(id) nu e deschis"); return nil }
            return x
        }
        do {
            if let id = v("--incep") {
                guard let x = element(id) else { return true }
                let an = try store.incep(x)
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                scrie("\(id) incep\(an.inLucru ? " în-lucru" : "")\(a.contains("--anuleaza") ? " anulat" : "")")
                return true
            }
            if a.contains("--opreste") {
                try store.opresteCeasul(pastreazaScurt: a.contains("--scurt"), minute: v("--minute").flatMap { Int($0) })
                scrie("oprit")
                return true
            }
            if let id = v("--continua") { try store.continua(id); scrie("\(id) continua"); return true }
            if let id = v("--gata-unul") {
                guard let x = element(id) else { return true }
                if store.sesiuneDeschisa?.id == id { try store.opresteCeasul(pastreazaScurt: x.ceCere == "decizie") }
                let an = try store.gataUnul(x, decis: v("--decis"))
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                scrie("\(id) \(an.fel == .parteaMea ? "partea-mea" : an.fel == .rand ? "rand" : "gata")\(an.decis ? " decis" : "")\(a.contains("--anuleaza") ? " anulat" : "")")
                return true
            }
            if let id = v("--pastreaza") {
                guard let x = element(id) else { return true }
                let an = try store.pastreaza(x)
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                scrie("\(id) pastrat\(a.contains("--anuleaza") ? " anulat" : "")")
                return true
            }
            if let id = v("--nu-acum-unul") {
                guard let x = element(id) else { return true }
                guard let an = try store.nuAcum(x) else { scrie("\(id) doar-preferinta"); return true }
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                scrie("\(id) nu-acum\(a.contains("--anuleaza") ? " anulat" : "")")
                return true
            }
            if let id = v("--renunt") {
                guard let x = element(id) else { return true }
                let card = store.pachet(.toate).first { $0.id == id }
                _ = try store.lasa(x, nota: Scrieri.notaRenunt + (card?.nuSeMaiLeaga == true ? "; nu se mai leagă de obiective" : ""))
                scrie("\(id) renunt")
                return true
            }
        } catch { eroare("\(error)"); return true }
        return false
    }
}

/// Proba live a ferestrei „Ce ai decis?” (bugul din 2026-12-18: textul se golea și fereastra nu se mai închidea), pe vederea
/// reală, într-o fereastră transparentă care nu primește clicuri: `DESTINATIE_PROBA=unul-decis DESTINATIE_PROBA_CARD=<id>
/// [DESTINATIE_PROBA_ESC=<id>]`, doar pe o copie a datelor. Pe primul card: → (deschide), textul scris, reîncărcarea datelor și
/// 2 s de ticuri, apoi „Am decis”; pe al doilea: → și Esc. Scrie în stdout câte un JSON pe pas; testul (cli/teste/decis.test.mjs)
/// verifică textul, închiderea și ce a ajuns în date.
enum ProbaDecis {
    @MainActor
    static func live(store: Store, nav: Nav) async {
        let env = ProcessInfo.processInfo.environment
        func scrie(_ d: [String: Any]) {
            let j = (try? JSONSerialization.data(withJSONObject: d, options: [.sortedKeys])) ?? Data()
            FileHandle.standardOutput.write(j + Data("\n".utf8))
        }
        defer { NSApp.terminate(nil) }
        guard !store.folder.path.contains("agent-memory-local"), let id = env["DESTINATIE_PROBA_CARD"] else {
            scrie(["eroare": "doar pe o copie a datelor, cu DESTINATIE_PROBA_CARD"]); return
        }
        for w in NSApp.windows { w.alphaValue = 0; w.ignoresMouseEvents = true; w.setFrame(NSRect(x: 0, y: 0, width: 1280, height: 800), display: true) }
        nav.ecran = .acum; nav.fataAcum = .unul; nav.cePachet = .toate
        nav.nuAcum = [:]                                     // nu „Nu acum”-urile lui Alex din preferințe (proba nu le scrie înapoi)
        func stare(_ pas: String) {
            scrie(["pas": pas, "deschisa": nav.decis.deschisa, "id": nav.decis.id ?? "", "text": nav.decis.text, "card": nav.cardUnul ?? ""])
        }
        func ruleaza(_ s: Double) async { try? await Task.sleep(for: .milliseconds(Int(s * 1000))) }
        func cerere(_ c: Nav.CerereUnul) async { nav.cerereUnul = c; await ruleaza(0.4) }

        nav.cardUnul = id
        await ruleaza(1.5)
        await cerere(.dreapta); stare("deschis")
        nav.decis.text = "primul titlu"                      // ca tastarea în câmp (câmpul e legat de nav.decis.text)
        await ruleaza(0.3); stare("scris")
        store.incarca(); await ruleaza(2); stare("dupa-reincarcare")
        await cerere(.amDecis); await ruleaza(1.5); stare("dupa-am-decis")
        if let id2 = env["DESTINATIE_PROBA_ESC"] {
            nav.cardUnul = id2
            await ruleaza(1)
            await cerere(.dreapta); stare("deschis-2")
            nav.decis.text = "nu se scrie"
            await cerere(.esc); await ruleaza(1.5); stare("dupa-esc")
        }
    }
}

/// Proba live a glisării cu două degete (`DESTINATIE_PROBA=unul-glisare DESTINATIE_PROBA_CARD=<decizie> DESTINATIE_PROBA_ESC=<de făcut>`,
/// pe o copie): evenimente `scrollWheel` sintetice cu faze de trackpad (CGEvent, continue), puse în coada aplicației, trec prin
/// monitorul real: spre dreapta pe o decizie deschide „Ce ai decis?”, spre stânga pe celălalt card scrie „Nu acum”.
enum ProbaGlisare {
    @MainActor
    static func live(store: Store, nav: Nav) async {
        let env = ProcessInfo.processInfo.environment
        func scrie(_ d: [String: Any]) {
            let j = (try? JSONSerialization.data(withJSONObject: d, options: [.sortedKeys])) ?? Data()
            FileHandle.standardOutput.write(j + Data("\n".utf8))
        }
        defer { NSApp.terminate(nil) }
        guard !store.folder.path.contains("agent-memory-local"), let id = env["DESTINATIE_PROBA_CARD"], let id2 = env["DESTINATIE_PROBA_ESC"] else {
            scrie(["eroare": "doar pe o copie a datelor, cu DESTINATIE_PROBA_CARD și DESTINATIE_PROBA_ESC"]); return
        }
        for w in NSApp.windows { w.alphaValue = 0; w.ignoresMouseEvents = true; w.setFrame(NSRect(x: 0, y: 0, width: 1280, height: 800), display: true) }
        nav.ecran = .acum; nav.fataAcum = .unul; nav.cePachet = .toate
        nav.nuAcum = [:]                                     // nu „Nu acum”-urile lui Alex din preferințe (proba nu le scrie înapoi)
        func ruleaza(_ s: Double) async { try? await Task.sleep(for: .milliseconds(Int(s * 1000))) }
        guard let w = NSApp.windows.first(where: { MonitorGlisare.fereastraPrincipala($0) }) else { scrie(["eroare": "fără fereastră"]); return }
        /// faza: 1 = început, 2 = schimbare, 4 = sfârșit (kCGScrollWheelEventScrollPhase)
        func ev(_ faza: Int64, dx: Int32) -> NSEvent? {
            guard let c = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 2, wheel1: 0, wheel2: dx, wheel3: 0) else { return nil }
            c.setIntegerValueField(.scrollWheelEventIsContinuous, value: 1)
            c.setIntegerValueField(.scrollWheelEventScrollPhase, value: faza)
            c.setIntegerValueField(.mouseEventWindowUnderMousePointer, value: Int64(w.windowNumber))
            c.setIntegerValueField(.mouseEventWindowUnderMousePointerThatCanHandleThisEvent, value: Int64(w.windowNumber))
            c.location = CGPoint(x: w.frame.midX, y: NSScreen.screens.first.map { $0.frame.maxY - w.frame.midY } ?? 400)
            return NSEvent(cgEvent: c)
        }
        func gliseaza(_ dx: Int32) async {
            var evs = [ev(1, dx: 0)]
            for _ in 0..<12 { evs.append(ev(2, dx: dx)) }
            evs.append(ev(4, dx: 0))
            var prima = true
            for e in evs.compactMap({ $0 }) {
                if prima { scrie(["eveniment": "fereastra \(e.window === w)", "precis": e.hasPreciseScrollingDeltas, "dx": e.scrollingDeltaX, "inversat": e.isDirectionInvertedFromDevice]); prima = false }
                NSApp.postEvent(e, atStart: false)
                await ruleaza(0.012)
            }
            await ruleaza(1.2)
        }
        // natural scrolling: degetele spre dreapta dau deltaX pozitiv; fără, negativ
        let semn: Int32 = (ev(2, dx: 1)?.isDirectionInvertedFromDevice ?? true) ? 1 : -1
        nav.cardUnul = id
        await ruleaza(1.5)
        await gliseaza(15 * semn)
        scrie(["pas": "dreapta", "deschisa": nav.decis.deschisa, "id": nav.decis.id ?? ""])
        nav.decis.anuleaza()
        nav.cardUnul = id2
        await ruleaza(1)
        await gliseaza(-15 * semn)
        scrie(["pas": "stanga", "nu_acum": store.elemente().first { $0.id == id2 }?.nuAcum ?? -1, "card": nav.cardUnul ?? ""])
    }
}
