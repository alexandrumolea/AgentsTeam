import AppKit
import SwiftUI

/// Rulările fără ecran ale tab-urilor ACUM și Obiceiuri (D-126): capturi, cadre din celebrare, cifrele pentru teste
/// și scrierile (bifa, anularea, obiceiul), ca testele să compare aplicația cu cli/acum.mjs și cu `dest`.
enum ProbaAcum {
    private static func scrie(_ s: String) { FileHandle.standardOutput.write((s + "\n").data(using: .utf8)!) }
    private static func json<T: Encodable>(_ v: T) {
        let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
        scrie(String(data: (try? e.encode(v)) ?? Data(), encoding: .utf8) ?? "")
    }

    /// true dacă a fost cerută una dintre rulările de aici (și a rulat-o).
    @MainActor
    static func ruleaza(store: Store, nav: Nav) -> Bool {
        let a = FaraFereastra.args
        let v = FaraFereastra.valoare
        if a.contains("--acum-cifre") {
            struct R: Encodable { var id: String; var numar: Int; var motive: [String]; var casuta: Bool }
            struct B: Encodable { var id: String; var elemente: [R] }
            struct O: Encodable { var benzi: [B]; var contoare: [String: Int]; var ascunse_azi: Int; var urma_toate: Int }
            let r = store.acum(nav.filtru)
            json(O(benzi: r.benzi.map { b in B(id: b.id, elemente: b.randuri.map { R(id: $0.e.id, numar: $0.numar, motive: $0.motive, casuta: $0.e.areCasuta) }) },
                   contoare: ["deschise": r.deschise, "toate": r.toate, "te_asteapta": r.teAsteapta, "urma": r.urma, "ale_mele": r.aleMele, "azi": r.azi],
                   ascunse_azi: r.ascunseAzi, urma_toate: r.urmaToate))
            return true
        }
        if a.contains("--facute-cifre") {
            struct E: Encodable { var id: String; var data: String?; var aprox: Bool }
            struct O: Encodable { var total: Int; var pe_fel: [String: Int]; var tu: Int; var echipa: Int; var deblocate: Int; var ale_tale: Int; var elemente: [E] }
            let f = store.facute(nav.filtru, perioada: v("--perioada") ?? "luna", deLa: v("--de-la"))
            json(O(total: f.total, pe_fel: ["profesional": f.profesional, "personal": f.personal, "administrativ": f.administrativ],
                   tu: f.tu, echipa: f.echipa, deblocate: f.deblocate, ale_tale: f.aleTale,
                   elemente: f.elemente.map { E(id: $0.id, data: $0.inchis?.data, aprox: $0.inchis?.aprox ?? false) }))
            return true
        }
        if a.contains("--obiceiuri-cifre") {
            struct O: Encodable { var id: String; var azi: Bool; var din: Int; var zile: Int; var serie: Int; var total: Int }
            json(store.listaObiceiuri.map { o in let r = store.ritm(o); return O(id: r.id, azi: r.azi, din: r.din, zile: r.zile, serie: r.serie, total: r.total) })
            return true
        }
        if a.contains("--obiceiuri-luna-cifre") {
            struct O: Encodable { var luna, titlu: String; var navigare: NavigareLuni; var bife: Int }
            let l = store.lunaObiceiuri(nav.lunaObiceiuri)
            json(O(luna: l, titlu: Zile.luna(l, azi: store.aziText), navigare: store.navigareObiceiuri(l), bife: store.bifeLuna(l)))
            return true
        }
        if a.contains("--sala-luna-cifre") {
            struct S: Encodable { var titlu: String; var n: Int; var zile: [String] }
            struct O: Encodable { var luna: String?; var titlu: String; var ultimul: String?; var buton: Bool; var navigare: NavigareLuni; var saptamani: [S] }
            let l = store.antrenamente
            guard !l.isEmpty else { scrie("null"); return true }
            let x = IstoricSala.vedere(l, luna: nav.lunaSala, toate: a.contains("--sala-toate"), azi: store.aziText)
            json(O(luna: x.luna, titlu: x.titlu, ultimul: x.ultimul, buton: x.buton, navigare: x.navigare,
                   saptamani: x.saptamani.map { S(titlu: $0.titlu, n: $0.n, zile: $0.randuri.map(\.a.data)) }))
            return true
        }
        if let id = v("--bifa-acum") {
            guard let e = store.elemente().first(where: { $0.id == id }) else { FileHandle.standardError.write("EROARE: nu există \(id)\n".data(using: .utf8)!); return true }
            guard e.areCasuta else { FileHandle.standardError.write("EROARE: \(id) nu are bifă în ACUM\n".data(using: .utf8)!); return true }
            do {
                let an = try store.bifeaza(e)
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                scrie("\(id) \(an.fel == .parteaMea ? "partea-mea" : an.fel == .rand ? "rand" : "gata")\(a.contains("--anuleaza") ? " anulat" : "")")
            } catch { FileHandle.standardError.write("EROARE \(error)\n".data(using: .utf8)!) }
            return true
        }
        // Drop și „+1 săpt” (D-126), ca `dest renunta` / `dest amana`. Cu `--captura`, ecranul se desenează după scriere,
        // cu toast-ul (și banda nouă desfăcută), ca în aplicație.
        for (k, drop) in [("--drop-acum", true), ("--amana-acum", false)] {
            guard let id = v(k) else { continue }
            guard let e = store.elemente().first(where: { $0.id == id && $0.stare != "gata" }) else {
                FileHandle.standardError.write("EROARE: \(id) nu e deschis în ACUM\n".data(using: .utf8)!); return true
            }
            guard e.sursa == "destinatie", drop || !e.esteSintetic else {
                FileHandle.standardError.write("EROARE: \(id) nu are \(drop ? "Drop" : "+1 săpt")\n".data(using: .utf8)!); return true
            }
            do {
                let an: Scrieri.Anulare
                var banda: String?
                if drop { an = try store.lasa(e) } else { (an, banda) = try store.amana(e) }
                if a.contains("--anuleaza") { try store.anuleaza(an) }
                else {
                    nav.anulari.append(an)
                    nav.toast = .init(text: drop ? "Lăsat" : Store.mutatIn(banda, store.zileAcum), anulare: an)
                    if let banda { nav.desfacute.insert(banda); nav.lumineaza = id; nav.deruleaza = id }
                }
                scrie("\(id) \(drop ? "lasat" : "amanat \(banda ?? "-")")\(a.contains("--anuleaza") ? " anulat" : "")")
            } catch { FileHandle.standardError.write("EROARE \(error)\n".data(using: .utf8)!) }
            return FaraFereastra.captura == nil
        }
        if let id = v("--bifa-obicei") {
            do { try store.comutaObicei(id, zi: v("--zi")); scrie(id) }
            catch { FileHandle.standardError.write("EROARE \(error)\n".data(using: .utf8)!) }
            return true
        }
        return false
    }

