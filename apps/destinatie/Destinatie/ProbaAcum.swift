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
            struct O: Encodable { var total: Int; var pe_fel: [String: Int]; var tu: Int; var echipa: Int; var deblocate: Int; var elemente: [E] }
            let f = store.facute(nav.filtru, perioada: v("--perioada") ?? "luna", deLa: v("--de-la"))
            json(O(total: f.total, pe_fel: ["profesional": f.profesional, "personal": f.personal, "administrativ": f.administrativ],
                   tu: f.tu, echipa: f.echipa, deblocate: f.deblocate,
                   elemente: f.elemente.map { E(id: $0.id, data: $0.inchis?.data, aprox: $0.inchis?.aprox ?? false) }))
            return true
        }
        if a.contains("--obiceiuri-cifre") {
            struct O: Encodable { var id: String; var azi: Bool; var din: Int; var zile: Int; var serie: Int; var total: Int }
            json(store.listaObiceiuri.map { o in let r = store.ritm(o); return O(id: r.id, azi: r.azi, din: r.din, zile: r.zile, serie: r.serie, total: r.total) })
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
        let w: CGFloat = 1440, h: CGFloat = 900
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
        if let img = randeaza(), let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: cale))
        }
    }
}
