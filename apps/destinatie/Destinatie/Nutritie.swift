import SwiftUI
import AppKit

/// Alimentația, în modulul Personal (sesiunea de sănătate, Simona; 2026-12-15).
/// Două secțiuni, ambele doar citite din <folderul de date>/nutritie/ (le scrie Simona; nu intră în export):
/// - „Azi pe farfurie”: scorecardul unei zile (nutritie/zile/AAAA-LL-ZZ.json), cu ‹ › între zilele notate, și vederea
///   lunii (Zi | Lună). Limbajul vizual e al imaginii Ioanei (agent-memory-local/simona/scorecard/vizual/genereaza.mjs);
///   spec-ul: apps/destinatie/spec-punctaj-nutritie.md. Grăsimile saturate sunt cifra principală (inelul), caloriile pe o
///   bară, apoi alimentele pe grupuri, cu bara mică a saturatelor.
///   Punctajul zilei (2026-12-16): 1 punct = 1 g saturate sau 100 kcal, plusul din calorii plafonat la +3.
///   Albastru când e bine, roșu când e mai rău (C.rosu, gradient C.coral → C.rosu), fiecare element după propria țintă:
///   peste țintă inelul, bara de calorii și rândul „peste țintă” devin roșii; un aliment care are singur ≥ ¼ din ținta
///   de saturate e roșu. Ziua de azi își arată punctajul „Până acum” și intră cu el în sumele săptămânii și lunii (Alex, 2026-12-16).
///   În săptămână, două bare pe zi (spec 9, 2026-12-17): calorii (fără plafon, partea de peste +3 stinsă) și saturate.
/// - „Ce îmi face bine”: rafturile din nutritie/alimente.json, ca grilă de carduri cu poză (culorile paginii originale).
/// Fără fișiere, secțiunile nu apar.

// MARK: - Calcule (aceleași ca în genereaza.mjs)

enum VedereNutritie { case zi, luna }

enum Nutritie {
    static func r1(_ x: Double) -> Double { (x * 10).rounded() / 10 }
    /// Grame: „3,7”, „1”, „0”.
    static func g(_ x: Double) -> String {
        let v = r1(x)
        if v == v.rounded() { return String(Int(v)) }
        return String(format: "%.1f", v).replacingOccurrences(of: ".", with: ",")
    }
    /// Calorii: „590”, „2.300”.
    static func kcal(_ x: Double) -> String {
        let n = Int(x.rounded())
        var s = String(abs(n)), out = ""
        while s.count > 3 { out = "." + s.suffix(3) + out; s = String(s.dropLast(3)) }
        return (n < 0 ? "-" : "") + s + out
    }
    /// Punctajul cu semn: „+6”, „−12” (minusul tipografic U+2212), „0”.
    static func semn(_ n: Int) -> String { n > 0 ? "+\(n)" : n < 0 ? "\u{2212}\(-n)" : "0" }
    /// Pentru VoiceOver (nu citește sigur U+2212): „plus 6”, „minus 12”, „zero”.
    static func vorbit(_ n: Int?) -> String {
        guard let n else { return "nenotată" }
        return n > 0 ? "plus \(n)" : n < 0 ? "minus \(-n)" : "zero"
    }
    static func culoare(_ n: Int) -> Color { n < 0 ? C.rosu : C.pro }

    // Zilele, ca text AAAA-LL-ZZ (Store.fmt), pe calendarul gregorian.
    private static let cal: Calendar = { var c = Calendar(identifier: .gregorian); c.timeZone = .current; return c }()
    static let scurte = ["L", "Ma", "Mi", "J", "V", "S", "D"]
    static func plus(_ s: String, _ n: Int) -> String {
        guard let d = Store.fmt.date(from: s), let x = cal.date(byAdding: .day, value: n, to: d) else { return s }
        return Store.fmt.string(from: x)
    }
    /// 0 = luni … 6 = duminică.
    static func indexZi(_ s: String) -> Int {
        guard let d = Store.fmt.date(from: s) else { return 0 }
        return (cal.component(.weekday, from: d) + 5) % 7
    }
    static func numar(_ s: String) -> Int { Int(s.suffix(2)) ?? 0 }
    /// „Marți 15”, pentru VoiceOver și pentru „Mergi la …”.
    static func ziLunga(_ s: String) -> String { "\(Zile.zile[(indexZi(s) + 1) % 7]) \(numar(s))" }
    /// Săptămâna calendaristică (L–D) a unei zile.
    static func saptamana(_ s: String) -> [String] {
        let l = plus(s, -indexZi(s))
        return (0..<7).map { plus(l, $0) }
    }
    /// Zilele lunii „AAAA-LL”.
    static func zileLuna(_ luna: String) -> [String] {
        let prima = luna + "-01"
        guard let d = Store.fmt.date(from: prima), let r = cal.range(of: .day, in: .month, for: d) else { return [] }
        return r.map { plus(prima, $0 - 1) }
    }
    /// Rândurile grilei lunii: săptămâni întregi L–D, de la cea a primei zile până la cea a ultimei.
    static func randuriLuna(_ luna: String) -> [[String]] {
        let z = zileLuna(luna)
        guard let prima = z.first, let ultima = z.last else { return [] }
        var out: [[String]] = [], l = saptamana(prima)[0]
        while l <= ultima { out.append((0..<7).map { plus(l, $0) }); l = plus(l, 7) }
        return out
    }
    static func lunaDupa(_ luna: String, _ n: Int) -> String {
        guard let d = Store.fmt.date(from: luna + "-01"), let x = cal.date(byAdding: .month, value: n, to: d) else { return luna }
        return String(Store.fmt.string(from: x).prefix(7))
    }
}

