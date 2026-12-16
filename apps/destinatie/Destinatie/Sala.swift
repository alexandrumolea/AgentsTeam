import SwiftUI

/// „La sală”: istoricul antrenamentelor, în modulul Personal (Alex, 2026-12-16: „La sală, aș vrea să păstrăm un istoric
/// ca să văd mereu ce antrenamente am făcut în trecut.”). Spec-ul Ioanei: apps/destinatie/spec-sala-istoric.md.
/// Datele: <folderul de date>/sala/antrenamente.json, scris de Vlad; aplicația doar îl citește și nu-l pune în export.
/// Un jurnal, nu un tablou de bord: fără grafice, fără roșu, fără „ai ratat”. Ultimele 5 la vedere, restul la „încă N ›”.

// MARK: - Calcule

extension Store {
    /// Antrenamentele de arătat: cel mai nou primul (la aceeași dată, ordinea din fișier),
    /// fără intrările cu data invalidă sau din viitor.
    var antrenamente: [SalaFile.Antrenament] {
        guard let l = sala?.antrenamente else { return [] }
        let azi = aziText
        return l.enumerated()
            .filter { IstoricSala.dataValida($0.element.data) && $0.element.data <= azi }
            .sorted { $0.element.data != $1.element.data ? $0.element.data > $1.element.data : $0.offset < $1.offset }
            .map(\.element)
    }
}

enum IstoricSala {
    /// Câte se văd fără clic.
    static let implicit = 5

    static func dataValida(_ s: String) -> Bool {
        s.count == 10 && Store.fmt.date(from: s).map { Store.fmt.string(from: $0) == s } == true
    }

    /// „1 antrenament”, „3 antrenamente”, „21 de antrenamente” (regula pe ultimele două cifre).
    static func cate(_ n: Int) -> String {
        if n == 1 { return "1 antrenament" }
        let r = n % 100
        return n < 20 || (1...19).contains(r) ? "\(n) antrenamente" : "\(n) de antrenamente"
    }

    /// 1 = ușor, 2 = mediu, 3 = greu; altceva (sau lipsă) = nil, coloana rămâne goală.
    /// Se citește și fără diacritice sau cu sedilă („usor”, „uşor”).
    static func nivel(_ s: String?) -> Int? {
        guard let s else { return nil }
        let k = s.trimmingCharacters(in: .whitespacesAndNewlines).lowercased().folding(options: .diacriticInsensitive, locale: nil)
        return ["usor": 1, "mediu": 2, "greu": 3][k]
    }
    static let cuvinte = ["ușor", "mediu", "greu"]
    static let vorbite = ["ușoară", "medie", "mare"]

    static func an(_ s: String) -> String { String(s.prefix(4)) }
    static func luna(_ s: String) -> String { Zile.luniLungi[max(0, min(11, (Int(s.dropFirst(5).prefix(2)) ?? 1) - 1))] }

    /// „28 noiembrie”, cu anul doar dacă nu e anul de azi.
    static func ziSiLuna(_ s: String, azi: String) -> String {
        "\(Nutritie.numar(s)) \(luna(s))" + (an(s) == an(azi) ? "" : " \(an(s))")
    }

    /// „ultimul azi” / „ultimul ieri” / „ultimul acum N zile” (2–13) / „ultimul pe 28 noiembrie” (14+).
    static func ultimul(_ s: String, azi: String) -> String {
        let cal = Calendar(identifier: .gregorian)
        guard let a = Store.fmt.date(from: s), let b = Store.fmt.date(from: azi) else { return "" }
        let n = cal.dateComponents([.day], from: cal.startOfDay(for: a), to: cal.startOfDay(for: b)).day ?? 0
        switch n {
        case ...0: return "ultimul azi"
        case 1: return "ultimul ieri"
        case 2...13: return "ultimul acum \(n) zile"
        default: return "ultimul pe \(ziSiLuna(s, azi: azi))"
        }
    }

    /// „1 antrenament în decembrie.” / „Primul din decembrie urmează.” (fără zero, fără reproș).
    static func propozitie(_ l: [SalaFile.Antrenament], azi: String) -> String {
        let luna = String(azi.prefix(7))
        let numeLuna = IstoricSala.luna(azi)
        let n = l.filter { $0.data.hasPrefix(luna) }.count
        return n == 0 ? "Primul din \(numeLuna) urmează." : "\(cate(n)) în \(numeLuna)."
    }

    /// Intervalul unei săptămâni (luni = prima zi): „14 – 20 decembrie”, „30 noiembrie – 6 decembrie”,
    /// „29 decembrie 2025 – 4 ianuarie 2026”. Anul apare doar când săptămâna nu e toată în anul de azi.
    static func interval(_ luni: String, azi: String) -> String {
        let d = Nutritie.plus(luni, 6)
        let cuAn = an(luni) != an(azi) || an(d) != an(azi)
        if an(luni) != an(d) { return "\(Nutritie.numar(luni)) \(luna(luni)) \(an(luni)) – \(Nutritie.numar(d)) \(luna(d)) \(an(d))" }
        let sfarsit = "\(Nutritie.numar(d)) \(luna(d))" + (cuAn ? " \(an(d))" : "")
        return luna(luni) == luna(d) ? "\(Nutritie.numar(luni)) – \(sfarsit)" : "\(Nutritie.numar(luni)) \(luna(luni)) – \(sfarsit)"
    }

