import AppKit
import Foundation

/// „Cum mă organizez” (D-105): un snapshot doar din elementele marcate `"public": true`,
/// fără sume și fără procentul financiar. Se salvează local, în <folderul de date>/export/.
/// Nu se publică nicăieri: ajunge pe site doar după „da”-ul lui Alex.
/// Personalul nu intră niciodată (D-111, D-118), nici marcat public: ariile P1–P4, rezultatele personale ale lunilor,
/// pașii sensibili sau din modulul Personal, câștigurile din P. Board-urile citite (externe/) alimentația (nutritie/) și antrenamentele (sala/) nu se citesc deloc aici.
enum Export {
    struct Snapshot: Encodable {
        var generat: String
        var fraza: String?
        var directie: Directie?
        var arii: [ArieP]
        var an: [LunaP]
        var luni: [LunaDetaliuP]
        var castiguri: [CastigP]
        var scoase_pentru_sume: Int
    }
    struct ArieP: Encodable { var id: String; var titlu: String; var stare: String?; var pasi_gata: Int; var pasi_total: Int }
    struct LunaP: Encodable { var luna: String; var profesional: String?; var personal: String? }
    struct LunaDetaliuP: Encodable { var luna: String; var rezultat_final: String?; var pasi: [PasP] }
    struct PasP: Encodable { var text: String; var arie: String?; var owner: String; var stare: String }
    struct CastigP: Encodable { var data: String; var arie: String?; var ce: String }