extension NutritieZi {
    var grupuri: [Masa] { mese ?? [] }
    var toate: [Aliment] { grupuri.flatMap(\.lista) }
    var totalKcal: Double { toate.reduce(0) { $0 + ($1.kcal ?? 0) } }
    var totalSaturate: Double { Nutritie.r1(toate.reduce(0) { $0 + ($1.saturate ?? 0) }) }
    /// Ținta de calorii din fișier (`tinte.kcal`), fără sport.
    var tintaKcalBaza: Double { max(0, tinte?.kcal ?? 0) }
    /// Sporturile care contează (spec 8): cu kcal > 0, și doar când ziua are o țintă de calorii.
    var sporturi: [Sport] { tintaKcalBaza > 0 ? (sport ?? []).filter { ($0.kcal ?? 0) > 0 } : [] }
    var kcalSport: Double { sporturi.reduce(0) { $0 + ($1.kcal ?? 0) } }
    /// Ținta de calorii a zilei, cu sportul (Alex, 2026-12-17). Singurul loc: punctajul, bara, „din …” și „mai rămân” o iau de aici.
    var tintaKcal: Double { tintaKcalBaza + kcalSport }
    var tintaSaturate: Double { max(0, tinte?.saturate ?? 0) }
    /// Rândul de sub bara de calorii: [(text, e cifră)], ex. „2.300” „ + 400” „ alergare”; cu ≥ 3 sporturi „ + 700” „ sport”.
    /// nil = fără sport (rândul nu apare).
    var randSport: [(String, Bool)]? {
        let s = sporturi
        guard !s.isEmpty else { return nil }
        var out: [(String, Bool)] = [(Nutritie.kcal(tintaKcalBaza), false)]
        if s.count >= 3 {
            out += [(" + \(Nutritie.kcal(kcalSport))", true), (" sport", false)]
        } else {
            for x in s { out += [(" + \(Nutritie.kcal(x.kcal ?? 0))", true), (" \(Self.numeSport(x))", false)] }
        }
        return out
    }
    static func numeSport(_ x: Sport) -> String {
        let n = (x.nume ?? "").trimmingCharacters(in: .whitespaces)
        return n.isEmpty ? "sport" : n
    }
    /// Detaliul tuturor sporturilor: „400 din alergare, 300 din sală și 200 din bicicletă”.
    var detaliuSport: String {
        let p = sporturi.map { "\(Nutritie.kcal($0.kcal ?? 0)) din \(Self.numeSport($0))" }
        guard let ultim = p.last else { return "" }
        return p.count == 1 ? ultim : p.dropLast().joined(separator: ", ") + " și " + ultim
    }
    /// VoiceOver, pentru cifra de calorii cu rândul de sport (spec 8): „Calorii: 2.025 din 2.700. Ținta de bază 2.300, plus 400 din alergare.”
    var accesibilitateSport: String? {
        guard !sporturi.isEmpty else { return nil }
        return "Calorii: \(Nutritie.kcal(totalKcal)) din \(Nutritie.kcal(tintaKcal)). Ținta de bază \(Nutritie.kcal(tintaKcalBaza)), plus \(detaliuSport)."
    }
    /// Punctajul zilei (regula Simonei, 2026-12-16): (ținta saturate − total saturate) + min((ținta kcal − total kcal) / 100, +3),
    /// rotunjit ca Math.round din genereaza.mjs. nil = nimic notat sau fără ținte: „–”, nu intră în sume.
    var punctaj: Int? {
        guard !toate.isEmpty, let t = tinte, t.saturate != nil, t.kcal != nil else { return nil }
        let x = (tintaSaturate - totalSaturate) + min((tintaKcal - totalKcal) / 100, 3)
        return Int((x + 0.5).rounded(.down))
    }
    /// Cele două bare din săptămână (spec 9), în puncte (1 g = 100 kcal = 1 punct): calorii FĂRĂ plafon (ținta cu sport),
    /// saturate. Doar pentru zilele cu punctaj. Partea de peste +3 la calorii se desenează stinsă (nu intră în punctaj).
    var bare: (kcal: Double, sat: Double)? {
        guard punctaj != nil else { return nil }
        return ((tintaKcal - totalKcal) / 100, tintaSaturate - totalSaturate)
    }
    /// „Calorii: 800 sub țintă · Saturate: 2 g peste țintă” (.help); VoiceOver le ia separat, cu punct.
    var bareText: (kcal: String, sat: String)? {
        guard let b = bare else { return nil }
        let k = (abs(b.kcal) * 10).rounded() * 10  // kcal rotunjite la 10
        let g = Nutritie.g(abs(b.sat))
        let kt = k == 0 ? "la țintă" : "\(Nutritie.kcal(k)) \(b.kcal > 0 ? "sub" : "peste") țintă"
        let st = g == "0" ? "la țintă" : "\(g) g \(b.sat > 0 ? "sub" : "peste") țintă"
        return ("Calorii: " + kt, "Saturate: " + st)
    }
}

extension Store {
    /// Ziua arătată implicit: azi, dacă e notată; altfel ultima zi notată de dinainte; altfel prima de după.
    var ziNutritieImplicita: String? {
        let a = aziText
        if zileNutritie.contains(where: { $0.data == a }) { return a }
        return zileNutritie.last { $0.data < a }?.data ?? zileNutritie.first?.data
    }
    func ziNutritie(_ data: String) -> NutritieZi? { zileNutritie.first { $0.data == data } }
    func punctajNutritie(_ data: String) -> Int? { ziNutritie(data)?.punctaj }
    /// O zi intră în sume când are ceva notat, inclusiv azi, cu ce e notat până acum (Alex, 2026-12-16).
    func finalaNutritie(_ data: String) -> Bool { data <= aziText && punctajNutritie(data) != nil }
    /// Suma zilelor finale dintre `zile`; nil dacă nu e niciuna. Aceeași pentru săptămână și pentru lună.
    func suma(zile: [String]) -> Int? {
        let f = zile.filter(finalaNutritie).compactMap(punctajNutritie)
        return f.isEmpty ? nil : f.reduce(0, +)
    }
}

/// Pozele din nutritie/, citite o dată și ținute până la următoarea reîncărcare a datelor.
enum Poze {
    private static var cache: [String: NSImage] = [:]
    static func goleste() { cache = [:] }
    static func poza(_ rel: String?, folder: URL) -> NSImage? {
        guard let rel, !rel.isEmpty else { return nil }
        let baza = folder.appendingPathComponent("nutritie", isDirectory: true).standardizedFileURL
        let u = baza.appendingPathComponent(rel).standardizedFileURL
        guard u.path.hasPrefix(baza.path + "/") else { return nil }   // doar din nutritie/
        if let i = cache[u.path] { return i }
        guard let i = NSImage(contentsOf: u) else { return nil }
        cache[u.path] = i
        return i
    }
}

