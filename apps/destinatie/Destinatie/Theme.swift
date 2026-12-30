import SwiftUI
import CoreText

/// Culorile din mock-up-ul Ioanei (v1, Destinația v2) și din content/tema.yml.
enum C {
    static let bg = Color(hex: 0xF6F4FA)
    static let text = Color(hex: 0x14161F)
    static let muted = Color(hex: 0x474A58)
    static let linie = Color(hex: 0x14161F).opacity(0.10)
    static let pro = Color(hex: 0x2B44B8)          // firul profesional
    static let per = Color(hex: 0xE9805F)          // firul personal (semne)
    static let perText = Color(hex: 0xA84A33)      // firul personal (text, 5,2:1)
    static let atentie = Color(hex: 0xA4531A)
    static let portocaliu = Color(hex: 0xF28C3B)
    static let cer = Color(hex: 0x8FD3F7)
    static let cerPlin = Color(hex: 0x4FA3F0)      // cerul plin din paletă (tema.yml: cer); doar semn, niciodată text
    static let lavanda = Color(hex: 0xB7A6EA)
    static let piersica = Color(hex: 0xF7B79A)
    /// Alimentația (spec Ioana, 2026-12-16): roșul „mai rău” (text AA: 5,4:1 pe alb) și coralul, doar în gradiente.
    /// Alt sens decât `stare(.late)` (cărămiziu, „întârziat”); nu le amesteca.
    static let rosu = Color(hex: 0xC62F3B)
    static let coral = Color(hex: 0xF2877B)

    static func stare(_ s: StarePas) -> Color {
        switch s {
        case .gata: pro
        case .lucru: cer
        case .alex: portocaliu
        case .todo: Color(hex: 0xC9CCD6)
        case .late: Color(hex: 0xA63D2A)
        }
    }
    /// Culoarea unui departament, legată de id (slug(Categorie)), aceeași în organigramă (Echipa) și în tabul Departamente.
    static func departament(_ id: String) -> Color {
        switch id {
        case "product": pro
        case "strategy": lavanda
        case "social-media": per
        case "business-development": portocaliu
        case "delivery-learning-studio": cer
        case "process-improvement": cerPlin
        case "the-wise": piersica
        case "social-intelligence": Color(hex: 0x9DB08A)   // sage din tema.yml, doar ca semn, niciodată text
        default: text.opacity(0.3)
        }
    }
    static func fir(_ profesional: Bool) -> Color { profesional ? pro : per }
    static func firText(_ profesional: Bool) -> Color { profesional ? pro : perText }
    static func pista(_ profesional: Bool) -> Color { profesional ? pro.opacity(0.08) : per.opacity(0.12) }
    static func nuanta(_ profesional: Bool) -> Color { profesional ? pro.opacity(0.30) : per.opacity(0.35) }
}

extension Color {
    init(hex: UInt32) {
        self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
    }
}

/// Sora (titluri) și Inter Tight (text), OFL, din Fonturi/. Fiecare font vine în două subseturi
/// (latin și latin-ext, unde stau ă, ș, ț), așa că latin-ext intră ca font de rezervă (cascade list).
enum F {
    private static var cache: [String: Font] = [:]

    static func sora(_ size: CGFloat, _ weight: CGFloat = 300) -> Font { make("sora", size, weight) ?? .system(size: size, weight: .light) }
    static func inter(_ size: CGFloat, _ weight: CGFloat = 400) -> Font { make("inter-tight", size, weight) ?? .system(size: size) }

    private static func descriptor(_ file: String, _ weight: CGFloat) -> CTFontDescriptor? {
        guard let u = Bundle.main.url(forResource: file, withExtension: "woff2"),
              let ds = CTFontManagerCreateFontDescriptorsFromURL(u as CFURL) as? [CTFontDescriptor],
              let d = ds.first else { return nil }
        let wght = 0x77676874 // „wght”
        return CTFontDescriptorCreateCopyWithAttributes(d, [kCTFontVariationAttribute: [wght: weight]] as CFDictionary)
    }

