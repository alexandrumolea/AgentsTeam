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

/// luni/AAAA-LL.json: luna în detaliu.
struct LunaFile: Codable {
    var luna: String
    var actualizat: String?
    var rezultat_final: String?
    var `public`: Bool?
    var saptamani: [Saptamana]
    var pasi: [Pas]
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
    var pas: String?                // id-ul pasului din luna curentă, dacă există
    var text: String
    var arie: String?
    var termen: String?
    var bifat: Bool
    var id: String { pas ?? text }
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
