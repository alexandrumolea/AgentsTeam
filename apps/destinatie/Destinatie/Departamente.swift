import SwiftUI

/// Tabul „Departamente”: regulile din afara ecranului (specificația Ioanei: team/ioana/documente/destinatie-departamente-v2.md).
/// Ce departament e deschis, principiile citite din departamente.json și cifrele rândului „Planul și oamenii”.
/// Stau separat de vedere, ca să treacă ușor în DestinatieKit (docs/procese/paritate-mac-iphone.md).

/// Un principiu de lucru: ce știm deja că funcționează în departament.
struct Principiu: Codable {
    var titlu: String?
    var cum: String?                // cum se face, într-o frază
    var exemplu: String?
    var sursa: String?              // de la cine vine: „Alex”, „Tudor”, un număr de decizie
    var data: String?               // AAAA-LL-ZZ
    var confirmat: Bool?            // doar `false` înseamnă propunere; lipsă = fără semn
    var categorie: String?          // zona proprie din pagină („Misiunea produsului”); lipsă sau goală = „Principii de lucru”
    var fara_numar: Bool?           // un paragraf din aceeași zonă: fără număr, iar numărătoarea nu avansează

    var ePropunere: Bool { confirmat == false }
    var areSursa: Bool { !(sursa ?? "").isEmpty || !(data ?? "").isEmpty }

    /// „Tudor, 12.11”; cu anul („Tudor, 12.11.2026”) când nu e anul lui `azi`.
    func sursaText(azi: String) -> String? {
        let z = data.map { $0.prefix(4) == azi.prefix(4) ? Zile.scurt($0) : Zile.puncte($0) }
        let t = [sursa, z].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: ", ")
        return t.isEmpty ? nil : t
    }

    /// Un singur element pentru VoiceOver: „Principiul 2, propunere: titlul. Cum. De exemplu: …”; fără număr, doar textul („Propunere: …”).
    func eticheta(_ nr: Int?) -> String {
        let inceput = nr.map { "Principiul \($0)\(ePropunere ? ", propunere" : ""): " } ?? (ePropunere ? "Propunere: " : "")
        let parti = [inceput + (titlu ?? ""), cum, exemplu.map { "De exemplu: \($0)" }]
        return parti.compactMap { $0 }.filter { !$0.isEmpty }
            .map { ".!?…".contains($0.last ?? ".") ? $0 : $0 + "." }.joined(separator: " ")
    }
}

extension Principiu {
    /// Ca decodarea implicită, afară de `categorie` (alt tip decât text sau doar spații = fără categorie) și `fara_numar` (alt tip decât
    /// true/false = cu număr): o valoare greșită acolo nu scoate principiul.
    init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        titlu = try c.decodeIfPresent(String.self, forKey: .titlu)
        cum = try c.decodeIfPresent(String.self, forKey: .cum)
        exemplu = try c.decodeIfPresent(String.self, forKey: .exemplu)
        sursa = try c.decodeIfPresent(String.self, forKey: .sursa)
        data = try c.decodeIfPresent(String.self, forKey: .data)
        confirmat = try c.decodeIfPresent(Bool.self, forKey: .confirmat)
        let t = (try? c.decodeIfPresent(String.self, forKey: .categorie))?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        categorie = t.isEmpty ? nil : t
        fara_numar = try? c.decodeIfPresent(Bool.self, forKey: .fara_numar)
    }
}

/// O zonă din cardul departamentului: principiile cu aceeași categorie sau (nil) cele fără categorie, cu numărul de pe ecran (nil: `fara_numar`).
struct GrupPrincipii {
    var categorie: String?
    var principii: [(nr: Int?, p: Principiu)]

    /// Peste 120 de caractere într-un titlu, toate titlurile unei zone cu categorie sunt mai mici, ca zona să rămână egală.
    static let prag = 120
    var marimeTitlu: CGFloat { categorie != nil && principii.contains { ($0.p.titlu ?? "").count > Self.prag } ? 18 : 20 }
}

/// Lista de principii, citită tolerant: un principiu greșit sau fără titlu se sare, iar o valoare care nu e listă dă
/// lista goală. Restul fișierului se citește oricum.
struct Principii: Decodable {
    var lista: [Principiu] = []

