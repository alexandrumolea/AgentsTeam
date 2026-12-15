import SwiftUI
import AppKit

/// Alimentația, în modulul Personal (sesiunea de sănătate, Simona; 2026-12-15).
/// Două secțiuni, ambele doar citite din <folderul de date>/nutritie/ (le scrie Simona; nu intră în export):
/// - „Azi pe farfurie”: scorecardul unei zile (nutritie/zile/AAAA-LL-ZZ.json), cu ‹ › între zilele notate.
///   Limbajul vizual e al imaginii Ioanei (agent-memory-local/simona/scorecard/vizual/genereaza.mjs): grăsimile
///   saturate sunt cifra principală (inelul albastru), caloriile pe o bară alături, „Mai rămân azi”, apoi alimentele
///   pe grupuri, cu bara mică a saturatelor. Peste țintă inelul se închide, fără roșu de alarmă.
/// - „Ce îmi face bine”: rafturile din nutritie/alimente.json, ca grilă de carduri cu poză (culorile paginii originale).
/// Fără fișiere, secțiunile nu apar.

// MARK: - Calcule (aceleași ca în genereaza.mjs)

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
}

extension NutritieZi {
    var grupuri: [Masa] { mese ?? [] }
    var toate: [Aliment] { grupuri.flatMap(\.lista) }
    var totalKcal: Double { toate.reduce(0) { $0 + ($1.kcal ?? 0) } }
    var totalSaturate: Double { Nutritie.r1(toate.reduce(0) { $0 + ($1.saturate ?? 0) }) }
    var tintaKcal: Double { max(0, tinte?.kcal ?? 0) }
    var tintaSaturate: Double { max(0, tinte?.saturate ?? 0) }
}

extension Store {
    /// Ziua arătată implicit: azi, dacă e notată; altfel ultima zi notată de dinainte; altfel prima de după.
    var ziNutritieImplicita: String? {
        let a = aziText
        if zileNutritie.contains(where: { $0.data == a }) { return a }
        return zileNutritie.last { $0.data < a }?.data ?? zileNutritie.first?.data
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
        default: Color.white.opacity(0.6)
        }
    }
}

private let cer = Color(hex: 0x4FA3F0)

