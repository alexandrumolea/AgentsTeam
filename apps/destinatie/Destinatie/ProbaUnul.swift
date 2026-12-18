import AppKit
import SwiftUI

/// Rulările fără ecran ale paginii „Unul câte unul” (I-041), pentru cli/teste/unul.test.mjs:
/// - `--pachet-cifre [--ce profesional|personal|toate]`: pachetul, ca JSON (aceleași câmpuri ca `card` din acum.mjs);
/// - `--timp-cifre [--de-la AAAA-LL-ZZ]`: ca `dest timp --json`;
/// - scrierile, cu `DESTINATIE_ACUM=<ISO>` pentru ora: `--incep <id> [--anuleaza]`, `--opreste [--minute N] [--scurt]`,
///   `--continua <id>`, `--gata-unul <id> [--decis "<text>"] [--anuleaza]`, `--pastreaza <id> [--anuleaza]`,
///   `--renunt <id>` (Drop cu nota „Alex: renunț din Unul câte unul”).
/// Captura: `--ecran unul --captura <png>` (UnulCaptura, în UnulView.swift).
enum ProbaUnul {
    static let chei = ["--ceas-bara", "--pachet-cifre", "--timp-cifre", "--incep", "--opreste", "--continua", "--gata-unul", "--pastreaza", "--renunt"]
    static var ceruta: Bool { chei.contains { FaraFereastra.args.contains($0) } }

    private static func scrie(_ s: String) { FileHandle.standardOutput.write((s + "\n").data(using: .utf8)!) }
    private static func eroare(_ s: String) { FileHandle.standardError.write(("EROARE " + s + "\n").data(using: .utf8)!) }

    @MainActor
    static func ruleaza(store: Store, nav: Nav) -> Bool {
        let a = FaraFereastra.args
        let v = FaraFereastra.valoare
        let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
        if a.contains("--pachet-cifre") {
            struct C: Encodable {
                var id, tip: String; var legatura, rezerva, principal, ce_e_de_facut, recomandare: String?
                var obiective: [String: String]?; var nu_se_mai_leaga: Bool; var motive: [String]; var banda: String
            }
            let ce = v("--ce").flatMap(CePachet.init(rawValue:)) ?? .profesional
            let l = store.pachet(ce).map { c in
                C(id: c.id, tip: c.tip, legatura: c.legatura, rezerva: c.rezerva, principal: c.principal, ce_e_de_facut: c.ceEDeFacut,
                  recomandare: c.recomandare, obiective: c.obiective.map { Dictionary($0, uniquingKeysWith: { x, _ in x }) },
                  nu_se_mai_leaga: c.nuSeMaiLeaga, motive: c.motive, banda: c.banda)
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
                let titlu = CeasBara.element(store: store, nav: nav).map { $0.sensibil ? "Pas de sănătate" : AntetAcum.scurt($0.text) } ?? ""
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
            guard let x = store.elemente().first(where: { $0.id == id && $0.stare != "gata" }) else { eroare("\(id) nu e deschis"); return nil }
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
