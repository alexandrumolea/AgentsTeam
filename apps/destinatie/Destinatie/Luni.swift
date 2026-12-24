import SwiftUI

/// Navigarea spre lunile vechi (Alex, 2026-12-24: „istoricul acestei aplicații, vreau să-l ținem dacă se poate ani de acum încolo”),
/// comună pentru calendarul din Obiceiuri și cardul „Sport”. Spec: Ioana, 2026-12-24.
/// Regulile (prima și ultima lună, luna de dinainte și cea următoare, textele) sunt funcții pure, verificate fără ecran în
/// cli/teste/luni.test.mjs prin `--obiceiuri-luna-cifre` și `--sala-luna-cifre`. Luna aleasă stă în `Nav`; nil = azi.
struct NavigareLuni: Equatable, Encodable {
    struct Pas: Equatable, Encodable {
        /// Luna spre care duce; nil pe o săgeată aprinsă = vederea implicită (azi).
        var luna: String?
        /// Tooltipul; nil = săgeata e stinsă.
        var help: String?
        /// Pentru VoiceOver.
        var eticheta: String
        /// Tooltipul săgeții stinse.
        var capat: String
    }
    /// Prima și ultima lună la care se poate ajunge.
    var prima: String?
    var ultima: String?
    var inainte: Pas
    var dupa: Pas
    /// Tooltipul butonului „Azi”; nil = suntem deja acolo, butonul nu apare.
    var azi: String?

    /// Obiceiuri: din lună în lună, de la prima lună cu o bifă până la luna curentă; lunile goale dintre ele se văd.
    static func obiceiuri(luna l: String, prima: String?, curenta: String) -> NavigareLuni {
        let inainte = prima.map { l > $0 } == true ? Nutritie.lunaDupa(l, -1) : nil
        let dupa = l < curenta ? Nutritie.lunaDupa(l, 1) : nil
        return NavigareLuni(
            prima: prima.map { min($0, curenta) }, ultima: curenta,
            inainte: Pas(luna: inainte, help: inainte.map { "Luna de dinainte: \(Zile.luna($0, azi: curenta))" },
                         eticheta: "Luna de dinainte", capat: "Aici încep bifele"),
            dupa: Pas(luna: dupa, help: dupa.map { "Luna următoare: \(Zile.luna($0, azi: curenta))" },
                      eticheta: "Luna următoare", capat: "Ești la luna curentă"),
            azi: l == curenta ? nil : "Înapoi la luna curentă")
    }

    /// Sport: doar lunile cu antrenamente, dinaintea celei curente. `luna` nil = vederea implicită (ultimele antrenamente),
    /// care e și ultimul pas spre dreapta.
    static func sala(luna l: String?, luni: [String], curenta: String) -> NavigareLuni {
        let vechi = luni.filter { $0 < curenta }.sorted()
        let inainte = vechi.last { $0 < (l ?? curenta) }
        let dupa = l.flatMap { l in vechi.first { $0 > l } }
        let ultimele = "Ultimele antrenamente"
        func din(_ x: String) -> String { "Antrenamentele din \(Zile.luna(x, azi: curenta).lowercased())" }
        return NavigareLuni(
            prima: vechi.first, ultima: vechi.last,
            inainte: Pas(luna: inainte, help: inainte.map(din), eticheta: "Luna de dinainte cu antrenamente", capat: "Aici începe istoricul"),
            dupa: Pas(luna: dupa, help: l == nil ? nil : dupa.map(din) ?? ultimele,
                      eticheta: l != nil && dupa == nil ? ultimele : "Luna următoare cu antrenamente", capat: "Ești la zi"),
            azi: l == nil ? nil : ultimele)
    }
}

extension Store {
    /// Prima lună cu cel puțin o bifă (fișierele cu `zile` goale nu se numără); nil = nicio bifă.
    var primaLunaObiceiuri: String? {
        obiceiuri.values.flatMap { ($0.zile ?? [:]).filter { !$0.value.isEmpty }.keys }
            .filter(IstoricSala.dataValida).min().map { String($0.prefix(7)) }
    }
    /// Luna arătată în calendarul Obiceiurilor: cea aleasă, altfel (sau dacă e în viitor) cea curentă.
    func lunaObiceiuri(_ aleasa: String?) -> String { aleasa.map { min($0, lunaCurenta) } ?? lunaCurenta }
    func navigareObiceiuri(_ luna: String) -> NavigareLuni {
        .obiceiuri(luna: luna, prima: primaLunaObiceiuri, curenta: lunaCurenta)
    }
}

/// „Azi” (doar când e unde te întoarce) și ‹ ›, la capătul din dreapta al antetului. Săgețile nu se mișcă din loc.
/// `alege` primește luna; nil = azi. Fără animație.
struct SagetiLuni: View {
    var n: NavigareLuni
    var alege: (String?) -> Void

    var body: some View {
        HStack(spacing: 8) {
            if let h = n.azi { ButonAzi(text: "Azi", help: h) { alege(nil) } }
            Sageata(icon: "chevron.left", eticheta: n.inainte.eticheta, help: n.inainte.help, capat: n.inainte.capat) { alege(n.inainte.luna) }
            Sageata(icon: "chevron.right", eticheta: n.dupa.eticheta, help: n.dupa.help, capat: n.dupa.capat) { alege(n.dupa.luna) }
        }
    }
}
