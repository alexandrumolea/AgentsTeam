import Foundation

// Formatul datelor. Fișierele JSON le scriu agenții de mână, deci totul e tolerant:
// câmpurile lipsă au valori implicite, iar stările se citesc și fără diacritice.
// Formatul complet e descris în README.md.

/// destinatie.json: fraza, termenul și cele 8 arii (R1–R4 profesional, P1–P4 personal).
struct DestinatieFile: Codable {
    var fraza: String
    var directie: Directie?         // opțional: datele vechi, fără direcție, merg mai departe
    var termen: String              // AAAA-LL-ZZ
    var actualizat: String?
    var `public`: Bool?
    var arii: [Arie]
}

/// Direcția lui Alex: ce face bine și cine e, pe fiecare fir, plus strategia principală.
/// Textul e al lui Alex: se scrie exact cum l-a spus.
struct Directie: Codable {
    struct Fir: Codable {
        var fac_bine: String?       // „Fac bine prin …”
        var sunt: String?           // „Sunt …”
        var randuri: [String] { [fac_bine, sunt].compactMap { $0 } }
    }
    var profesional: Fir?
    var personal: Fir?
    var strategie: String?
    var actualizat: String?
    var `public`: Bool?

    func fir(_ profesional: Bool) -> Fir? { profesional ? self.profesional : personal }
}

struct Arie: Codable, Identifiable {
    var id: String                  // R1…R4, P1…P4
    var titlu: String
    var scurt: String?              // numele scurt de pe harta lunii („Branding”)
    var termen: String?             // AAAA-LL-ZZ, sau null pentru „continuu”
    var termen_text: String?        // cum apare pe ecran: „31 dec”, „continuu”
    var stare: String?              // pe drum | atenție | deviat | atins | de definit
    var confirmat: Bool?            // false = formularea e încă „de definit cu Alex”
    var gata_inseamna: String?
    var procent: Double?            // doar pentru ariile cu o măsură (0–100); suma NU stă aici
    var `public`: Bool?

    var profesional: Bool { id.hasPrefix("R") }
    var esteConfirmata: Bool { confirmat ?? true }
    var atentie: Bool { norm(stare ?? "") == "atentie" || norm(stare ?? "") == "deviat" }
}

/// an.json: cele 13 luni, câte un rezultat pe fiecare fir.
struct AnFile: Codable {
    var luni: [LunaAn]
}

struct LunaAn: Codable, Identifiable {
    var luna: String                // AAAA-LL
    var profesional: Rezultat?
    var personal: Rezultat?
    var `public`: Bool?
    var id: String { luna }
}

struct Rezultat: Codable {
    var arie: String?               // R1…, P1…, „R+P” sau null (niciun rezultat planificat)
    var rezultat: String?
    var termen: Bool?               // true = luna în care expiră termenul unui reper
}

/// luni/AAAA-LL.json: luna în detaliu. Din v3 (D-111) fișierul nu mai are `pasi[]`: pașii sunt lucrurile
/// din `taskuri/` cu `luna` completată, iar Store îi pune aici la citire. Datele vechi (cu `pasi[]`) merg mai departe.
struct LunaFile: Codable {
    var luna: String
    var actualizat: String?
    var rezultat_final: String?
    var `public`: Bool?
    var saptamani: [Saptamana]
    var pasi: [Pas]
    var echipe: [String: PlanEchipa]?

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        luna = try c.decode(String.self, forKey: .luna)
        actualizat = try c.decodeIfPresent(String.self, forKey: .actualizat)
        rezultat_final = try c.decodeIfPresent(String.self, forKey: .rezultat_final)
        `public` = try c.decodeIfPresent(Bool.self, forKey: .public)
        saptamani = try c.decode([Saptamana].self, forKey: .saptamani)
        pasi = try c.decodeIfPresent([Pas].self, forKey: .pasi) ?? []
        echipe = try c.decodeIfPresent([String: PlanEchipa].self, forKey: .echipe)
    }
}

/// Planul unei echipe pe lună (v3.3): ce livrează până la final de lună și pe ce arii.
struct PlanEchipa: Codable {
    var rezultat: String?
    var arii: [String]?
}

/// taskuri/<id>.json: un lucru (task, idee, oportunitate, postare), deschis sau închis (v3.2).
/// Fișierele le scrie doar comanda `dest` (apps/destinatie/cli/dest.mjs); aici totul e tolerant.
struct Lucru: Codable, Identifiable {
    struct RandJurnal: Codable { var data: String?; var cine: String?; var text: String? }
    struct Inchis: Codable { var data: String?; var motiv: String?; var nota: String?; var inlocuit_de: String? }
    struct Intrebare: Codable { var text: String?; var optiuni: [String]?; var raspuns: String?; var data_raspuns: String? }
    struct Sursa: Codable { var canal: String?; var data: String?; var nota: String? }