    private struct Tolerant: Decodable {
        var p: Principiu?
        init(from d: Decoder) throws { p = try? Principiu(from: d) }
    }
    init(from d: Decoder) throws {
        let brute = (try? d.singleValueContainer().decode([Tolerant?].self)) ?? []
        lista = brute.compactMap { $0?.p }.filter { !($0.titlu ?? "").trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
    }

    /// Zonele în ordinea primei apariții din fișier; în fiecare, ordinea din fișier. Numerele continuă de la o zonă la alta.
    var grupuri: [GrupPrincipii] {
        var chei: [String?] = []
        for p in lista where !chei.contains(p.categorie) { chei.append(p.categorie) }
        var nr = 0
        return chei.map { k in
            GrupPrincipii(categorie: k, principii: lista.filter { $0.categorie == k }.map {
                if $0.fara_numar == true { return (nil, $0) }
                nr += 1
                return (nr, $0)
            })
        }
    }
}

extension String {
    /// Pentru afișat: cratima dintre două litere („a-i”, „să-i”) nu rupe rândul (U+2060 pe ambele părți). Datele rămân neatinse.
    var cuCratimaLegata: String { replacingOccurrences(of: "(?<=\\p{L})-(?=\\p{L})", with: "\u{2060}-\u{2060}", options: .regularExpression) }
}

/// Rândul „Planul și oamenii”, închis: „9 pași deschiși, 2 la tine, 1 întârziat”.
struct CifrePlan {
    var deschisi = 0, laTine = 0, intarziati = 0

    /// Bucățile cu zero lipsesc; fără niciun pas, „niciun pas deschis”.
    var bucati: [(text: String, intarziat: Bool)] {
        guard deschisi > 0 else { return [("niciun pas deschis", false)] }
        var b = [(CifrePlan.pasi(deschisi) + (deschisi == 1 ? " deschis" : " deschiși"), false)]
        if laTine > 0 { b.append(("\(laTine) la tine", false)) }
        if intarziati > 0 { b.append(("\(intarziati) \(intarziati == 1 ? "întârziat" : "întârziați")", true)) }
        return b
    }
    /// „1 pas”, „9 pași”, „23 de pași” (româna: „de” de la 20, afară de 101–119 etc.).
    static func pasi(_ n: Int) -> String {
        let r = n % 100
        return n == 1 ? "1 pas" : r >= 20 || (n >= 100 && r == 0) ? "\(n) de pași" : "\(n) pași"
    }
    var text: String { bucati.map(\.text).joined(separator: ", ") }
}

extension Store {
    /// Cele două grupe din coloană, fiecare în ordinea din fișier. Ordinea de pe ecran (și la ↑ ↓): întâi departamentele, apoi business-urile.
    var departamenteSimple: [DepartamentPlan] { (departamente?.departamente ?? []).filter { !$0.eBusiness } }
    var businessuri: [DepartamentPlan] { (departamente?.departamente ?? []).filter(\.eBusiness) }
    var departamenteInOrdine: [DepartamentPlan] { departamenteSimple + businessuri }

    /// Departamentul deschis în tab: cel cerut, dacă mai există; altfel primul de pe ecran.
    func departamentDeschis(_ id: String?) -> DepartamentPlan? {
        let l = departamenteInOrdine
        return l.first { $0.id == id } ?? l.first
    }

    /// ↑ ↓: vecinul din listă; la capete rămâne pe loc.
    func departamentVecin(_ id: String?, _ pas: Int) -> String? {
        let l = departamenteInOrdine
        guard let i = l.firstIndex(where: { $0.id == departamentDeschis(id)?.id }) else { return nil }
        return l[min(max(i + pas, 0), l.count - 1)].id
    }

    /// Numele de pe ecran: din ECHIPA.md, altfel `nume` din departamente.json, altfel id-ul.
    func numeDepartament(_ d: DepartamentPlan) -> String { echipa.departament(d.id)?.nume ?? d.nume ?? d.id }

    func cifrePlan(_ dep: String) -> CifrePlan {
        let s = actionPlan(dep).map(\.stare)
        return CifrePlan(deschisi: s.count, laTine: s.filter { $0 == .alex }.count, intarziati: s.filter { $0 == .late }.count)
    }
}