    /// Orice text care pare o sumă de bani rămâne pe dinafară, chiar dacă e marcat public.
    static let suma = try! NSRegularExpression(pattern: #"\d[\d.,\s]*\s?(k\b|mii\b|EUR|€|lei|RON|USD|\$)|(EUR|€|RON|\$)\s?\d"#, options: [.caseInsensitive])
    static func areSuma(_ s: String?) -> Bool {
        guard let s else { return false }
        return suma.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)) != nil
    }

    static func construieste(_ store: Store) -> Snapshot {
        var scoase = 0
        func ok(_ pub: Bool?, _ texte: String?...) -> Bool {
            guard pub == true else { return false }
            if texte.contains(where: areSuma) { scoase += 1; return false }
            return true
        }
        let d = store.destinatie
        let fraza = ok(d?.public, d?.fraza) ? d?.fraza : nil
        let dir = d?.directie
        let directie = ok(dir?.public, dir?.strategie, dir?.profesional?.fac_bine, dir?.profesional?.sunt,
                          dir?.personal?.fac_bine, dir?.personal?.sunt) ? dir : nil
        let arii = store.arii.filter { !$0.id.hasPrefix("P") && ok($0.public, $0.titlu) }.map { a -> ArieP in
            let p = store.pasi(arie: a.id)
            // procentul ariilor cu măsură (ținta financiară) nu iese niciodată
            return ArieP(id: a.id, titlu: a.titlu, stare: a.stare,
                         pasi_gata: p.filter { store.stare($0) == .gata }.count, pasi_total: p.count)
        }
        let an = (store.an?.luni ?? []).filter { $0.profesional?.rezultat != nil && ok($0.public, $0.profesional?.rezultat) }
            .map { LunaP(luna: $0.luna, profesional: $0.profesional?.rezultat, personal: nil) }
        let luni = store.luni.keys.sorted().compactMap { k -> LunaDetaliuP? in
            let l = store.luni[k]!
            let pasi = l.pasi.filter { !$0.esteSensibil && store.ariePersonal($0) == nil && ok($0.public, $0.text) }
                .map { PasP(text: $0.text, arie: $0.arie, owner: $0.owner, stare: store.stare($0).eticheta) }
            let rf = ok(l.public, l.rezultat_final) ? l.rezultat_final : nil
            if pasi.isEmpty && rf == nil { return nil }
            return LunaDetaliuP(luna: k, rezultat_final: rf, pasi: pasi)
        }
        let castiguri = store.castiguri.filter { !($0.arie ?? "").hasPrefix("P") && ok($0.public, $0.ce) }.map { CastigP(data: $0.data, arie: $0.arie, ce: $0.ce) }
        return Snapshot(generat: store.aziText, fraza: fraza, directie: directie, arii: arii, an: an, luni: luni, castiguri: castiguri, scoase_pentru_sume: scoase)
    }

    static func ruleaza(_ store: Store) {
        let s = construieste(store)
        let dir = store.folder.appendingPathComponent("export", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let e = JSONEncoder()
        e.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        let json = dir.appendingPathComponent("cum-ma-organizez.json")
        let html = dir.appendingPathComponent("cum-ma-organizez.html")
        try? e.encode(s).write(to: json, options: .atomic)
        try? pagina(s).data(using: .utf8)?.write(to: html, options: .atomic)

        let n = (s.fraza == nil ? 0 : 1) + (s.directie == nil ? 0 : 1) + s.arii.count + s.an.count + s.luni.reduce(0) { $0 + $1.pasi.count } + s.castiguri.count
        let a = NSAlert()
        a.messageText = "„Cum mă organizez” e gata, local"
        a.informativeText = "\(n) elemente marcate public au intrat în snapshot."
            + (s.scoase_pentru_sume > 0 ? " \(s.scoase_pentru_sume) au rămas pe dinafară pentru că par să conțină sume." : "")
            + (n == 0 ? " Nimic nu e marcat încă \"public\": true, deci pagina e goală." : "")
            + "\n\nFișierele stau în folderul privat de date. Nu s-a publicat nimic."
        a.addButton(withTitle: "Arată în Finder")
        a.addButton(withTitle: "Gata")
        if FaraFereastra.ceruta { return }
        if a.runModal() == .alertFirstButtonReturn { NSWorkspace.shared.activateFileViewerSelecting([html]) }
    }

    static func esc(_ s: String) -> String {
        s.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;")
            .replacingOccurrences(of: ">", with: "&gt;").replacingOccurrences(of: "\"", with: "&quot;")
    }

    static func pagina(_ s: Snapshot) -> String {
        var b = ""
        if let f = s.fraza { b += "<p class=\"fraza\">\(esc(f))</p>" }
        if let d = s.directie {
            let r = [("Profesional", d.profesional?.randuri.joined(separator: " ")), ("Personal", d.personal?.randuri.joined(separator: " ")),
                     ("Strategia", d.strategie)].compactMap { k, v in v.map { "<li><b>\(k)</b> \(esc($0))</li>" } }
            if !r.isEmpty { b += "<h2>Direcția</h2><ul>" + r.joined() + "</ul>" }
        }
        if !s.arii.isEmpty {
            b += "<h2>Ariile</h2><ul>" + s.arii.map { "<li><b>\(esc($0.id))</b> \(esc($0.titlu))" + ($0.pasi_total > 0 ? " · \($0.pasi_gata) din \($0.pasi_total) pași" : "") + "</li>" }.joined() + "</ul>"
        }
        if !s.an.isEmpty {
            b += "<h2>Anul</h2><ul>" + s.an.map { "<li><b>\(esc(Zile.luna($0.luna, an: true)))</b> " + [$0.profesional, $0.personal].compactMap { $0 }.map(esc).joined(separator: " · ") + "</li>" }.joined() + "</ul>"
        }
        for l in s.luni {
            b += "<h2>\(esc(Zile.luna(l.luna, an: true)))</h2>"
            if let r = l.rezultat_final { b += "<p>\(esc(r))</p>" }
            if !l.pasi.isEmpty { b += "<ul>" + l.pasi.map { "<li>\(esc($0.text)) <small>\(esc($0.owner)) · \(esc($0.stare))</small></li>" }.joined() + "</ul>" }
        }
        if !s.castiguri.isEmpty {
            b += "<h2>Câștiguri</h2><ul>" + s.castiguri.map { "<li>\(esc($0.ce))</li>" }.joined() + "</ul>"
        }
        if b.isEmpty { b = "<p>Nimic marcat public încă.</p>" }
        return """
        <!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Cum mă organizez</title>
        <style>
        :root{color-scheme:light;--bg:#F6F4FA;--text:#14161F;--muted:#474A58;--accent:#2B44B8}
        body{margin:0;background:var(--bg);color:var(--text);font:17px/1.5 system-ui,sans-serif}
        main{max-width:760px;margin:0 auto;padding:48px 16px}
        .lab{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
        h1{font-weight:300;font-size:40px;margin:.2em 0 .6em}.fraza{font-size:26px;font-weight:300}
        h2{font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-top:2em}
        small{color:var(--muted)}li{margin:.3em 0}
        </style></head><body><main>
        <div class="lab">Behind the scenes · \(esc(s.generat))</div><h1>Cum mă organizez</h1>
        \(b)
        </main></body></html>
        """
    }
}