    /// `--ecran acum|obiceiuri --captura <png>`; cu `--celebrare <id> --t <s>`, un cadru din „În vas”.
    @MainActor
    static func captura(store: Store, nav: Nav, cale: String) {
        let cel = Celebrare()
        if FaraFereastra.args.contains("--toast-actualizare") { Actualizare.shared.arataPentruCaptura() }
        let w = FaraFereastra.ecran == "obiceiuri" ? CGFloat(Double(FaraFereastra.valoare("--latime") ?? "") ?? 1440) : 1440, h = CGFloat(Double(FaraFereastra.valoare("--inaltime") ?? "") ?? 900)
        func randeaza() -> CGImage? {
            let v = Group {
                if FaraFereastra.ecran == "obiceiuri" {
                    VStack(spacing: 0) { Orizont(); ObiceiuriContinut() }.frame(width: w).frame(minHeight: h, alignment: .top).background(Fundal())
                } else {
                    ZStack(alignment: .topLeading) {
                        Fundal()
                        AcumContinut(cel: cel).frame(width: w, height: h, alignment: .top).clipped()
                            .blur(radius: nav.cos ? 6 : 0)
                        StratPicaturi(cel: cel)
                        if nav.cos { CosStrat(marime: CGSize(width: w, height: h), cel: cel) }
                    }
                    .overlay(alignment: .bottom) {
                        if let t = nav.toast, !nav.cos { ToastAcumView(t: t).padding(.bottom, 26) } else { ToastActualizare().padding(.bottom, 26) }
                    }
                    .frame(width: w, height: h).clipped()
                    .coordinateSpace(.named("acum"))
                }
            }
            .environment(store).environment(nav)
            .environment(\.inCaptura, true)
            .environment(\.colorScheme, .light)
            let r = ImageRenderer(content: v)
            r.scale = 2
            return r.cgImage
        }
        if let id = FaraFereastra.valoare("--celebrare"), let e = store.elemente().first(where: { $0.id == id }) {
            let t = Double(FaraFereastra.valoare("--t") ?? "0.6") ?? 0.6
            cel.testId = id; cel.testT = t
            _ = randeaza()      // prima trecere: cadrele rândului și ale vasului
            if let r = CadreAcum.r["rand-\(id)"], t >= Celebrare.umplere {
                cel.picaturi = [.init(id: id, de: CGPoint(x: r.minX + 70, y: r.midY), culoare: Celebrare.culoare(e.categorie), start: Date())]
            }
        }
        // „Fereastra normală”: lista derulată cum o derulează aplicația după „+1 săpt” (ancora y 0,4).
        if let id = FaraFereastra.valoare("--derulat") ?? nav.deruleaza {
            _ = randeaza()
            if let r = CadreAcum.r["rand-\(id)"], let v = CadreAcum.r["lista-vedere"] {
                let vizibil = min(v.height, h - v.minY - 24)     // lista nu e într-un ScrollView aici: partea vizibilă vine din fereastră
                nav.derulatCaptura = max(0, r.minY + 0.4 * r.height - (v.minY + 0.4 * vizibil))
            }
        }
        if let img = randeaza(), let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: cale))
        }
    }

    /// Proba live (`DESTINATIE_PROBA=acum-amana:<id>` sau `acum-drop:<id>`, pe o copie a datelor): fereastra reală, invizibilă,
    /// ecranul ACUM; apasă acțiunea pe aceeași cale ca butonul, notează la 0,1 s cadrul rândului (în spațiul ecranului,
    /// deci cu derularea), toast-ul și benzile desfăcute; apoi anulează ca ⌘Z și notează iar.
    @MainActor
    static func live(store: Store, nav: Nav, cerere: String) async {
        let p = cerere.dropFirst(5).split(separator: ":", maxSplits: 1).map(String.init)
        guard p.count == 2 else { ProbaLive.jurnal("cerere greșită: \(cerere)"); NSApp.terminate(nil); return }
        let (fel, id) = (p[0], p[1])
        nav.ecran = .acum
        nav.filtru = Filtru()       // nu se salvează în preferințe cât rulează proba
        for w in NSApp.windows {
            w.alphaValue = 0
            w.ignoresMouseEvents = true
            w.setFrame(NSRect(x: 0, y: 0, width: 1440, height: 900), display: false)
        }
        try? await Task.sleep(for: .seconds(4))
        func stare(_ eticheta: String) {
            let r = CadreAcum.r["rand-\(id)"]
            let b = store.acum(nav.filtru).benzi.first { $0.randuri.contains { $0.e.id == id } }?.id ?? "-"
            func sv(_ v: NSView?) -> [NSScrollView] { guard let v else { return [] }; return ((v as? NSScrollView).map { [$0] } ?? []) + v.subviews.flatMap { sv($0) } }
            let lista = NSApp.windows.flatMap { sv($0.contentView) }.max { ($0.documentView?.frame.height ?? 0) < ($1.documentView?.frame.height ?? 0) }
            let der = lista.map { "derulat \(Int($0.contentView.bounds.origin.y)) din \(Int($0.documentView?.frame.height ?? 0)), vizibil \(Int($0.contentView.bounds.height))" } ?? "-"
            ProbaLive.jurnal("\(eticheta): \(der); banda \(b), rând y \(r.map { String(Int($0.minY)) } ?? "-")–\(r.map { String(Int($0.maxY)) } ?? "-"), toast „\(nav.toast?.text ?? "-")”, desfăcute \(nav.desfacute.sorted()), luminat \(nav.lumineaza ?? "-")")
        }
        guard let e = store.elemente().first(where: { $0.id == id && $0.stare != "gata" }) else {
            ProbaLive.jurnal("\(id) nu e deschis în ACUM"); NSApp.terminate(nil); return
        }
        stare("înainte")
        if fel == "deruleaza" {     // doar derularea la un rând, fără scriere
            nav.deruleaza = id
            for i in 1...10 { try? await Task.sleep(for: .milliseconds(100)); stare("+\(i * 100) ms") }
            NSApp.terminate(nil); return
        }
        if fel == "drop" { ActiuniAcum.lasa(e, store: store, nav: nav, reduceMotion: false) }
        else { ActiuniAcum.amana(e, store: store, nav: nav, reduceMotion: false) }
        for i in 1...12 { try? await Task.sleep(for: .milliseconds(100)); stare("+\(i * 100) ms") }
        if let a = nav.anulari.last {
            withAnimation(.spring(response: 0.4, dampingFraction: 0.88)) { _ = try? nav.anuleaza(a, store: store) }
        }
        try? await Task.sleep(for: .milliseconds(800))
        stare("după ⌘Z")
        ProbaLive.jurnal("gata")
        NSApp.terminate(nil)
    }
}