/// Culorile rafturilor, din pagina originală „Ce îmi face bine” (variabilele --g, --t, --s, --b, --r, --w).
enum CuloareRaft {
    static func culoare(_ k: String?) -> Color {
        switch k {
        case "g": Color(hex: 0x2F7D4F)
        case "t": Color(hex: 0x1D7486)
        case "s": Color(hex: 0xD9603B)
        case "b": Color(hex: 0x4A4FB3)
        case "r": Color(hex: 0xB8325A)
        case "w": Color(hex: 0xA67618)
        case "m": Color(hex: 0x7A4A8C)   // Mese (2026-12-17)
        default: C.text
        }
    }
    static func nuanta(_ k: String?) -> Color {
        switch k {
        case "g": Color(hex: 0xEEF6EE)
        case "t": Color(hex: 0xEAF5F7)
        case "s": Color(hex: 0xFDF0EA)
        case "b": Color(hex: 0xF0F0FB)
        case "r": Color(hex: 0xFCEDF1)
        case "w": Color(hex: 0xFBF5E6)
        case "m": Color(hex: 0xF6EFF8)
        default: Color.white.opacity(0.6)
        }
    }
}

private let cer = Color(hex: 0x4FA3F0)

/// Cardul alb al secțiunilor, ca în Obiceiuri (folosit și de „La sală”, Sala.swift).
struct CardSticla: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
            .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
            .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
            .shadow(color: C.pro.opacity(0.08), radius: 16, y: 6)
    }
}

/// Eticheta VoiceOver doar când există; altfel elementul rămâne cum era (zilele fără sport nu se schimbă).
private struct EtichetaDacaExista: ViewModifier {
    var text: String?
    func body(content: Content) -> some View {
        if let text { content.accessibilityLabel(text) } else { content }
    }
}

// MARK: - Azi pe farfurie

