import SwiftUI
import AppKit

/// Istoricul timpului lucrat (Alex, 2026-12-18): pe pas (sub „Tot textul”) și pe perioadă (vederea „Timp”, din antetul
/// „Unul câte unul”). O singură sursă: sesiunile din `timp/AAAA-LL.json` (Store.timp), calculate de `Store.timpCifre`,
/// la fel ca `timp` din cli/acum.mjs (`dest timp`).

// MARK: - Pe pas: sesiunile, cele mai noi primele

struct IstoricPas: View {
    @Environment(Store.self) private var store
    var id: String

    var body: some View {
        let s = store.sesiuni(id)
        if !s.isEmpty {
            let inchise = s.compactMap(\.minute)
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Lab(text: "Timp lucrat")
                    Spacer()
                    Text(Timp.durata(inchise.reduce(0, +)) + " în total").font(F.inter(16, 600)).foregroundStyle(C.text)
                }
                ForEach(Array(s.prefix(8).enumerated()), id: \.offset) { _, x in rand(x) }
                if s.count > 8 { Text("și încă \(s.count - 8) mai vechi").font(F.inter(16)).foregroundStyle(C.muted) }
            }
            .padding(.horizontal, 18).padding(.bottom, 18)
            .frame(width: 420, alignment: .leading)
        }
    }

    private func rand(_ x: SesiuneTimp) -> some View {
        let zi = String(x.start.prefix(10))
        let ziText = zi == store.aziText ? "azi" : zi == ZileAcum.plus(store.aziText, -1) ? "ieri" : Zile.ziua(zi).lowercased()
        let ora = { (s: String) in String(s.dropFirst(11).prefix(5)) }
        let deschisa = x.stop == nil
        return HStack(spacing: 10) {
            Circle().fill(deschisa ? C.pro : C.pro.opacity(0.35)).frame(width: 7, height: 7)
            Text(ziText).font(F.inter(16)).foregroundStyle(C.text).frame(width: 176, alignment: .leading)
            Text(deschisa ? "\(ora(x.start))–acum" : "\(ora(x.start))–\(ora(x.stop!))").font(F.inter(16)).monospacedDigit().foregroundStyle(C.muted)
            Spacer()
            Text(deschisa ? "merge" : Timp.durata(x.minute ?? 0)).font(F.inter(16, 600)).monospacedDigit().foregroundStyle(deschisa ? C.pro : C.text)
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Pe perioadă: vederea „Timp”

struct VedereTimp: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav

    var body: some View {
        let p = nav.timpPerioada
        let (deLa, panaLa) = Store.perioadaTimp(store.aziText, luna: p.luna, inapoi: p.inapoi)
        let el = store.elemente()
        let r = store.timpCifre(deLa: deLa, panaLa: panaLa, elemente: el)
        let dupaId = Dictionary(el.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        VStack(alignment: .leading, spacing: 0) {
            antet(p, deLa: deLa, panaLa: panaLa)
            Divider().padding(.vertical, 18)
            if r.total == 0 {
                VStack(spacing: 10) {
                    Image(systemName: "clock").font(.system(size: 34, weight: .light)).foregroundStyle(C.pro.opacity(0.6))
                    Text("Nicio sesiune în perioada asta.").font(F.sora(26, 300)).foregroundStyle(C.text)
                    Text("Ceasul pornește din Focus mode, cu Încep. Fiecare sesiune se scrie aici.").font(F.inter(16)).foregroundStyle(C.muted)
                }
                .frame(maxWidth: .infinity).padding(.vertical, 40)
            } else {
                HStack(alignment: .top, spacing: 36) {
                    VStack(alignment: .leading, spacing: 16) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(Timp.durata(r.total)).font(F.sora(48, 250)).foregroundStyle(C.text)
                            Text("în \(r.sesiuni) \(r.sesiuni == 1 ? "sesiune" : "sesiuni")" + categorii(r)).font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
                        }
                        Lab(text: "Pe obiective").padding(.top, 6)
                        obiective(r)
                    }
                    .frame(width: 400, alignment: .leading)
                    VStack(alignment: .leading, spacing: 10) {
                        // pașii lăsați între timp (nu mai sunt în date) se numără la profesional, ca în pe_categorie
                        let prof = r.pe_pas.filter { dupaId[$0.key]?.categorie == "profesional" || dupaId[$0.key] == nil }
                        let pers = r.pe_pas.filter { dupaId[$0.key].map { $0.categorie != "profesional" } ?? false }
                        Lab(text: "Pe task-uri")
                        pasi(prof, dupaId, maxim: r.pe_pas.values.max() ?? 1, limita: pers.isEmpty ? 9 : 6)
                        if !pers.isEmpty {
                            Lab(text: "Personal și administrativ").padding(.top, 10)
                            pasi(pers, dupaId, maxim: r.pe_pas.values.max() ?? 1, limita: 3)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            if let d = r.deschisa {
                let t = dupaId[d.id].map { AntetAcum.scurt($0.text) } ?? store.titluLasat(d.id).map(AntetAcum.scurt) ?? "un pas lăsat între timp"
                Text("Ceasul merge acum pe „\(t)”; intră aici când îl oprești.").font(F.inter(16)).foregroundStyle(C.muted).padding(.top, 14)
            }
        }
        .padding(32)
        .frame(width: 940, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 32).fill(.white.opacity(0.97)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 32))
        .overlay(RoundedRectangle(cornerRadius: 32).strokeBorder(.white.opacity(0.8)))
        .shadow(color: C.pro.opacity(0.12), radius: 30, y: 12)
    }

    private func antet(_ p: Nav.PerioadaTimp, deLa: String, panaLa: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                Lab(text: "Timp · unde s-a dus")
                HStack(spacing: 10) {
                    Button { nav.timpPerioada.inapoi += 1 } label: { Text("‹").font(F.sora(28, 300)).frame(width: 30, height: 36).contentShape(Rectangle()) }
                        .buttonStyle(.plain).foregroundStyle(C.text).help("Perioada dinainte")
                    Text(eticheta(p, deLa: deLa, panaLa: panaLa)).font(F.sora(30, 300)).foregroundStyle(C.text)
                    Button { nav.timpPerioada.inapoi = max(0, p.inapoi - 1) } label: { Text("›").font(F.sora(28, 300)).frame(width: 30, height: 36).contentShape(Rectangle()) }
                        .buttonStyle(.plain).foregroundStyle(p.inapoi == 0 ? C.muted.opacity(0.3) : C.text).disabled(p.inapoi == 0).help("Perioada următoare")
                }
            }
            Spacer()
            HStack(spacing: 2) {
                alege("Săptămâna asta", .init(luna: false, inapoi: 0))
                alege("Săptămâna trecută", .init(luna: false, inapoi: 1))
                alege("Luna asta", .init(luna: true, inapoi: 0))
            }
            .padding(3).background(Capsule().fill(C.text.opacity(0.05))).fixedSize()
            Button { nav.timpDeschis = false } label: {
                Image(systemName: "xmark").font(.system(size: 15, weight: .semibold)).foregroundStyle(C.muted)
                    .frame(width: 36, height: 36).background(Circle().fill(C.text.opacity(0.05)))
            }
            .buttonStyle(.plain).help("Închide (Esc)")
        }
    }

    private func alege(_ t: String, _ p: Nav.PerioadaTimp) -> some View {
        let on = nav.timpPerioada == p
        return Button { nav.timpPerioada = p } label: {
            Text(t).font(F.inter(16, on ? 650 : 500)).foregroundStyle(on ? C.text : C.muted)
                .padding(.horizontal, 12).frame(height: 30)
                .background { if on { Capsule().fill(.white).shadow(color: .black.opacity(0.08), radius: 3, y: 1) } }
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
    }

    /// „14–20 decembrie”, „30 noiembrie – 6 decembrie”, „Decembrie 2026”
    private func eticheta(_ p: Nav.PerioadaTimp, deLa: String, panaLa: String) -> String {
        if p.luna { return Zile.luna(String(deLa.prefix(7)), an: true) }
        let a = Zile.lung(deLa).split(separator: " "), b = Zile.lung(panaLa).split(separator: " ")
        guard a.count == 3, b.count == 3 else { return "\(deLa) – \(panaLa)" }
        return a[1] == b[1] ? "\(a[0])–\(b[0]) \(b[1])" : "\(a[0]) \(a[1]) – \(b[0]) \(b[1])"
    }

    private func categorii(_ r: Store.TimpCifre) -> String {
        let p = r.pe_categorie["personal"] ?? 0, a = r.pe_categorie["administrativ"] ?? 0
        guard p + a > 0 else { return "" }
        return " · profesional \(Timp.durata(r.pe_categorie["profesional"] ?? 0))" + (p > 0 ? " · personal \(Timp.durata(p))" : "") + (a > 0 ? " · administrativ \(Timp.durata(a))" : "")
    }

    @ViewBuilder private func obiective(_ r: Store.TimpCifre) -> some View {
        let active = store.obiectiveActive.lista
        let randuri: [(String, String, Int, Bool)] = active.map { ($0.id, $0.scurt, r.pe_obiectiv[$0.id] ?? 0, true) }
        // timpul legat de pași încă pe cheile vechi (O1–O5, pași închiși înainte de reclasificarea din 22.12): rămâne, separat
        let vechi: [(String, String, Int, Bool)] = r.pe_obiectiv.filter { k, v in v > 0 && !active.contains { $0.id == k } }.keys.sorted()
            .map { ($0, store.obiectiv($0).scurt, r.pe_obiectiv[$0]!, true) }
        let inPlus: [(String, String, Int, Bool)] = [("–", "fără obiectiv", r.fara_obiectiv, false), ("–", "nu se leagă", r.nu_se_mai_leaga, false),
                                                     ("–", "pași lăsați între timp", r.fara_pas, false)].filter { $0.2 > 0 }
        let maxim = max(1, (randuri + vechi + inPlus).map(\.2).max() ?? 1)
        VStack(alignment: .leading, spacing: 10) {
            ForEach(Array(randuri.enumerated()), id: \.offset) { _, x in rand(x, maxim) }
        }
        if !vechi.isEmpty {
            VStack(alignment: .leading, spacing: 10) {
                Lab(text: "Obiective vechi")
                ForEach(Array(vechi.enumerated()), id: \.offset) { _, x in rand(x, maxim, vechi: true) }
            }
            .padding(.top, 14)
        }
        // Ioana: „nu se mai leagă” și „pași lăsați” nu sunt sub-rânduri ale lui O5: spațiu, o linie, un semn neutru punctat
        if !inPlus.isEmpty {
            VStack(alignment: .leading, spacing: 10) {
                Rectangle().fill(C.linie).frame(height: 1).padding(.bottom, 4)
                ForEach(Array(inPlus.enumerated()), id: \.offset) { _, x in rand(x, maxim) }
            }
            .padding(.top, 14)
        }
        if r.pe_obiectiv.values.reduce(0, +) > 0 {
            Text("Un pas legat de mai multe obiective își împarte minutele: legătura puternică de două ori cât cea slabă.")
                .font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true).padding(.top, 2)
        }
    }

    /// `vechi`: un rând din „Obiective vechi”, mai stins decât obiectivele active (Ioana, 2026-12-23): chip neutru, bara la 35%.
    private func rand(_ x: (String, String, Int, Bool), _ maxim: Int, vechi: Bool = false) -> some View {
                HStack(spacing: 10) {
                    Group {
                        if vechi {
                            Text(x.0).font(F.inter(15, 600)).foregroundStyle(Color(hex: 0x5A6275))
                                .padding(.horizontal, 8).padding(.vertical, 3)
                                .background(RoundedRectangle(cornerRadius: 7).fill(Color(hex: 0xEEF0F6))).fixedSize()
                        }
                        else if x.3 { ChipObiectiv(id: x.0, legatura: x.2 > 0 ? "puternică" : "nelegat").fixedSize() }
                        else { Circle().strokeBorder(C.muted.opacity(0.55), style: StrokeStyle(lineWidth: 1.4, dash: [1.5, 3])).frame(width: 14, height: 14) }
                    }
                    .frame(width: 40)
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(x.1).font(F.inter(16, x.3 ? 600 : 400)).foregroundStyle(x.2 > 0 ? C.text : C.muted).lineLimit(2)
                                .help(x.3 ? store.obiectiv(x.0).titlu : x.1)
                            Spacer()
                            Text(x.2 > 0 ? Timp.durata(x.2) : "–").font(F.inter(16, 600)).monospacedDigit().foregroundStyle(x.2 > 0 ? C.text : C.muted)
                        }
                        Bara(f: Double(x.2) / Double(maxim), culoare: vechi ? C.pro.opacity(0.35) : x.3 ? C.pro : C.muted.opacity(0.5))
                    }
                }
    }

    @ViewBuilder private func pasi(_ m: [String: Int], _ el: [String: Element], maxim: Int, limita: Int) -> some View {
        let l = m.sorted { ($1.value, $0.key) < ($0.value, $1.key) }
        VStack(alignment: .leading, spacing: 10) {
            ForEach(Array(l.prefix(limita)), id: \.key) { k, v in
                let e = el[k]
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 8) {
                        if let a = e?.arie { Chip(id: a).fixedSize() }
                        let t = e.map { $0.text } ?? store.titluLasat(k)
                        Text(t ?? "Pas lăsat între timp")
                            .font(F.inter(16)).foregroundStyle(e == nil ? C.muted : C.text).lineLimit(1).truncationMode(.tail)
                            .help(t.map { e == nil ? "\($0) (lăsat între timp)" : $0 } ?? "Pasul nu mai e în date")
                        Spacer(minLength: 8)
                        Text(Timp.durata(v)).font(F.inter(16, 600)).monospacedDigit().foregroundStyle(C.text)
                    }
                    Bara(f: Double(v) / Double(max(1, maxim)), culoare: e?.categorie == "profesional" ? C.pro : e == nil ? C.muted.opacity(0.5) : C.per)
                }
            }
            if l.count > limita { Text("și încă \(l.count - limita) (\(Timp.durata(l.dropFirst(limita).reduce(0) { $0 + $1.value })))").font(F.inter(16)).foregroundStyle(C.muted) }
        }
    }
}

/// O bară orizontală simplă (Ioana: fără grafice complicate).
private struct Bara: View {
    var f: Double
    var culoare: Color
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(C.text.opacity(0.06))
                Capsule().fill(culoare).frame(width: max(f > 0 ? 6 : 0, g.size.width * min(1, f)))
            }
        }
        .frame(height: 6)
    }
}