    private static func make(_ nume: String, _ size: CGFloat, _ weight: CGFloat) -> Font? {
        let k = "\(nume)-\(size)-\(weight)"
        if let f = cache[k] { return f }
        guard let ct = ctFont(nume, size, weight) else { return nil }
        let f = Font(ct)
        cache[k] = f
        return f
    }

    /// Același font ca `sora`, ca CTFont: pentru măsurat textul înainte de desen (titlul din Focus mode, TitluUnul).
    static func ctSora(_ size: CGFloat, _ weight: CGFloat = 300) -> CTFont? { ctFont("sora", size, weight) }

    private static func ctFont(_ nume: String, _ size: CGFloat, _ weight: CGFloat) -> CTFont? {
        guard let baza = descriptor("\(nume)-latin-wght-normal", weight),
              let ext = descriptor("\(nume)-latin-ext-wght-normal", weight) else { return nil }
        let d = CTFontDescriptorCreateCopyWithAttributes(baza, [kCTFontCascadeListAttribute: [ext]] as CFDictionary)
        return CTFontCreateWithFontDescriptor(d, size, nil)
    }
}

/// Fundalul: deschis și plin sub text, cu lumina Sora doar în colțuri.
struct Fundal: View {
    var body: some View {
        ZStack {
            C.bg
            RadialGradient(colors: [C.cer.opacity(0.55), .clear], center: .topTrailing, startRadius: 0, endRadius: 520)
            RadialGradient(colors: [C.piersica.opacity(0.45), .clear], center: .bottomLeading, startRadius: 0, endRadius: 560)
            RadialGradient(colors: [C.lavanda.opacity(0.35), .clear], center: .bottomTrailing, startRadius: 0, endRadius: 480)
        }
        .ignoresSafeArea()
    }
}

/// Eticheta mică, cu majuscule rare („DESTINAȚIA · 31 DECEMBRIE 2027”).
struct Lab: View {
    var text: String
    var color: Color = C.muted
    var marime: CGFloat = 13
    var body: some View {
        Text(text.uppercased(with: Locale(identifier: "ro")))
            .font(F.inter(marime, 650))
            .tracking(1.8)
            .foregroundStyle(color)
    }
}

/// Un număr care urcă odată cu animația de încărcare.
struct Numar: View, Animatable {
    var value: Double
    var font: Font
    var animatableData: Double {
        get { value }
        set { value = newValue }
    }
    var body: some View {
        Text("\(Int(value.rounded()))").font(font).monospacedDigit().foregroundStyle(C.text)
    }
}

/// Eticheta unei arii: R1 albastru, P1 coral.
struct Chip: View {
    var id: String
    var punctat = false
    /// Gri, oricare ar fi textul (numărul de ordine al obiectivelor noi de pe ⌘3).
    var neutruFortat = false
    var body: some View {
        let pro = id.hasPrefix("R")
        let neutru = neutruFortat || id == "–" || id == "R+P" || id == "Adm" || id.hasPrefix("O")
        Text(id)
            .font(F.inter(15, 700))
            .foregroundStyle(neutru ? C.text : C.firText(pro))
            .padding(.horizontal, 8).padding(.vertical, 3)
            .background(RoundedRectangle(cornerRadius: 7).fill(neutru ? C.text.opacity(0.06) : (punctat ? Color.clear : C.fir(pro).opacity(0.10))))
            .overlay {
                if punctat {
                    RoundedRectangle(cornerRadius: 7).strokeBorder((pro ? C.pro : C.per).opacity(0.7), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3]))
                }
            }
    }
}

/// Bara pe stări (gata / în lucru / așteaptă după tine / de făcut / întârziat).
struct BaraStari: View {
    var stari: [StarePas]
    var umplere: Double
    var inaltime: CGFloat = 10
    var body: some View {
        GeometryReader { g in
            let n = max(1, stari.count)
            HStack(spacing: 0) {
                ForEach(StarePas.allCases, id: \.self) { s in
                    let k = stari.filter { $0 == s }.count
                    if k > 0 {
                        Rectangle().fill(C.stare(s)).frame(width: g.size.width * CGFloat(k) / CGFloat(n) * umplere)
                    }
                }
                Spacer(minLength: 0)
            }
            .frame(width: g.size.width, alignment: .leading)
            .background(C.text.opacity(0.06))
            .clipShape(Capsule())
        }
        .frame(height: inaltime)
    }
}