struct Farfurie: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        let zile = store.zileNutritie
        let ales = nav.ziNutritie.flatMap { z in zile.contains { $0.data == z } ? z : nil } ?? store.ziNutritieImplicita
        if let ales, let i = zile.firstIndex(where: { $0.data == ales }) {
            Group {
                if nav.vedereNutritie == .luna {
                    luna(ales: ales)
                } else {
                    card(zile[i], inainte: i > 0 ? zile[i - 1].data : nil, dupa: i < zile.count - 1 ? zile[i + 1].data : nil)
                }
            }
            .padding(.horizontal, 30).padding(.top, 24).padding(.bottom, 20)
            .modifier(CardSticla())
        }
    }

    private func card(_ z: NutritieZi, inainte: String?, dupa: String?) -> some View {
        let azi = z.data == store.aziText
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 6) {
                    Lab(text: azi ? "Azi pe farfurie" : "Pe farfurie")
                    Text(Zile.ziua(z.data)).font(F.sora(34, 250)).foregroundStyle(C.text)
                }
                Spacer()
                comutator
                navigare(z, inainte: inainte, dupa: dupa)
            }
            randPunctaj(z, azi: azi).padding(.top, 18)
            Rectangle().fill(C.linie).frame(height: 1).padding(.top, 14)
            HStack(alignment: .top, spacing: 0) {
                inel(z).frame(width: 220)
                cifre(z, azi: azi).frame(width: 300).padding(.leading, 30)
                Rectangle().fill(C.linie).frame(width: 1).padding(.horizontal, 34)
                lista(z).frame(maxWidth: .infinity, alignment: .topLeading)
            }
            .padding(.top, 20)
            nota(z.nota)
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Pe farfurie, \(Zile.ziua(z.data))")
    }

    private func nota(_ n: String?) -> some View {
        Text("1 punct = 1 g saturate sau 100 kcal · " + (n ?? "Estimări, nu sfat medical."))
            .font(F.inter(15)).foregroundStyle(C.muted)
            .padding(.horizontal, 14).padding(.vertical, 5)
            .background(Capsule().fill(C.text.opacity(0.045)))
            .frame(maxWidth: .infinity)
            .padding(.top, 20)
    }

    // MARK: Zi | Lună, „Azi”, ‹ ›

    /// Comutatorul Zi | Lună, desenat în SwiftUI (un Picker segmentat nu apare în capturile fără ecran).
    private var comutator: some View {
        HStack(spacing: 2) {
            ForEach([(VedereNutritie.zi, "Zi"), (VedereNutritie.luna, "Lună")], id: \.1) { v, t in
                let on = nav.vedereNutritie == v
                Button {
                    if v == .luna && !on { nav.lunaNutritie = nil }   // luna zilei afișate
                    nav.vedereNutritie = v
                } label: {
                    Text(t).font(F.inter(16, 600)).foregroundStyle(on ? .white : C.text)
                        .padding(.horizontal, 18).frame(minHeight: 40)
                        .background(Capsule().fill(on ? C.pro : .clear))
                        .contentShape(Capsule())
                }
                .buttonStyle(.plain)
                .help(v == .zi ? "Vezi ziua" : "Vezi luna: câte o bulină pe zi")
                .accessibilityLabel(t)
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .padding(2)
        .background(Capsule().fill(.white))
        .overlay(Capsule().strokeBorder(C.linie))
        .padding(.trailing, 8)
    }

    // ‹ › între zilele notate; „Azi” când te-ai mutat pe altă zi.
    private func navigare(_ z: NutritieZi, inainte: String?, dupa: String?) -> some View {
        HStack(spacing: 8) {
            if let impl = store.ziNutritieImplicita, z.data != impl {
                butonAzi(impl == store.aziText ? "Azi" : "Ultima zi") { nav.ziNutritie = nil }
            }
            sageata("chevron.left", "Ziua de dinainte", inainte.map { "Ziua de dinainte: \(Zile.ziua($0))" }) {
                if let inainte { nav.ziNutritie = inainte }
            }
            sageata("chevron.right", "Ziua următoare", dupa.map { "Ziua următoare: \(Zile.ziua($0))" }) {
                if let dupa { nav.ziNutritie = dupa }
            }
        }
    }

    private func butonAzi(_ text: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) {
            Text(text).font(F.inter(16, 600)).foregroundStyle(C.pro)
                .padding(.horizontal, 14).frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    /// `help` = nil: săgeata e stinsă (nu mai e unde merge).
    private func sageata(_ icon: String, _ eticheta: String, _ help: String?, _ f: @escaping () -> Void) -> some View {
        Button(action: f) {
            Image(systemName: icon).font(.system(size: 16, weight: .semibold))
                .foregroundStyle(help == nil ? C.muted.opacity(0.35) : C.text)
                .frame(width: 44, height: 44)
                .background(Circle().fill(.white))
                .overlay(Circle().strokeBorder(C.linie))
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .disabled(help == nil)
        .help(help ?? "Nu e mai departe nimic notat")
        .accessibilityLabel(eticheta)
    }

    // MARK: Punctajul zilei și săptămâna

    private func randPunctaj(_ z: NutritieZi, azi: Bool) -> some View {
        let p = z.punctaj
        return HStack(alignment: .top, spacing: 0) {
            VStack(alignment: .leading, spacing: 2) {
                Lab(text: azi && p != nil ? "Până acum" : "Punctajul zilei")
                if let p {
                    Text(Nutritie.semn(p)).font(F.sora(84, 250)).foregroundStyle(Nutritie.culoare(p))
                        .monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                } else {
                    Text("–").font(F.sora(84, 250)).foregroundStyle(C.text.opacity(0.28))
                    Text("nimic notat încă").font(F.inter(16)).foregroundStyle(C.muted)
                }
            }
            .frame(width: 220, alignment: .leading)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Punctajul zilei" + (azi && p != nil ? ", până acum" : "") + ": " + (p.map { Nutritie.vorbit($0) } ?? "nimic notat încă"))
            saptamana(z.data).frame(maxWidth: 620).padding(.leading, 30)
            Spacer(minLength: 0)
        }
    }

    private func saptamana(_ ales: String) -> some View {
        let zile = Nutritie.saptamana(ales)
        let ps = zile.map { store.punctajNutritie($0) }
        // O singură scală pe săptămână pentru ambele bare (spec 9): 1 g și 100 kcal au aceeași înălțime.
        let scala = max(8, zile.compactMap { store.ziNutritie($0)?.bare }.flatMap { [abs($0.kcal), abs($0.sat)] }.max() ?? 0)
        return VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .center, spacing: 0) {
                Lab(text: "Săptămâna")
                legendaBare.padding(.leading, 12)
                Spacer(minLength: 12)
                sumeAntet(zile: zile, luna: String(ales.prefix(7)))
            }
            HStack(spacing: 4) {
                ForEach(Array(zile.enumerated()), id: \.element) { i, d in
                    coloana(d, i: i, p: ps[i], scala: scala, ales: ales)
                }
            }
        }
    }

    /// „săpt. −12 · decembrie −12 ›”: tot antetul deschide vederea lunii.
    private func sumeAntet(zile: [String], luna: String) -> some View {
        let s = store.suma(zile: zile), zl = Nutritie.zileLuna(luna), l = store.suma(zile: zl)
        let nume = Zile.luniLungi[(Int(luna.suffix(2)) ?? 1) - 1]
        let faraAzi = zl.contains(store.aziText) && store.punctajNutritie(store.aziText) != nil
        return Button {
            nav.lunaNutritie = luna
            nav.vedereNutritie = .luna
        } label: {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text("săpt.").font(F.inter(16)).foregroundStyle(C.muted)
                suma(s)
                Text("·").font(F.inter(16)).foregroundStyle(C.muted).padding(.horizontal, 2)
                Text(nume).font(F.inter(16)).foregroundStyle(C.muted)
                suma(l)
                Image(systemName: "chevron.right").font(.system(size: 12, weight: .semibold)).foregroundStyle(C.muted)
                    .padding(.leading, 2)
            }
            .frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help("Vezi luna")
        .accessibilityLabel("Săptămâna: \(s.map { Nutritie.vorbit($0) } ?? "nimic socotit"). \(nume.capitalized(with: Locale(identifier: "ro"))): \(l.map { Nutritie.vorbit($0) } ?? "nimic socotit")\(faraAzi ? ", cu ziua de azi până acum" : ""). Deschide luna.")
    }

    private func suma(_ v: Int?) -> some View {
        Text(v.map(Nutritie.semn) ?? "–").font(F.sora(22, 400)).monospacedDigit()
            .foregroundStyle(v.map(Nutritie.culoare) ?? C.text.opacity(0.3))
    }

    /// Legenda barelor (spec 9): capsula stângă = calorii, dreapta = saturate, ca în coloane. Doar etichetă.
    private var legendaBare: some View {
        HStack(spacing: 5) {
            Capsule().fill(C.muted).frame(width: 6, height: 12)
            Text("kcal").font(F.inter(14)).foregroundStyle(C.muted)
            Capsule().fill(C.muted).frame(width: 6, height: 12).padding(.leading, 7)
            Text("sat.").font(F.inter(14)).foregroundStyle(C.muted)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Două bare pe zi: în stânga caloriile, în dreapta grăsimile saturate. În sus sub țintă, în jos peste.")
    }

    /// O bară din coloană (spec 9): ≥ 0 în sus, gradient albastru; < 0 în jos, coral → roșu. Înălțimea = |v| / scală × 26, minim 4.
    /// `plafon`: partea de peste el (doar la calorii, +3) e stinsă, la 0.35.
    private func bara(_ v: Double, scala: Double, plafon: Double? = nil) -> some View {
        let h = max(4, abs(v) / scala * 26)
        let plin = plafon.map { v > $0 ? max(4, $0 / scala * 26) : h } ?? h
        let grad = v < 0 ? LinearGradient(colors: [C.coral, C.rosu], startPoint: .top, endPoint: .bottom)
                         : LinearGradient(colors: [cer, C.pro], startPoint: .bottom, endPoint: .top)
        return ZStack(alignment: .bottom) {
            if plin < h { Capsule().fill(grad).opacity(0.35) }
            Capsule().fill(grad).mask(alignment: .bottom) { Rectangle().frame(height: plin) }
        }
        .frame(width: 10, height: h)
        .offset(y: v < 0 ? h / 2 : -h / 2)
        .frame(width: 10, height: 56)
    }

    private func coloana(_ d: String, i: Int, p: Int?, scala: Double, ales: String) -> some View {
        let azi = d == store.aziText, viitor = d > store.aziText, afisata = d == ales
        let zi = store.ziNutritie(d), are = zi != nil
        let b = zi?.bare, bt = zi?.bareText
        let v = VStack(spacing: 3) {
            ZStack {
                Rectangle().fill(C.linie).frame(height: 1).padding(.horizontal, 5)
                if let b {
                    HStack(spacing: 4) {
                        bara(b.kcal, scala: scala, plafon: 3)
                        bara(b.sat, scala: scala)
                    }
                    .opacity(azi ? 0.45 : 1)
                }
            }
            .frame(height: 56)
            Text(p.map(Nutritie.semn) ?? (viitor ? " " : "·"))
                .font(F.inter(17, 650)).monospacedDigit()
                .foregroundStyle(p.map(Nutritie.culoare) ?? C.text.opacity(0.3))
                .opacity(azi && p != nil ? 0.7 : 1)
            Text("\(Nutritie.scurte[i]) \(Nutritie.numar(d))")
                .font(F.inter(14, afisata ? 650 : 400)).foregroundStyle(afisata ? C.text : C.muted)
                .opacity(viitor ? 0.55 : 1)
        }
        .padding(.vertical, 4)
        .frame(minWidth: 56, maxWidth: .infinity, minHeight: 44)
        .background(RoundedRectangle(cornerRadius: 12).fill(afisata ? C.pro.opacity(0.07) : .clear))
        .contentShape(RoundedRectangle(cornerRadius: 12))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Nutritie.ziLunga(d) + (azi && p != nil ? ", azi, până acum" : "") + ": "
                            + (viitor && p == nil ? "încă nu" : Nutritie.vorbit(p))
                            + (bt.map { ". \($0.kcal). \($0.sat)." } ?? ""))
        let detaliu = bt.map { "\($0.kcal) · \($0.sat)" }
        return Group {
            if are && !afisata {
                Button { nav.ziNutritie = d } label: { v }
                    .buttonStyle(.plain)
                    .help((detaliu.map { $0 + "\n" } ?? "") + "Mergi la \(Zile.ziua(d))")
            } else {
                v.help(detaliu ?? "")
            }
        }
    }

    // MARK: Inelul, cifrele, lista

    // Grăsimile saturate: cifra principală, inelul față de țintă. Peste țintă inelul se închide în roșu.
    private func inel(_ z: NutritieZi) -> some View {
        let tot = z.totalSaturate, t = z.tintaSaturate
        let f = t > 0 ? min(tot / t, 1) : 0
        let rau = t > 0 && tot > t
        let val = Nutritie.g(tot)
        return VStack(spacing: 12) {
            Lab(text: "Grăsimi saturate")
            ZStack {
                Circle().stroke(rau ? C.rosu.opacity(0.12) : C.pro.opacity(0.10), lineWidth: 17)
                if f > 0 {
                    Circle().trim(from: 0, to: f)
                        .stroke(LinearGradient(colors: rau ? [C.coral, C.rosu] : [cer, C.pro], startPoint: .topLeading, endPoint: .bottomTrailing),
                                style: StrokeStyle(lineWidth: 17, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                }
                VStack(spacing: 2) {
                    HStack(alignment: .firstTextBaseline, spacing: 3) {
                        Text(val).font(F.sora(val.count > 3 ? 48 : 62, 200))
                        Text("g").font(F.sora(26, 250))
                    }
                    .foregroundStyle(rau ? C.rosu : C.text)
                    if t > 0 { Text("din \(Nutritie.g(t)) g").font(F.inter(19)).foregroundStyle(C.muted) }
                }
            }
            .padding(8.5)
            .frame(width: 196, height: 196)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Grăsimi saturate: \(val) grame" + (t > 0 ? " din \(Nutritie.g(t))" : "") + (rau ? ", peste țintă" : ""))
    }

    private func cifre(_ z: NutritieZi, azi: Bool) -> some View {
        let k = z.totalKcal, tk = z.tintaKcal, ts = z.tintaSaturate
        let fK = tk > 0 ? min(k / tk, 1) : 0
        let rauK = tk > 0 && k > tk
        let restS = Nutritie.r1(ts - z.totalSaturate), restK = tk - k
        let a11ySport = z.accesibilitateSport
        return VStack(alignment: .leading, spacing: 0) {
            Lab(text: "Calorii").accessibilityHidden(a11ySport != nil)   // cu sport, eticheta e în textul de mai jos
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(Nutritie.kcal(k)).font(F.sora(46, 200)).foregroundStyle(rauK ? C.rosu : C.text)
                if tk > 0 { Text("din \(Nutritie.kcal(tk))").font(F.inter(19)).foregroundStyle(C.muted) }
            }
            .padding(.top, 6)
            .accessibilityElement(children: .combine)
            .modifier(EtichetaDacaExista(text: a11ySport))
            if tk > 0 {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(rauK ? C.rosu.opacity(0.12) : cer.opacity(0.14))
                        if fK > 0 {
                            Capsule().fill(LinearGradient(colors: rauK ? [C.coral, C.rosu] : [C.cer, cer], startPoint: .leading, endPoint: .trailing))
                                .frame(width: max(10, g.size.width * fK))
                        }
                    }
                }
                .frame(height: 10).padding(.top, 12)
                .accessibilityHidden(true)
            }
            if let r = z.randSport {
                // „2.300 + 400 alergare”: ținta de bază și sportul (spec 8). Citit de VoiceOver în eticheta cifrei de sus.
                Text(r.reduce(into: AttributedString()) { s, p in
                    var x = AttributedString(p.0)
                    x.foregroundColor = p.1 ? C.text : C.muted
                    x.font = F.inter(16, p.1 ? 600 : 400)
                    s += x
                })
                .lineLimit(1)
                .padding(.top, 8)
                .help("Ținta de bază \(Nutritie.kcal(z.tintaKcalBaza)), plus \(z.detaliuSport)")
                .accessibilityHidden(true)
            }
            if ts > 0 || tk > 0 {
                Rectangle().fill(C.linie).frame(height: 1).padding(.vertical, 18)
                Lab(text: azi ? "Mai rămân azi" : "Au rămas")
                if ts > 0 {
                    if restS > 0 {
                        HStack(alignment: .firstTextBaseline, spacing: 6) {
                            Text(Nutritie.g(restS)).font(F.sora(32, 300))
                            Text("g saturate").font(F.inter(20))
                        }
                        .foregroundStyle(C.text).padding(.top, 6)
                        .accessibilityElement(children: .combine)
                    } else if restS < 0 {
                        HStack(alignment: .firstTextBaseline, spacing: 6) {
                            Text("\(Nutritie.g(-restS)) g").font(F.sora(32, 500))
                            Text("peste țintă").font(F.inter(20))
                        }
                        .foregroundStyle(C.rosu).padding(.top, 6)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel("Saturate: \(Nutritie.g(-restS)) grame peste țintă")
                    } else {
                        Text("ținta de saturate e atinsă").font(F.inter(20)).foregroundStyle(C.text).padding(.top, 8)
                    }
                }
                if tk > 0 {
                    HStack(alignment: .firstTextBaseline, spacing: 5) {
                        if restK >= 0 {
                            Text(Nutritie.kcal(restK)).font(F.sora(24, 300)).foregroundStyle(C.text)
                            Text("kcal").font(F.inter(18)).foregroundStyle(C.muted)
                        } else {
                            Text("\(Nutritie.kcal(-restK)) kcal").font(F.sora(24, 500))
                            Text("peste țintă").font(F.inter(18))
                        }
                    }
                    .foregroundStyle(C.rosu)   // doar pentru ramura „peste”; cealaltă își pune culorile ei
                    .padding(.top, 4)
                    .accessibilityElement(children: .combine)
                }
            }
        }
    }

    // „Pe ce s-au dus”: grupurile cu alimente, apoi cele goale, ca „de completat”.
    private func lista(_ z: NutritieZi) -> some View {
        let plin = z.grupuri.filter { !$0.lista.isEmpty }
        let gol = z.grupuri.filter { $0.lista.isEmpty }
        let ts = z.tintaSaturate
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                Lab(text: "Pe ce s-au dus")
                Spacer()
                Text("saturate · kcal").font(F.inter(15)).foregroundStyle(C.muted)
            }
            if plin.isEmpty {
                Text("Nimic notat încă.").font(F.inter(17)).foregroundStyle(C.muted).padding(.top, 14)
            }
            ForEach(Array(plin.enumerated()), id: \.offset) { _, m in
                let s = m.lista.reduce(0) { $0 + ($1.saturate ?? 0) }, k = m.lista.reduce(0) { $0 + ($1.kcal ?? 0) }
                HStack(alignment: .firstTextBaseline) {
                    Text(m.nume).font(F.inter(19, 650)).foregroundStyle(C.text)
                    Spacer()
                    Text("\(Nutritie.g(s)) g · \(Nutritie.kcal(k)) kcal").font(F.inter(16, 500)).foregroundStyle(C.muted)
                }
                .padding(.top, 14).padding(.bottom, 6)
                .accessibilityElement(children: .combine)
                ForEach(Array(m.lista.enumerated()), id: \.offset) { _, a in
                    Rectangle().fill(C.linie).frame(height: 1)
                    rand(a, tinta: ts)
                }
            }
            if !gol.isEmpty {
                HStack(spacing: 12) {
                    ForEach(Array(gol.enumerated()), id: \.offset) { _, m in deCompletat(m.nume) }
                }
                .padding(.top, 18)
            }
        }
    }

    /// Un aliment e roșu când are singur ≥ ¼ din ținta de saturate (4 g la 16 g).
    private func rand(_ a: NutritieZi.Aliment, tinta: Double) -> some View {
        let s = a.saturate ?? 0
        let rosu = tinta > 0 && s >= tinta / 4
        return HStack(spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 7) {
                Text(a.nume).font(F.inter(18)).foregroundStyle(rosu ? C.rosu : C.text).lineLimit(1).layoutPriority(1)
                if let c = a.cantitate, !c.isEmpty {
                    Text(c).font(F.inter(15)).foregroundStyle(C.muted).lineLimit(1)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            BaraSaturate(f: tinta > 0 ? min(max(s / tinta, 0), 1) : 0, rosu: rosu).frame(width: 110)
            Text("\(Nutritie.g(s)) g").font(F.inter(17, 600)).foregroundStyle(rosu ? C.rosu : C.pro).monospacedDigit()
                .frame(width: 64, alignment: .trailing)
            Text(Nutritie.kcal(a.kcal ?? 0)).font(F.inter(16)).foregroundStyle(C.muted).monospacedDigit()
                .frame(width: 50, alignment: .trailing)
        }
        .padding(.vertical, 7)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(a.nume)\(a.cantitate.map { ", \($0)" } ?? ""): \(Nutritie.g(s)) grame saturate\(rosu ? ", mult" : ""), \(Nutritie.kcal(a.kcal ?? 0)) kcal")
    }

    private func deCompletat(_ nume: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: "plus").font(.system(size: 12, weight: .semibold)).foregroundStyle(C.pro)
                .frame(width: 26, height: 26)
                .overlay(Circle().strokeBorder(C.pro.opacity(0.35), lineWidth: 1.5))
            Text(nume).font(F.inter(18, 600)).foregroundStyle(C.text)
            Text("de completat").font(F.inter(15)).foregroundStyle(C.muted)
        }
        .padding(.horizontal, 14).padding(.vertical, 8)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 18).fill(.white.opacity(0.6)))
        .overlay(RoundedRectangle(cornerRadius: 18).strokeBorder(C.pro.opacity(0.30), style: StrokeStyle(lineWidth: 1.5, dash: [5, 4])))
        .accessibilityElement(children: .combine)
        .help("Le completează Simona, din ce îi spui.")
    }

    // MARK: - Vederea lunii („bulinuțe roșii sau albastre”, cu suma pe săptămână și pe lună)

    private func luna(ales: String) -> some View {
        let l = nav.lunaNutritie ?? String(ales.prefix(7))
        let zile = Nutritie.zileLuna(l)
        let finale = zile.filter(store.finalaNutritie)
        let plus = finale.filter { (store.punctajNutritie($0) ?? 0) >= 0 }.count, minus = finale.count - plus
        let s = store.suma(zile: zile)
        let faraAzi = zile.contains(store.aziText) && store.punctajNutritie(store.aziText) != nil
        let prima = store.zileNutritie.first.map { String($0.data.prefix(7)) } ?? l
        let ultima = max(store.lunaCurenta, store.zileNutritie.last.map { String($0.data.prefix(7)) } ?? l)
        let inainte = l > prima ? Nutritie.lunaDupa(l, -1) : nil, dupa = l < ultima ? Nutritie.lunaDupa(l, 1) : nil
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 6) {
                    Lab(text: "Pe farfurie, pe lună")
                    Text(Zile.luna(l, an: true)).font(F.sora(34, 250)).foregroundStyle(C.text)
                }
                Spacer()
                comutator
                HStack(spacing: 8) {
                    if l != store.lunaCurenta { butonAzi("Azi") { nav.lunaNutritie = store.lunaCurenta } }
                    sageata("chevron.left", "Luna de dinainte", inainte.map { "Luna de dinainte: \(Zile.luna($0, an: true))" }) {
                        if let inainte { nav.lunaNutritie = inainte }
                    }
                    sageata("chevron.right", "Luna următoare", dupa.map { "Luna următoare: \(Zile.luna($0, an: true))" }) {
                        if let dupa { nav.lunaNutritie = dupa }
                    }
                }
            }
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .bottom) {
                    VStack(alignment: .leading, spacing: 2) {
                        Lab(text: "Luna")
                        Text(s.map(Nutritie.semn) ?? "–").font(F.sora(84, 250)).monospacedDigit()
                            .foregroundStyle(s.map(Nutritie.culoare) ?? C.text.opacity(0.28))
                    }
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel("\(Zile.luna(l)): \(s.map { Nutritie.vorbit($0) } ?? "nimic socotit")\(faraAzi ? ", cu ziua de azi până acum" : "")")
                    Spacer()
                    VStack(alignment: .trailing, spacing: 4) {
                        numarZile(plus, "pe plus", C.pro)
                        numarZile(minus, "pe minus", C.rosu)
                    }
                    .padding(.bottom, 14)
                    .accessibilityElement(children: .combine)
                }
                .padding(.top, 18)
                Rectangle().fill(C.linie).frame(height: 1).padding(.top, 14)
                grila(l, ales: ales).padding(.top, 14)
                Rectangle().fill(C.linie).frame(height: 1).padding(.top, 10)
                legenda.padding(.top, 12)
            }
            .frame(maxWidth: 720, alignment: .leading)
            nota(nil)
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Pe farfurie, \(Zile.luna(l, an: true))")
    }

    private func numarZile(_ n: Int, _ text: String, _ c: Color) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 5) {
            Text("\(n)").font(F.inter(17, 700)).foregroundStyle(c)
            Text("\(n == 1 ? "zi" : "zile") \(text)").font(F.inter(17)).foregroundStyle(C.muted)
        }
    }

    private func grila(_ l: String, ales: String) -> some View {
        VStack(spacing: 4) {
            HStack(spacing: 4) {
                ForEach(Nutritie.scurte, id: \.self) { x in
                    Lab(text: x).frame(maxWidth: .infinity)
                }
                Lab(text: "Săpt.").frame(width: 90, alignment: .trailing)
            }
            .padding(.bottom, 4)
            .accessibilityHidden(true)
            ForEach(Nutritie.randuriLuna(l), id: \.self) { r in
                let v = store.suma(zile: r)
                HStack(spacing: 4) {
                    ForEach(r, id: \.self) { d in celula(d, luna: l, ales: ales) }
                    Text(v.map(Nutritie.semn) ?? "–").font(F.sora(24, 400)).monospacedDigit()
                        .foregroundStyle(v.map(Nutritie.culoare) ?? C.text.opacity(0.28))
                        .frame(width: 90, alignment: .trailing)
                        .accessibilityLabel("Săptămâna \(Nutritie.numar(r[0])) – \(Nutritie.numar(r[6])): \(v.map { Nutritie.vorbit($0) } ?? "nimic socotit")")
                }
            }
        }
    }

    private func celula(_ d: String, luna: String, ales: String) -> some View {
        let p = store.punctajNutritie(d)
        let azi = d == store.aziText, viitor = d > store.aziText, afisata = d == ales
        let alta = !d.hasPrefix(luna)
        let are = store.ziNutritie(d) != nil
        let v = VStack(spacing: 4) {
            Text("\(Nutritie.numar(d))").font(F.inter(14, azi && p != nil ? 700 : 400))
                .foregroundStyle(azi && p != nil ? C.text : C.muted)
            bulina(p, azi: azi, viitor: viitor).frame(width: 48, height: 48)
        }
        .padding(.vertical, 5)
        .frame(maxWidth: .infinity, minHeight: 44)
        .background(RoundedRectangle(cornerRadius: 14).fill(afisata ? C.pro.opacity(0.07) : .clear))
        .contentShape(RoundedRectangle(cornerRadius: 14))
        .opacity(alta ? 0.4 : 1)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Nutritie.ziLunga(d) + (azi && p != nil ? ", azi, până acum" : "") + ": "
                            + (viitor && p == nil ? "încă nu" : Nutritie.vorbit(p)))
        return Group {
            if are {
                Button {
                    nav.ziNutritie = d
                    nav.vedereNutritie = .zi
                } label: { v }
                .buttonStyle(.plain)
                .help("Mergi la \(Zile.ziua(d))")
            } else {
                v
            }
        }
    }

    /// Plin albastru (≥ 0) sau roșu (< 0), cu o lumină mică sus-stânga; azi: doar inel; fără date: contur.
    /// Fără gradient cer/coral pe bulină: albul pe capătul deschis ar cădea sub AA.
    @ViewBuilder private func bulina(_ p: Int?, azi: Bool, viitor: Bool) -> some View {
        if let p, azi {
            ZStack {
                Circle().fill(.white)
                Circle().strokeBorder(Nutritie.culoare(p), lineWidth: 3)
                Text(Nutritie.semn(p)).font(F.inter(16, 650)).monospacedDigit().foregroundStyle(Nutritie.culoare(p))
                    .minimumScaleFactor(0.7).lineLimit(1).padding(.horizontal, 4)
            }
        } else if let p {
            ZStack {
                Circle().fill(Nutritie.culoare(p))
                Circle().fill(RadialGradient(colors: [.white.opacity(0.22), .clear], center: UnitPoint(x: 0.3, y: 0.18),
                                             startRadius: 0, endRadius: 19))
                Text(Nutritie.semn(p)).font(F.inter(16, 650)).monospacedDigit().foregroundStyle(.white)
                    .minimumScaleFactor(0.7).lineLimit(1).padding(.horizontal, 4)
            }
        } else if viitor {
            Circle().strokeBorder(C.text.opacity(0.07), lineWidth: 1.5)
        } else {
            Circle().strokeBorder(C.text.opacity(0.22), style: StrokeStyle(lineWidth: 1.5, dash: [3, 3]))
        }
    }

    private var legenda: some View {
        HStack(spacing: 22) {
            HStack(spacing: 7) { Circle().fill(C.pro).frame(width: 14, height: 14); Text("pe plus sau 0") }
            HStack(spacing: 7) { Circle().fill(C.rosu).frame(width: 14, height: 14); Text("pe minus") }
            HStack(spacing: 7) { Circle().strokeBorder(C.pro, lineWidth: 2.5).frame(width: 14, height: 14); Text("azi, până acum") }
            HStack(spacing: 7) {
                Circle().strokeBorder(C.text.opacity(0.35), style: StrokeStyle(lineWidth: 1.5, dash: [2, 2])).frame(width: 14, height: 14)
                Text("nenotată")
            }
        }
        .font(F.inter(16)).foregroundStyle(C.muted)
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .combine)
    }
}