/// Cardul alb al secțiunilor, ca în Obiceiuri.
private struct CardSticla: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
            .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
            .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
            .shadow(color: C.pro.opacity(0.08), radius: 16, y: 6)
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
            card(zile[i], inainte: i > 0 ? zile[i - 1].data : nil, dupa: i < zile.count - 1 ? zile[i + 1].data : nil)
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
                navigare(z, inainte: inainte, dupa: dupa)
            }
            HStack(alignment: .top, spacing: 0) {
                inel(z).frame(width: 220)
                cifre(z, azi: azi).frame(width: 300).padding(.leading, 30)
                Rectangle().fill(C.linie).frame(width: 1).padding(.horizontal, 34)
                lista(z).frame(maxWidth: .infinity, alignment: .topLeading)
            }
            .padding(.top, 20)
            Text(z.nota ?? "Estimări, nu sfat medical.")
                .font(F.inter(15)).foregroundStyle(C.muted)
                .padding(.horizontal, 14).padding(.vertical, 5)
                .background(Capsule().fill(C.text.opacity(0.045)))
                .frame(maxWidth: .infinity)
                .padding(.top, 20)
        }
        .padding(.horizontal, 30).padding(.top, 24).padding(.bottom, 20)
        .modifier(CardSticla())
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Pe farfurie, \(Zile.ziua(z.data))")
    }

    // ‹ › între zilele notate; „Azi” când te-ai mutat pe altă zi.
    private func navigare(_ z: NutritieZi, inainte: String?, dupa: String?) -> some View {
        HStack(spacing: 8) {
            if let impl = store.ziNutritieImplicita, z.data != impl {
                Button { nav.ziNutritie = nil } label: {
                    Text(impl == store.aziText ? "Azi" : "Ultima zi").font(F.inter(16, 600)).foregroundStyle(C.pro)
                        .padding(.horizontal, 14).frame(minHeight: 44).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
            sageata("chevron.left", inainte, "Ziua de dinainte")
            sageata("chevron.right", dupa, "Ziua următoare")
        }
    }

    private func sageata(_ icon: String, _ zi: String?, _ eticheta: String) -> some View {
        Button { if let zi { nav.ziNutritie = zi } } label: {
            Image(systemName: icon).font(.system(size: 16, weight: .semibold))
                .foregroundStyle(zi == nil ? C.muted.opacity(0.35) : C.text)
                .frame(width: 44, height: 44)
                .background(Circle().fill(.white))
                .overlay(Circle().strokeBorder(C.linie))
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .disabled(zi == nil)
        .help(zi.map { "\(eticheta): \(Zile.ziua($0))" } ?? "Nu e altă zi notată")
        .accessibilityLabel(eticheta)
    }

    // Grăsimile saturate: cifra principală, inelul față de țintă. Peste țintă inelul doar se închide.
    private func inel(_ z: NutritieZi) -> some View {
        let tot = z.totalSaturate, t = z.tintaSaturate
        let f = t > 0 ? min(tot / t, 1) : 0
        let val = Nutritie.g(tot)
        return VStack(spacing: 12) {
            Lab(text: "Grăsimi saturate")
            ZStack {
                Circle().stroke(C.pro.opacity(0.10), lineWidth: 17)
                if f > 0 {
                    Circle().trim(from: 0, to: f)
                        .stroke(LinearGradient(colors: [cer, C.pro], startPoint: .topLeading, endPoint: .bottomTrailing),
                                style: StrokeStyle(lineWidth: 17, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                }
                VStack(spacing: 2) {
                    HStack(alignment: .firstTextBaseline, spacing: 3) {
                        Text(val).font(F.sora(val.count > 3 ? 48 : 62, 200))
                        Text("g").font(F.sora(26, 250))
                    }
                    .foregroundStyle(C.text)
                    if t > 0 { Text("din \(Nutritie.g(t)) g").font(F.inter(19)).foregroundStyle(C.muted) }
                }
            }
            .padding(8.5)
            .frame(width: 196, height: 196)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Grăsimi saturate: \(val) grame" + (t > 0 ? " din \(Nutritie.g(t))" : ""))
    }

    private func cifre(_ z: NutritieZi, azi: Bool) -> some View {
        let k = z.totalKcal, tk = z.tintaKcal, ts = z.tintaSaturate
        let fK = tk > 0 ? min(k / tk, 1) : 0
        let restS = Nutritie.r1(ts - z.totalSaturate), restK = tk - k
        return VStack(alignment: .leading, spacing: 0) {
            Lab(text: "Calorii")
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(Nutritie.kcal(k)).font(F.sora(46, 200)).foregroundStyle(C.text)
                if tk > 0 { Text("din \(Nutritie.kcal(tk))").font(F.inter(19)).foregroundStyle(C.muted) }
            }
            .padding(.top, 6)
            .accessibilityElement(children: .combine)
            if tk > 0 {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(cer.opacity(0.14))
                        if fK > 0 {
                            Capsule().fill(LinearGradient(colors: [C.cer, cer], startPoint: .leading, endPoint: .trailing))
                                .frame(width: max(10, g.size.width * fK))
                        }
                    }
                }
                .frame(height: 10).padding(.top, 12)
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
                    } else {
                        Text(restS < 0 ? "saturate: cu \(Nutritie.g(-restS)) g peste țintă" : "ținta de saturate e atinsă")
                            .font(F.inter(20)).foregroundStyle(C.text).padding(.top, 8)
                    }
                }
                if tk > 0 {
                    HStack(alignment: .firstTextBaseline, spacing: 5) {
                        Text(Nutritie.kcal(max(restK, 0))).font(F.sora(24, 300)).foregroundStyle(C.text)
                        Text("kcal").font(F.inter(18)).foregroundStyle(C.muted)
                    }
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

    private func rand(_ a: NutritieZi.Aliment, tinta: Double) -> some View {
        let s = a.saturate ?? 0
        return HStack(spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 7) {
                Text(a.nume).font(F.inter(18)).foregroundStyle(C.text).lineLimit(1).layoutPriority(1)
                if let c = a.cantitate, !c.isEmpty {
                    Text(c).font(F.inter(15)).foregroundStyle(C.muted).lineLimit(1)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            BaraSaturate(f: tinta > 0 ? min(max(s / tinta, 0), 1) : 0).frame(width: 110)
            Text("\(Nutritie.g(s)) g").font(F.inter(17, 600)).foregroundStyle(C.text).monospacedDigit()
                .frame(width: 64, alignment: .trailing)
            Text(Nutritie.kcal(a.kcal ?? 0)).font(F.inter(16)).foregroundStyle(C.muted).monospacedDigit()
                .frame(width: 50, alignment: .trailing)
        }
        .padding(.vertical, 7)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(a.nume)\(a.cantitate.map { ", \($0)" } ?? ""): \(Nutritie.g(s)) grame saturate, \(Nutritie.kcal(a.kcal ?? 0)) kcal")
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
}

/// Bara mică a saturatelor unui aliment, față de ținta zilei. O valoare mică rămâne un punct.
struct BaraSaturate: View {
    var f: Double
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(C.pro.opacity(0.08))
                if f > 0 {
                    Capsule().fill(LinearGradient(colors: [cer, C.pro], startPoint: .leading, endPoint: .trailing))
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
            let ales = nav.raft.flatMap { r in a.rafturi.contains { $0.id == r } ? r : nil }
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 8) {
                    Lab(text: "Ce îmi face bine")
                    HStack(alignment: .firstTextBaseline, spacing: 18) {
                        Text("\(n) \(n == 1 ? "aliment" : n < 20 ? "alimente" : "de alimente"), pe \(a.rafturi.count) \(a.rafturi.count == 1 ? "raft" : "rafturi").")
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