    static func titluSaptamana(_ luni: String, azi: String) -> String {
        let asta = Nutritie.saptamana(azi)[0]
        let p = interval(luni, azi: azi)
        if luni == asta { return "Săptămâna asta · \(p)" }
        if luni == Nutritie.plus(asta, -7) { return "Săptămâna trecută · \(p)" }
        return p
    }

    static func lunea(_ s: String) -> String { Nutritie.saptamana(s)[0] }

    /// Săptămânile cu antrenamente, în ordinea listei (cea mai nouă prima). Rândurile păstrează indexul din listă (id-ul).
    static func saptamani(_ l: [SalaFile.Antrenament]) -> [(luni: String, randuri: [(i: Int, a: SalaFile.Antrenament)])] {
        var out: [(luni: String, randuri: [(i: Int, a: SalaFile.Antrenament)])] = []
        for (i, a) in l.enumerated() {
            let k = lunea(a.data)
            if out.last?.luni == k { out[out.count - 1].randuri.append((i, a)) } else { out.append((k, [(i, a)])) }
        }
        return out
    }

    static func text(_ s: String?) -> String? {
        guard let t = s?.trimmingCharacters(in: .whitespacesAndNewlines), !t.isEmpty else { return nil }
        return t
    }
    static func grupe(_ a: SalaFile.Antrenament) -> [String] { (a.grupe ?? []).compactMap(text) }

    /// Pentru VoiceOver: „Miercuri 16 decembrie: Spate și umeri. Grupe: spate, umeri. Intensitate: medie. Notă: …”.
    static func eticheta(_ a: SalaFile.Antrenament, azi: String) -> String {
        var s = "\(Zile.zile[(Nutritie.indexZi(a.data) + 1) % 7]) \(ziSiLuna(a.data, azi: azi)): \(text(a.ce) ?? "Antrenament")."
        let g = grupe(a)
        if !g.isEmpty { s += " Grupe: \(g.joined(separator: ", "))." }
        if let n = nivel(a.intensitate) { s += " Intensitate: \(vorbite[n - 1])." }
        if let n = text(a.nota) { s += " Notă: \(n)" }
        return s
    }
}

// MARK: - Cardul

struct Sala: View {
    @Environment(Store.self) private var store
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// Toată lista sau doar ultimele 5. Se închide la loc când pleci de pe ecran. `--sala-toate` o deschide în captură.
    @State private var toate = FaraFereastra.args.contains("--sala-toate")

    var body: some View {
        if store.sala != nil {
            let l = store.antrenamente
            if l.isEmpty { gol } else { card(l) }
        }
    }

    /// Fișier cu listă goală: un singur rând discret, fără card.
    private var gol: some View {
        HStack(alignment: .firstTextBaseline, spacing: 14) {
            Lab(text: "La sală")
            Text("Niciun antrenament notat încă. Spune-i lui Vlad ce ai lucrat.").font(F.inter(16)).foregroundStyle(C.muted)
        }
        .padding(.horizontal, 14)
        .accessibilityElement(children: .combine)
    }