/// Bara mică a saturatelor unui aliment, față de ținta zilei. O valoare mică rămâne un punct. Roșie când alimentul e mare.
struct BaraSaturate: View {
    var f: Double
    var rosu = false
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(rosu ? C.rosu.opacity(0.10) : C.pro.opacity(0.08))
                if f > 0 {
                    Capsule().fill(LinearGradient(colors: rosu ? [C.coral, C.rosu] : [cer, C.pro], startPoint: .leading, endPoint: .trailing))
                        .frame(width: max(g.size.height, g.size.width * f))
                }
            }
        }
        .frame(height: 8)
        .accessibilityHidden(true)
    }
}

// MARK: - Ce îmi face bine

struct CeImiFaceBine: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if let a = store.alimente, !a.rafturi.isEmpty {
            let n = a.rafturi.reduce(0) { $0 + ($1.alimente?.count ?? 0) }
            // Raftul „mese” (2026-12-17) are mese întregi, nu ingrediente: se numără separat în titlu.
            let m = a.rafturi.first { $0.id == "mese" }?.alimente?.count ?? 0, ni = n - m
            let nr = a.rafturi.filter { $0.id != "mese" }.count
            let ales = nav.raft.flatMap { r in a.rafturi.contains { $0.id == r } ? r : nil }
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 8) {
                    Lab(text: "Ce îmi face bine")
                    HStack(alignment: .firstTextBaseline, spacing: 18) {
                        Text("\(m > 0 ? "\(m) \(m == 1 ? "masă" : m < 20 ? "mese" : "de mese") și " : "")\(ni) \(ni == 1 ? "aliment" : ni < 20 ? "alimente" : "de alimente"), pe \(nr) \(nr == 1 ? "raft" : "rafturi").")
                            .font(F.sora(34, 250)).foregroundStyle(C.text)
                        Text("Fiecare cu motivul lui, pe scurt.").font(F.inter(17)).foregroundStyle(C.muted)
                    }
                }
                .padding(.horizontal, 14)
                Flux(spatiu: 10) {
                    chip(nil, "Toate", n, ales == nil)
                    ForEach(a.rafturi) { r in chip(r, r.nume, r.alimente?.count ?? 0, ales == r.id) }
                }
                .padding(.top, 18).padding(.horizontal, 14)
                VStack(alignment: .leading, spacing: 16) {
                    ForEach(a.rafturi.filter { ales == nil || $0.id == ales }) { r in RaftView(raft: r) }
                }
                .padding(.top, 20)
                Text("Nu e sfat medical. Ce ține de analize și de tratament rămâne la medicul tău. Pozele: Wikimedia Commons (sursa și licența, la hover pe poză).")
                    .font(F.inter(15)).foregroundStyle(C.muted)
                    .padding(.top, 14).padding(.horizontal, 14)
            }
            .animation(reduceMotion ? nil : .snappy(duration: 0.25), value: nav.raft)
        }
    }

    private func chip(_ r: AlimenteFile.Raft?, _ nume: String, _ n: Int, _ on: Bool) -> some View {
        let c = r.map { CuloareRaft.culoare($0.culoare) } ?? C.pro   // „Toate” ales: albastrul BEMORE, ca starea „selectat” (T-080)
        let poza = r?.alimente?.first.flatMap { Poze.poza($0.poza, folder: store.folder) }
        return Button { nav.raft = (r == nil || on) ? nil : r?.id } label: {
            HStack(spacing: 8) {
                if let poza {
                    Image(nsImage: poza).resizable().scaledToFill().frame(width: 28, height: 28).clipShape(Circle())
                }
                Text(nume).font(F.inter(16, 600))
                Text("\(n)").font(F.inter(15, 500)).opacity(0.75)
            }
            .foregroundStyle(on ? .white : C.text)
            .padding(.leading, poza == nil ? 16 : 8).padding(.trailing, 16)
            .frame(minHeight: 44)
            .background(Capsule().fill(on ? c : (r.map { CuloareRaft.nuanta($0.culoare) } ?? .white.opacity(0.7))))
            .overlay(Capsule().strokeBorder(c.opacity(on ? 0 : 0.22)))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
        .accessibilityLabel("\(nume), \(n)")
    }
}