    var id: String
    var tip: String?
    var titlu: String?
    var owner: String?
    var arie: String?
    var stare: String?
    var stare_din: String?
    var luna: String?
    var saptamana: String?
    var termen: String?
    var descriere: String?
    var intrebare: Intrebare?
    var depinde_de: [String]?
    var sursa: Sursa?
    var jurnal: [RandJurnal]?
    var legaturi: [String]?
    var inchis: Inchis?
    var sensibil: Bool?
    var `public`: Bool?

    var deschis: Bool { inchis == nil && norm(stare ?? "") != "inchis" }
    /// Pe ecranul lunii intră task-urile și postările; cele închise cu renunțat sau înlocuit ies din numărătoare (v3.5).
    var estePas: Bool {
        let t = tip ?? "task"
        guard t == "task" || t == "postare" else { return false }
        return deschis || norm(inchis?.motiv ?? "gata") == "gata"
    }

    /// Lucrul văzut ca pas v2, ca ecranele de azi să meargă neschimbate.
    func caPas(saptamani: [Saptamana]) -> Pas {
        let sapt = saptamana ?? termen.flatMap { t in saptamani.first { $0.de_la <= t && t <= $0.pana_la }?.id } ?? ""
        let o = owner.map { $0.prefix(1).uppercased() + $0.dropFirst() } ?? "?"
        return Pas(id: id, arie: arie, saptamana: sapt, text: titlu ?? id, owner: o, termen: termen,
                   stare: deschis ? (stare ?? "de făcut") : "gata",
                   unde_suntem: jurnal?.last?.text, public: `public`)
    }
}

struct Saptamana: Codable, Identifiable {
    var id: String                  // S1, S2…
    var de_la: String               // AAAA-LL-ZZ
    var pana_la: String
    var titlu: String               // „2–4 dec”
    var tema: String?
}

struct Pas: Codable, Identifiable {
    var id: String
    var arie: String?               // R1…P4 sau null (fără reper)
    var saptamana: String           // id-ul săptămânii
    var text: String
    var owner: String               // Alex sau numele agentului
    var termen: String?             // AAAA-LL-ZZ
    var stare: String               // gata | în lucru | așteaptă după Alex | de făcut
    var unde_suntem: String?
    var `public`: Bool?
}

/// azi.json: ziua, scrisă de ședința de dimineață. Aplicația scrie doar `bifat`.
struct AziFile: Codable {
    var data: String
    var randuri: [RandAzi]
}

struct RandAzi: Codable, Identifiable {
    var pas: String?                // v2: id-ul pasului din luna curentă, dacă există
    var task: String?               // v3: același lucru, cu numele nou (aplicația le citește pe amândouă)
    var text: String
    var arie: String?
    var termen: String?
    var bifat: Bool
    var id: String { pas ?? task ?? text }
    var lucru: String? { pas ?? task }
}

/// semnale.json: semnalele lui Tudor. Aplicația scrie doar `raspuns_alex`, `data_raspuns` și `stare`.
struct Semnal: Codable, Identifiable {
    var id: String
    var data: String
    var arie: String?
    var text: String                // `{asteapta}` devine „1 lucru” / „6 lucruri”: pașii lunii care așteaptă după Alex
    var stare: String               // deschis | închis
    var raspuns_alex: String?
    var data_raspuns: String?
    var `public`: Bool?
}

/// castiguri.json: ce s-a terminat și a mutat o arie.
struct Castig: Codable, Identifiable {
    var data: String
    var arie: String?
    var ce: String
    var cine: String
    var `public`: Bool?
    var id: String { data + ce }
}

// MARK: - Stări

enum StarePas: String, CaseIterable {
    case gata, lucru, alex, todo, late

    var eticheta: String {
        switch self {
        case .gata: "Gata"
        case .lucru: "În lucru"
        case .alex: "Așteaptă după tine"
        case .todo: "De făcut"
        case .late: "Întârziat"
        }
    }

    /// Citește starea scrisă de un agent, cu sau fără diacritice.
    static func din(_ s: String) -> StarePas {
        let n = norm(s)
        if n.hasPrefix("gata") || n == "atins" || n == "facut" { return .gata }
        if n.contains("lucru") { return .lucru }
        if n.contains("asteapta") || n == "alex" { return .alex }
        if n.contains("intarziat") || n.contains("blocat") || n.contains("ratat") { return .late }
        return .todo
    }
}

/// Fără diacritice, cu litere mici: „Așteaptă după Alex” → „asteapta dupa alex”.
func norm(_ s: String) -> String {
    s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "ro"))
        .trimmingCharacters(in: .whitespaces)
}