    private func card(_ l: [SalaFile.Antrenament]) -> some View {
        let azi = store.aziText
        let vazute = toate ? l : Array(l.prefix(IstoricSala.implicit))
        let peSaptamani = Dictionary(grouping: l, by: { IstoricSala.lunea($0.data) }).mapValues(\.count)
        return VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 8) {
                Lab(text: "La sală")
                HStack(alignment: .firstTextBaseline, spacing: 18) {
                    Text(IstoricSala.propozitie(l, azi: azi)).font(F.sora(34, 250)).foregroundStyle(C.text)
                    Text(IstoricSala.ultimul(l[0].data, azi: azi)).font(F.inter(17)).foregroundStyle(C.muted)
                }
                .accessibilityElement(children: .combine)
            }
            VStack(alignment: .leading, spacing: 0) {
                ForEach(Array(IstoricSala.saptamani(vazute).enumerated()), id: \.element.luni) { k, s in
                    antetSaptamana(s.luni, n: peSaptamani[s.luni] ?? s.randuri.count, azi: azi).padding(.top, k == 0 ? 16 : 18)
                    ForEach(s.randuri, id: \.i) { r in rand(r.a, azi: azi) }
                }
                if l.count > IstoricSala.implicit { buton(l.count) }
            }
            .frame(maxWidth: 960, alignment: .leading)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 30).padding(.top, 24).padding(.bottom, 20)
        .modifier(CardSticla())
        .accessibilityElement(children: .contain)
        .accessibilityLabel("La sală")
    }

    private func antetSaptamana(_ luni: String, n: Int, azi: String) -> some View {
        let titlu = IstoricSala.titluSaptamana(luni, azi: azi)
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                Lab(text: titlu)
                Spacer(minLength: 12)
                Text(IstoricSala.cate(n)).font(F.inter(15)).foregroundStyle(C.muted)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(titlu), \(IstoricSala.cate(n))")
            .accessibilityAddTraits(.isHeader)
            Rectangle().fill(C.linie).frame(height: 1).padding(.top, 8)
        }
    }

    // MARK: Rândul

    private func rand(_ a: SalaFile.Antrenament, azi: String) -> some View {
        let grupe = IstoricSala.grupe(a)
        let nivel = IstoricSala.nivel(a.intensitate)
        // Pe lat: 4 coloane (lățimea ideală a rândului e ~760 pt). Pe îngust: (ziua · ce) sus, (grupe · intensitatea) jos.
        return ViewThatFits(in: .horizontal) {
            HStack(alignment: .firstTextBaseline, spacing: 20) {
                zi(a.data, azi: azi).frame(width: 64, alignment: .leading)
                ce(a).frame(minWidth: 200, idealWidth: 300, maxWidth: .infinity, alignment: .leading)
                etichete(grupe).frame(idealWidth: 226, maxWidth: .infinity, alignment: .leading)
                intensitate(nivel).frame(width: 110, alignment: .leading)
            }
            VStack(alignment: .leading, spacing: 8) {
                HStack(alignment: .firstTextBaseline, spacing: 20) {
                    zi(a.data, azi: azi).frame(width: 64, alignment: .leading)
                    ce(a).frame(maxWidth: .infinity, alignment: .leading)
                }
                if !grupe.isEmpty || nivel != nil {
                    HStack(alignment: .firstTextBaseline, spacing: 20) {
                        etichete(grupe).frame(maxWidth: .infinity, alignment: .leading)
                        intensitate(nivel).fixedSize()
                    }
                    .padding(.leading, 84)
                }
            }
        }
        .padding(.vertical, 10)
        .frame(minHeight: 48)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(IstoricSala.eticheta(a, azi: azi))
    }

    private func zi(_ d: String, azi: String) -> some View {
        let eAzi = d == azi
        return Text(eAzi ? "Azi" : "\(Nutritie.scurte[Nutritie.indexZi(d)]) \(Nutritie.numar(d))")
            .font(F.inter(16, 650)).foregroundStyle(eAzi ? C.pro : C.text)
    }

    private func ce(_ a: SalaFile.Antrenament) -> some View {
        let t = IstoricSala.text(a.ce)
        return VStack(alignment: .leading, spacing: 4) {
            Text(t ?? "Antrenament").font(F.inter(17, 500)).foregroundStyle(t == nil ? C.muted : C.text)
                .lineLimit(2).fixedSize(horizontal: false, vertical: true)
            if let n = IstoricSala.text(a.nota) {
                Text(n).font(F.inter(15)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    /// Etichetele de grupe: neutre, textul exact din fișier, nu se apasă.
    private func etichete(_ g: [String]) -> some View {
        Flux(spatiu: 6) {
            ForEach(Array(g.enumerated()), id: \.offset) { _, t in
                Text(t).font(F.inter(14, 600)).foregroundStyle(C.text)
                    .padding(.horizontal, 8).padding(.vertical, 3)
                    .background(RoundedRectangle(cornerRadius: 7).fill(C.text.opacity(0.06)))
            }
        }
        // Flux nu are linie de bază proprie: o punem pe cea a primei etichete (3 pt + urcarea Inter 14).
        .alignmentGuide(.firstTextBaseline) { $0[.top] + 3 + 13.5 }
    }

    /// Contorul (1–3 bare, „greu” nu e roșu) și cuvântul, care e obligatoriu. Fără nivel cunoscut: gol.
    @ViewBuilder private func intensitate(_ n: Int?) -> some View {
        if let n {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                HStack(spacing: 2) {
                    ForEach(0..<3, id: \.self) { i in
                        RoundedRectangle(cornerRadius: 1.5).fill(i < n ? C.pro : C.text.opacity(0.10)).frame(width: 4, height: 12)
                    }
                }
                .alignmentGuide(.firstTextBaseline) { $0[.bottom] - 1 }
                .accessibilityHidden(true)
                Text(IstoricSala.cuvinte[n - 1]).font(F.inter(15)).foregroundStyle(C.muted)
            }
        } else {
            Color.clear.frame(height: 0)
        }
    }

    private func buton(_ n: Int) -> some View {
        Button {
            withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { toate.toggle() }
        } label: {
            Text(toate ? "mai puține ‹" : "încă \(n - IstoricSala.implicit) ›").font(F.inter(16, 550)).foregroundStyle(C.pro)
                .frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .padding(.top, 4)
        .accessibilityLabel(toate ? "Arată doar ultimele \(IstoricSala.implicit)" : "Arată toate cele \(IstoricSala.cate(n))")
    }
}