/// Un raft: banda colorată, cu numele, nota și cardurile (5 pe rând).
struct RaftView: View {
    var raft: AlimenteFile.Raft
    var body: some View {
        let c = CuloareRaft.culoare(raft.culoare)
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .firstTextBaseline, spacing: 18) {
                Text(raft.nume).font(F.sora(28, 550)).foregroundStyle(c)
                if let nota = raft.nota {
                    Text(nota).font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
                }
            }
            Tabel(coloane: 5, spatiu: 16) {
                ForEach(raft.alimente ?? []) { a in CardAliment(aliment: a, culoare: raft.culoare) }
            }
        }
        .padding(24).padding(.bottom, -16)
        .background(RoundedRectangle(cornerRadius: 24).fill(CuloareRaft.nuanta(raft.culoare)))
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Raftul \(raft.nume)")
    }
}

struct CardAliment: View {
    @Environment(Store.self) private var store
    var aliment: AlimenteFile.Aliment
    var culoare: String?

    var body: some View {
        let c = CuloareRaft.culoare(culoare)
        let poza = Poze.poza(aliment.poza, folder: store.folder)
        VStack(alignment: .leading, spacing: 0) {
            CuloareRaft.nuanta(culoare)
                .aspectRatio(4 / 3, contentMode: .fit)
                .overlay {
                    if let poza {
                        Image(nsImage: poza).resizable().scaledToFill()
                    } else {
                        Text(String(aliment.nume.prefix(1))).font(F.sora(44, 300)).foregroundStyle(c.opacity(0.6))
                    }
                }
                .clipped()
                .fixedSize(horizontal: false, vertical: true)   // poza ia mereu toată lățimea, în 4:3
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 6) {
                Text(aliment.nume).font(F.sora(20, 600)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                if let d = aliment.de_ce {
                    Text(d).font(F.inter(15.5)).foregroundStyle(C.text).lineSpacing(1).fixedSize(horizontal: false, vertical: true)
                }
                Spacer(minLength: 0)
                if let cum = aliment.cum {
                    Text(cum).font(F.inter(14.5, 600)).foregroundStyle(c).fixedSize(horizontal: false, vertical: true).padding(.top, 6)
                }
            }
            .padding(.horizontal, 14).padding(.top, 12).padding(.bottom, 16)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 18))
        .compositingGroup()
        .shadow(color: c.opacity(0.16), radius: 10, y: 6)
        .padding(.bottom, 16)   // Tabel nu are spațiu între rânduri
        .help(aliment.sursa_poza.map { "Poza: \($0)\(aliment.licenta.map { ", \($0)" } ?? ""), Wikimedia Commons" } ?? "")
        .accessibilityElement(children: .combine)
    }
}