/// Ziua în română: „Joi, 3 decembrie”.
enum Zile {
    static let luniLungi = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"]
    static let luniScurte = ["Ian", "Feb", "Mar", "Apr", "Mai", "Iun", "Iul", "Aug", "Sep", "Oct", "Noi", "Dec"]
    static let zile = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"]

    static func ziua(_ s: String) -> String {
        guard let d = Store.fmt.date(from: s) else { return s }
        let c = Calendar(identifier: .gregorian).dateComponents([.weekday, .day, .month], from: d)
        return "\(zile[(c.weekday ?? 1) - 1]), \(c.day ?? 0) \(luniLungi[(c.month ?? 1) - 1])"
    }
    /// „2026-12” → „Decembrie”, „Decembrie 2026”
    static func luna(_ l: String, an: Bool = false) -> String {
        let p = l.split(separator: "-")
        guard p.count == 2, let m = Int(p[1]), (1...12).contains(m) else { return l }
        let n = luniLungi[m - 1].capitalized(with: Locale(identifier: "ro"))
        return an ? "\(n) \(p[0])" : n
    }
    /// „ 2025”, doar când `s` (zi sau lună) nu e în anul lui `azi`; altfel gol. Regula anului, într-un singur loc.
    static func anLaNevoie(_ s: String, azi: String) -> String { s.prefix(4) == azi.prefix(4) ? "" : " \(s.prefix(4))" }
    /// „Noiembrie”, sau „Noiembrie 2025” când nu e anul lui `azi`.
    static func luna(_ l: String, azi: String) -> String { luna(l) + anLaNevoie(l, azi: azi) }
    /// „Miercuri, 16 septembrie”, sau „Miercuri, 16 septembrie 2025” când nu e anul lui `azi`.
    static func ziua(_ s: String, azi: String) -> String { ziua(s) + anLaNevoie(s, azi: azi) }
    static func lunaScurta(_ l: String) -> (String, String) {
        let p = l.split(separator: "-")
        guard p.count == 2, let m = Int(p[1]), (1...12).contains(m) else { return (l, "") }
        return (luniScurte[m - 1], String(p[0]))
    }
    /// „2026-12-04” → „04.12”
    static func scurt(_ s: String?) -> String {
        guard let s, s.count == 10 else { return s ?? "" }
        let p = s.split(separator: "-")
        return "\(p[2]).\(p[1])"
    }
    /// „2027-12-31” → „31 decembrie 2027”, „31.12.2027”
    static func lung(_ s: String) -> String {
        let p = s.split(separator: "-")
        guard p.count == 3, let m = Int(p[1]), let z = Int(p[2]) else { return s }
        return "\(z) \(luniLungi[m - 1]) \(p[0])"
    }
    static func puncte(_ s: String) -> String {
        let p = s.split(separator: "-")
        guard p.count == 3 else { return s }
        return "\(p[2]).\(p[1]).\(p[0])"
    }
}

// MARK: - ‹ › și „Azi” (Pe farfurie, Obiceiuri, Sport)

/// Întoarcerea la azi, în stânga săgeților.
struct ButonAzi: View {
    var text: String
    var help = ""
    var actiune: () -> Void
    var body: some View {
        Button(action: actiune) {
            Text(text).font(F.inter(16, 600)).foregroundStyle(C.pro)
                .padding(.horizontal, 14).frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(help)
    }
}

/// `help` = nil: săgeata e stinsă (nu mai e unde merge), iar tooltipul e `capat`.
struct Sageata: View {
    var icon: String
    var eticheta: String
    var help: String?
    var capat = "Nu e mai departe nimic notat"
    var actiune: () -> Void
    var body: some View {
        Button(action: actiune) {
            Image(systemName: icon).font(.system(size: 16, weight: .semibold))
                .foregroundStyle(help == nil ? C.muted.opacity(0.35) : C.text)
                .frame(width: 44, height: 44)
                .background(Circle().fill(.white))
                .overlay(Circle().strokeBorder(C.linie))
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .disabled(help == nil)
        .help(help ?? capat)
        .accessibilityLabel(eticheta)
    }
}
